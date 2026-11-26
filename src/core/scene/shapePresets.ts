import type { SceneElement } from "../elements";
import type { LineCap } from "../elements/line";
import type { PolygonKind } from "../elements/polygon";

export interface ShapePreset {
  id: string;
  type: "rectangle" | "circle" | "line";
  en: string;
  es: string;
  polygon?: PolygonKind;
  square?: boolean;
  rounded?: boolean;
  startCap?: LineCap;
  endCap?: LineCap;
  dashed?: boolean;
  curved?: boolean;
}

export const SHAPE_PRESETS: readonly ShapePreset[] = [
  { id: "rectangle", type: "rectangle", en: "Rectangle", es: "Rectángulo" },
  { id: "square", type: "rectangle", square: true, en: "Square", es: "Cuadrado" },
  { id: "rounded", type: "rectangle", rounded: true, en: "Rounded rectangle", es: "Rectángulo redondeado" },
  { id: "circle", type: "circle", square: true, en: "Circle", es: "Círculo" },
  { id: "triangle", type: "rectangle", polygon: "triangle", en: "Triangle", es: "Triángulo" },
  { id: "diamond", type: "rectangle", polygon: "diamond", en: "Diamond", es: "Rombo" },
  { id: "pentagon", type: "rectangle", polygon: "pentagon", en: "Pentagon", es: "Pentágono" },
  { id: "hexagon", type: "rectangle", polygon: "hexagon", en: "Hexagon", es: "Hexágono" },
  { id: "octagon", type: "rectangle", polygon: "octagon", en: "Octagon", es: "Octágono" },
  { id: "star", type: "rectangle", polygon: "star", en: "Star", es: "Estrella" },
  { id: "plus", type: "rectangle", polygon: "plus", en: "Cross", es: "Cruz" },
  { id: "arrow-block", type: "rectangle", polygon: "arrow", en: "Block arrow", es: "Flecha de bloque" },
  { id: "parallelogram", type: "rectangle", polygon: "parallelogram", en: "Parallelogram", es: "Paralelogramo" },
  { id: "trapezoid", type: "rectangle", polygon: "trapezoid", en: "Trapezoid", es: "Trapecio" },
  { id: "straight", type: "line", en: "Line", es: "Línea" },
  { id: "arrow", type: "line", endCap: "line arrow", en: "Arrow", es: "Flecha" },
  { id: "double-arrow", type: "line", startCap: "line arrow", endCap: "line arrow", en: "Double arrow", es: "Flecha doble" },
  { id: "curved-arrow", type: "line", curved: true, endCap: "line arrow", en: "Curved arrow", es: "Flecha curva" },
  { id: "dashed-arrow", type: "line", dashed: true, endCap: "line arrow", en: "Dashed arrow", es: "Flecha discontinua" },
];

export const MAIN_SHAPE_IDS = ["square", "arrow", "circle"] as const;

export const getShapePreset = (id?: string): ShapePreset =>
  SHAPE_PRESETS.find(p => p.id === id) ?? SHAPE_PRESETS[0];

export const applyShapePreset = (element: SceneElement, id?: string): SceneElement => {
  if (!id) return element;
  const preset = getShapePreset(id);
  if (element.type !== preset.type) return element;
  if (element.type === "rectangle" || element.type === "circle") {
    const size = Math.max(element.width, element.height);
    const bounds = preset.square ? { width: size, height: size } : {};
    return element.type === "rectangle"
      ? { ...element, ...bounds, shapeKind: preset.polygon, borderRadius: preset.rounded ? 18 : 0 }
      : { ...element, ...bounds };
  }
  if (element.type === "line") {
    const line = preset.curved && element.points?.length === 2 ? {
      ...element, x: element.points[0].x, y: element.points[0].y,
      width: element.points[1].x - element.points[0].x,
      height: element.points[1].y - element.points[0].y, points: undefined,
    } : element;
    const length = Math.hypot(line.width, line.height) || 1;
    const bend = Math.min(80, Math.max(30, length * 0.25));
    return {
      ...line,
      startCap: preset.startCap ?? "none",
      endCap: preset.endCap ?? "none",
      strokeStyle: preset.dashed ? "dashed" : "solid",
      controlPoint: preset.curved ? {
        x: line.x + line.width / 2 + (line.height / length) * bend,
        y: line.y + line.height / 2 - (line.width / length) * bend,
      } : null,
    };
  }
  return element;
};
