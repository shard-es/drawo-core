import { polygonPoints } from "@core/elements/polygon";
import type { ShapePreset } from "@core/scene/shapePresets";

export const SHAPE_DROP_WIDTH = 210;
export const SHAPE_DROP_HEIGHT = 156;
export const LINE_DROP_LENGTH = 190;

const LINE_PAD = 8;
const LINE_CAP = 10;

export interface ShapeFrame {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

export const shapeFrame = (preset: ShapePreset): ShapeFrame => {
  if (preset.type === "line") {
    const bend = preset.curved ? Math.min(80, Math.max(30, LINE_DROP_LENGTH * 0.25)) : 0;
    const height = bend + LINE_PAD * 2;
    return { width: LINE_DROP_LENGTH, height, centerX: 0, centerY: -bend / 2 };
  }
  const square = Boolean(preset.square);
  const width = square ? Math.max(SHAPE_DROP_WIDTH, SHAPE_DROP_HEIGHT) : SHAPE_DROP_WIDTH;
  const height = square ? Math.max(SHAPE_DROP_WIDTH, SHAPE_DROP_HEIGHT) : SHAPE_DROP_HEIGHT;
  return { width, height, centerX: 0, centerY: 0 };
};

export const shapeDropBounds = (preset: ShapePreset, x: number, y: number) => {
  if (preset.type === "line") {
    return { x: x - LINE_DROP_LENGTH / 2, y, width: LINE_DROP_LENGTH, height: 0 };
  }
  const frame = shapeFrame(preset);
  return {
    x: x - frame.width / 2,
    y: y - frame.height / 2,
    width: frame.width,
    height: frame.height,
  };
};

interface FaceProps {
  preset: ShapePreset;
  fill: string;
  stroke: string;
  lineStroke: string;
  variant?: "toolbar" | "world";
}

const strokeProps = (color: string) => ({
  fill: "none" as const,
  stroke: color,
  strokeWidth: "var(--shape-stroke, 1.6px)",
  vectorEffect: "non-scaling-stroke" as const,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

const Chevron = ({ x, y, angle, color }: { x: number; y: number; angle: number; color: string }) => {
  const length = LINE_CAP * 0.92;
  const half = LINE_CAP * 0.56;
  return (
    <path
      d={`M${-length} ${-half} L0 0 L${-length} ${half}`}
      transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`}
      {...strokeProps(color)}
    />
  );
};

const LineFace = ({ preset, color }: { preset: ShapePreset; color: string }) => {
  const frame = shapeFrame(preset);
  const bend = preset.curved ? Math.min(80, Math.max(30, LINE_DROP_LENGTH * 0.25)) : 0;
  const y = bend + LINE_PAD;
  const dash = preset.dashed ? "8 4" : undefined;
  const d = preset.curved
    ? `M0 ${y} Q ${LINE_DROP_LENGTH / 2} ${LINE_PAD} ${LINE_DROP_LENGTH} ${y}`
    : `M0 ${y} L${LINE_DROP_LENGTH} ${y}`;
  const endAngle = preset.curved ? Math.atan2(bend, LINE_DROP_LENGTH / 2) : 0;
  const startAngle = preset.curved ? Math.atan2(-bend, LINE_DROP_LENGTH / 2) + Math.PI : Math.PI;
  return (
    <svg viewBox={`0 0 ${frame.width} ${frame.height}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d={d} strokeDasharray={dash} {...strokeProps(color)} />
      {preset.endCap === "line arrow" && <Chevron x={LINE_DROP_LENGTH} y={y} angle={endAngle} color={color} />}
      {preset.startCap === "line arrow" && <Chevron x={0} y={y} angle={startAngle} color={color} />}
    </svg>
  );
};

const ToolbarArrow = ({ color, dashed }: { color: string; dashed?: boolean }) => (
  <svg viewBox="0 0 36 16" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1 8 H27" strokeDasharray={dashed ? "4 2.5" : undefined} {...strokeProps(color)} />
    <path d="M22 3.2 L33 8 L22 12.8" {...strokeProps(color)} />
  </svg>
);

export const ShapeFace = ({ preset, fill, stroke, lineStroke, variant = "world" }: FaceProps) => {
  if (variant === "toolbar" && preset.type === "line") {
    return <ToolbarArrow color={lineStroke} dashed={preset.dashed} />;
  }
  if (preset.type === "line") return <LineFace preset={preset} color={lineStroke} />;

  const frame = shapeFrame(preset);
  const paint = { ...strokeProps(stroke), fill };
  return (
    <svg viewBox={`0 0 ${frame.width} ${frame.height}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {preset.polygon ? (
        <polygon
          points={polygonPoints(preset.polygon).map((point) => `${point.x * frame.width},${point.y * frame.height}`).join(" ")}
          {...paint}
        />
      ) : preset.type === "circle" ? (
        <ellipse cx={frame.width / 2} cy={frame.height / 2} rx={frame.width / 2} ry={frame.height / 2} {...paint} />
      ) : (
        <rect width={frame.width} height={frame.height} rx={preset.rounded ? 18 : 0} {...paint} />
      )}
    </svg>
  );
};
