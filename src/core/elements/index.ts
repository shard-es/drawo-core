import type { CircleElement } from "./circle";
import type { DrawElement } from "./draw";
import type { RectangleElement } from "./rectangle";
import type { TextElement } from "./text";
import type { LineElement } from "./line";
import type { ImageElement } from "./image";
import type { SvgElement } from "./svg";
import type { StickyElement } from "./sticky";

export type SceneElement =
  | RectangleElement
  | CircleElement
  | TextElement
  | DrawElement
  | LineElement
  | ImageElement
  | SvgElement
  | StickyElement;

export type { CircleElement } from "./circle";
export type { DrawElement, DrawPoint } from "./draw";
export type { RectangleElement } from "./rectangle";
export type { TextElement } from "./text";
export {
  getLineCapPadding,
  getLinePathBounds,
  hasLinePathPoints,
  isLineCap,
  LINE_CAPS,
  type LineCap,
  type LineElement,
} from "./line";
export { getDrawPadding } from "./draw";
export type { ImageElement } from "./image";
export type { SvgElement } from "./svg";
export {
  STICKY_COLORS,
  STICKY_DRAG_TYPE,
  STICKY_NOTE_HEIGHT,
  STICKY_NOTE_WIDTH,
  inkColorForStickyFill,
  type StickyElement,
} from "./sticky";

export {
  getStrokeDashArrayAttr,
  getStrokeDashPattern,
  isStrokeStyle,
  STROKE_STYLES,
  type LineStrokeStyle,
  type ShapeStrokeStyle,
  type StrokeStyle,
} from "./strokeStyle";
export { hitTestCircle } from "./circle";
export { createElementId } from "./createId";
export { hitTestDraw } from "./draw";
export { hitTestRectangle } from "./rectangle";
export { hitTestLine } from "./line";
export { hitTestImage } from "./image";
export { hitTestSvg } from "./svg";
export { hitTestSticky } from "./sticky";
export {
  hitTestText,
  getTextFont,
  getTextRunFont,
  getTextLineHeight,
  estimateTextWidth,
  estimateTextHeight,
  parseRichText,
  measureTextLineWidth,
  getTextStartX,
} from "./text";
