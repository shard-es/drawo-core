export const STROKE_STYLES = ["solid", "dashed", "dotted"] as const;

export type StrokeStyle = (typeof STROKE_STYLES)[number];

export type ShapeStrokeStyle = StrokeStyle | "none";

export type LineStrokeStyle = StrokeStyle;

export const isStrokeStyle = (value: unknown): value is StrokeStyle =>
  typeof value === "string" && (STROKE_STYLES as readonly string[]).includes(value);

/**
 * Canvas dash pattern for a stroke style. Dotted strokes use a zero-length
 * dash: with a round line cap the canvas paints each dash as a dot.
 */
export const getStrokeDashPattern = (
  strokeStyle: ShapeStrokeStyle,
  lineWidth = 1,
): number[] => {
  const width = Number.isFinite(lineWidth) ? Math.max(1, lineWidth) : 1;

  if (strokeStyle === "dashed") {
    return [Math.max(6, width * 4), Math.max(4, width * 2)];
  }

  if (strokeStyle === "dotted") {
    return [0, Math.max(3, width * 2)];
  }

  return [];
};

export const getStrokeDashArrayAttr = (
  strokeStyle: ShapeStrokeStyle,
  lineWidth = 1,
): string => getStrokeDashPattern(strokeStyle, lineWidth).join(" ");
