export const POLYGON_KINDS = [
  "triangle",
  "diamond",
  "pentagon",
  "hexagon",
  "octagon",
  "star",
  "plus",
  "arrow",
  "parallelogram",
  "trapezoid",
] as const;
export type PolygonKind = (typeof POLYGON_KINDS)[number];
export type Point = { x: number; y: number };

export const isPolygonKind = (value: unknown): value is PolygonKind =>
  POLYGON_KINDS.includes(value as PolygonKind);

const normalize = (points: Point[]): Point[] => {
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const width = Math.max(...xs) - minX || 1;
  const height = Math.max(...ys) - minY || 1;
  return points.map(p => ({ x: (p.x - minX) / width, y: (p.y - minY) / height }));
};

const radial = (count: number, innerRatio = 1): Point[] => {
  const points = Array.from({ length: count }, (_, i) => {
    const radius = i % 2 === 0 ? 0.5 : 0.5 * innerRatio;
    const angle = -Math.PI / 2 + (i * Math.PI) / (count / 2);
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
  });
  return normalize(points);
};

const FIXED_POINTS: Partial<Record<PolygonKind, Point[]>> = {
  octagon: [
    { x: 0.29, y: 0 }, { x: 0.71, y: 0 }, { x: 1, y: 0.29 }, { x: 1, y: 0.71 },
    { x: 0.71, y: 1 }, { x: 0.29, y: 1 }, { x: 0, y: 0.71 }, { x: 0, y: 0.29 },
  ],
  plus: [
    { x: 0.35, y: 0 }, { x: 0.65, y: 0 }, { x: 0.65, y: 0.35 }, { x: 1, y: 0.35 },
    { x: 1, y: 0.65 }, { x: 0.65, y: 0.65 }, { x: 0.65, y: 1 }, { x: 0.35, y: 1 },
    { x: 0.35, y: 0.65 }, { x: 0, y: 0.65 }, { x: 0, y: 0.35 }, { x: 0.35, y: 0.35 },
  ],
  arrow: [
    { x: 0, y: 0.28 }, { x: 0.58, y: 0.28 }, { x: 0.58, y: 0 },
    { x: 1, y: 0.5 }, { x: 0.58, y: 1 }, { x: 0.58, y: 0.72 }, { x: 0, y: 0.72 },
  ],
  parallelogram: [
    { x: 0.22, y: 0 }, { x: 1, y: 0 }, { x: 0.78, y: 1 }, { x: 0, y: 1 },
  ],
  trapezoid: [
    { x: 0.2, y: 0 }, { x: 0.8, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 },
  ],
};

export const polygonPoints = (kind: PolygonKind): Point[] => {
  if (kind === "triangle") return [{ x: 0.5, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
  if (kind === "diamond") return [{ x: 0.5, y: 0 }, { x: 1, y: 0.5 }, { x: 0.5, y: 1 }, { x: 0, y: 0.5 }];
  if (kind === "star") return radial(10, 0.42);
  const fixed = FIXED_POINTS[kind];
  if (fixed) return fixed;
  return radial(kind === "pentagon" ? 5 : kind === "hexagon" ? 6 : 8);
};

export const pointInPolygon = (points: Point[], x: number, y: number): boolean => {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i], b = points[j];
    if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
};

export const tracePolygon = (
  ctx: CanvasRenderingContext2D,
  shape: { shapeKind?: PolygonKind; x: number; y: number; width: number; height: number },
): boolean => {
  if (!isPolygonKind(shape.shapeKind)) return false;
  ctx.beginPath();
  polygonPoints(shape.shapeKind).forEach((p, i) => {
    const x = shape.x + p.x * shape.width, y = shape.y + p.y * shape.height;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
  return true;
};
