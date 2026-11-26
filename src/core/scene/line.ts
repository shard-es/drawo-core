import type { Scene } from "./types";
import type { LineStrokeStyle } from "../elements/strokeStyle";

export const updateLineElementsStrokeStyle = (
  scene: Scene,
  ids: string[],
  strokeStyle: LineStrokeStyle,
): Scene => {
  if (ids.length === 0) {
    return scene;
  }

  const targetIds = new Set(ids);

  return {
    ...scene,
    elements: scene.elements.map((element) =>
      targetIds.has(element.id) && element.type === "line"
        ? { ...element, strokeStyle }
        : element,
    ),
  };
};
