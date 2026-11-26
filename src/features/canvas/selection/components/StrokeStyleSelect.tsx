import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@shared/ui/select";
import { OctagonXIcon } from "@shared/ui/icons";
import { STROKE_STYLES, getStrokeDashArrayAttr } from "@core/elements/strokeStyle";
import type { ShapeStrokeStyle, StrokeStyle } from "@core/elements/strokeStyle";
import { DRAW_STROKE_OPTIONS, DRAW_STROKE_PREVIEWS } from "@features/canvas/rendering/constants";

export const STROKE_STYLE_GROUPS = STROKE_STYLES.map((style) => ({
  style,
  widths: DRAW_STROKE_OPTIONS,
}));

export const strokeStyleValue = (style: ShapeStrokeStyle, width: number): string =>
  `${style}:${width}`;

export const parseStrokeStyleValue = (
  value: string,
): { style: ShapeStrokeStyle; width: number } | null => {
  const [style, rawWidth] = value.split(":");
  const width = Number.parseInt(rawWidth ?? "", 10);
  if (
    (style !== "solid" && style !== "dashed" && style !== "dotted" && style !== "none") ||
    !Number.isFinite(width)
  ) {
    return null;
  }

  return { style, width };
};

interface StrokeStylePreviewProps {
  style: StrokeStyle;
  width: number;
}

export const StrokeStylePreview = ({ style, width }: StrokeStylePreviewProps) => {
  const index = Math.max(
    0,
    DRAW_STROKE_OPTIONS.findIndex((option) => option === width),
  );
  const preview = DRAW_STROKE_PREVIEWS[index] ?? DRAW_STROKE_PREVIEWS[0];
  if (!preview) {
    return null;
  }

  return (
    <span className="draw-stroke-option-line-wrap">
      <svg
        width={preview.width}
        height={preview.height}
        viewBox={preview.viewBox}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        strokeDasharray={getStrokeDashArrayAttr(style, preview.strokeWidth ?? 1) || undefined}
      >
        <path
          d={preview.path}
          stroke="currentColor"
          strokeWidth={preview.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};

interface StrokeStyleItemsProps {
  /** Adds a final separator plus a "no stroke" option, used by shape borders. */
  includeNone?: boolean;
  noneLabel?: string;
}

/**
 * Dropdown items for stroke styles: every style group lists its stroke-width
 * previews, and groups are separated so solid/dashed/dotted stay readable.
 */
export const StrokeStyleItems = ({
  includeNone = false,
  noneLabel = "Ninguno",
}: StrokeStyleItemsProps) => (
  <>
    {STROKE_STYLE_GROUPS.map((group, groupIndex) => (
      <div key={group.style}>
        {groupIndex > 0 && <SelectSeparator />}
        {group.widths.map((width) => (
          <SelectItem
            key={strokeStyleValue(group.style, width)}
            value={strokeStyleValue(group.style, width)}
            check={false}
            className="draw-stroke-select-item stroke-style-item"
          >
            <StrokeStylePreview style={group.style} width={width} />
          </SelectItem>
        ))}
      </div>
    ))}
    {includeNone && (
      <>
        <SelectSeparator />
        <div className="drawo-colorstyle-container">
          <SelectItem
            value="none"
            check={false}
            className="drawo-colorstyle-optionitem"
          >
            <OctagonXIcon /> {noneLabel}
          </SelectItem>
        </div>
      </>
    )}
  </>
);

interface StrokeStyleSelectProps {
  strokeStyle: ShapeStrokeStyle;
  strokeWidth: number;
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStrokeStyleChange: (strokeStyle: StrokeStyle) => void;
  onStrokeWidthChange: (strokeWidth: number) => void;
}

export const StrokeStyleSelect = ({
  strokeStyle,
  strokeWidth,
  label,
  open,
  onOpenChange,
  onStrokeStyleChange,
  onStrokeWidthChange,
}: StrokeStyleSelectProps) => (
  <Select
    open={open}
    onOpenChange={onOpenChange}
    value={strokeStyleValue(
      strokeStyle === "none" ? "solid" : strokeStyle,
      strokeWidth,
    )}
    onValueChange={(value) => {
      const parsed = parseStrokeStyleValue(value);
      if (!parsed) {
        return;
      }

      onOpenChange(false);
      onStrokeStyleChange(parsed.style as StrokeStyle);
      onStrokeWidthChange(parsed.width);
    }}
  >
    <SelectTrigger
      className="draw-stroke-trigger"
      style={{ gap: "0px", width: "fit-content" }}
    >
      <span style={{ width: "0px", overflow: "hidden" }}>
        <SelectValue placeholder={label} />
      </span>
      <StrokeStylePreview
        style={strokeStyle === "none" ? "solid" : strokeStyle}
        width={strokeWidth}
      />
    </SelectTrigger>
    <SelectContent position="popper">
      <StrokeStyleItems />
    </SelectContent>
  </Select>
);
