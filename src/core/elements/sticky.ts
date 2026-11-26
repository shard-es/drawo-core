import type { ShapeStrokeStyle } from "./strokeStyle";
import { rotatePointAroundCenter } from "./mathUtils";

export interface StickyElement {
  id: string;
  groupId?: string | null;
  type: "sticky";
  rotation: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fillStyle: "solid" | "hachure" | "none";
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeStyle: ShapeStrokeStyle;
  opacity: number;
  tilt: number;
  createdAt: number;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  fontStyle: "normal" | "italic";
  color: string;
  textAlign: CanvasTextAlign;
}

export const STICKY_DRAG_TYPE = "application/x-drawo-sticky";

export const STICKY_NOTE_WIDTH = 188;
export const STICKY_NOTE_HEIGHT = STICKY_NOTE_WIDTH;

export const STICKY_COLORS = [
  "#ffd84d",
  "#ffa1bd",
  "#80dda0",
  "#8ec5ff",
  "#ffba7a",
  "#d3a6ff",
  "#fff7e8",
  "#2c3344",
] as const;

export const inkColorForStickyFill = (fill: string): string => {
  const hex = fill.trim().replace("#", "");
  const normalized =
    hex.length === 3
      ? hex
          .split("")
          .map((channel) => channel + channel)
          .join("")
      : hex.slice(0, 6);

  if (normalized.length < 6) {
    return "#3d2b12";
  }

  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  if (![red, green, blue].every((channel) => Number.isFinite(channel))) {
    return "#3d2b12";
  }

  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance < 150 ? "#f6f1e6" : "#3d2b12";
};

export const hitTestSticky = (
  note: StickyElement,
  pointX: number,
  pointY: number,
): boolean => {
  const centerX = note.x + note.width / 2;
  const centerY = note.y + note.height / 2;
  const pointInLocal = rotatePointAroundCenter(
    pointX,
    pointY,
    centerX,
    centerY,
    (-note.rotation * Math.PI) / 180,
  );

  return (
    pointInLocal.x >= note.x &&
    pointInLocal.x <= note.x + note.width &&
    pointInLocal.y >= note.y &&
    pointInLocal.y <= note.y + note.height
  );
};
