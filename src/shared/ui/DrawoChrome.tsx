import { useRef, useState, type ComponentProps } from "react";
import Chrome from "@uiw/react-color-chrome";
import { parseColor } from "@features/canvas/rendering/color";

type Hsva = {
  h: number;
  s: number;
  v: number;
  a: number;
};

const isAchromatic = (color: Hsva) => color.s === 0 || color.v === 0;

const rgbToHsva = (r: number, g: number, b: number, a: number): Hsva => {
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  const hh = delta
    ? max === r
      ? (g - b) / delta
      : max === g
        ? 2 + (b - r) / delta
        : 4 + (r - g) / delta
    : 0;

  return {
    h: 60 * (hh < 0 ? hh + 6 : hh),
    s: max ? (delta / max) * 100 : 0,
    v: (max / 255) * 100,
    a,
  };
};

const hsvaFromColor = (color: string, rememberedHue: number): Hsva => {
  const parsed = parseColor(color);
  if (!parsed) {
    return { h: rememberedHue, s: 0, v: 0, a: 1 };
  }

  const next = rgbToHsva(parsed.r, parsed.g, parsed.b, parsed.a);
  return isAchromatic(next) ? { ...next, h: rememberedHue } : next;
};

type DrawoChromeProps = ComponentProps<typeof Chrome>;

export const DrawoChrome = ({ color, onChange, ...rest }: DrawoChromeProps) => {
  const rememberedHue = useRef(0);
  const colorKey = typeof color === "string" ? color : "";
  const [syncedColor, setSyncedColor] = useState(colorKey);
  const [hsva, setHsva] = useState<Hsva>(() => {
    const initial =
      typeof color === "string"
        ? hsvaFromColor(color, 0)
        : (color ?? { h: 0, s: 0, v: 0, a: 1 });
    if (!isAchromatic(initial)) {
      rememberedHue.current = initial.h;
    }
    return initial;
  });

  if (typeof color === "string" && color !== syncedColor) {
    const next = hsvaFromColor(color, rememberedHue.current);
    if (!isAchromatic(next)) {
      rememberedHue.current = next.h;
    }
    setSyncedColor(color);
    setHsva(next);
  }

  return (
    <Chrome
      {...rest}
      color={hsva}
      onChange={(result) => {
        const next = result.hsva;
        const hueWasStripped =
          isAchromatic(next) &&
          next.h === 0 &&
          hsva.h !== 0 &&
          (next.s !== hsva.s || next.v !== hsva.v || next.a !== hsva.a);
        const resolved = hueWasStripped ? { ...next, h: hsva.h } : next;
        rememberedHue.current = resolved.h;
        setHsva(resolved);
        onChange?.(result);
      }}
    />
  );
};
