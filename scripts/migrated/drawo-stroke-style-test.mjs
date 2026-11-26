import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  getStrokeDashArrayAttr,
  getStrokeDashPattern,
  STROKE_STYLES,
} from "../../src/core/elements/strokeStyle.ts";
import { updateLineElementsStrokeStyle } from "../../src/core/scene/line.ts";
import { DRAW_STROKE_OPTIONS } from "../../src/features/canvas/rendering/constants.ts";
import { STROKE_STYLE_GROUPS } from "../../src/features/canvas/selection/components/StrokeStyleSelect.tsx";

const read = (path) => readFileSync(new URL(`../../src/${path}`, import.meta.url), "utf8");

assert.deepEqual([...STROKE_STYLES], ["solid", "dashed", "dotted"]);

assert.deepEqual(getStrokeDashPattern("solid", 4), []);
const dashed = getStrokeDashPattern("dashed", 4);
assert.equal(dashed.length, 2);
assert.ok(dashed[0] > 0 && dashed[1] > 0, "dashed needs visible dash and gap");
const dotted = getStrokeDashPattern("dotted", 4);
assert.equal(dotted[0], 0, "dotted is a zero-length dash painted as a round dot");
assert.ok(dotted[1] >= 3, "dotted gap must keep dots apart");
assert.equal(getStrokeDashArrayAttr("solid", 2), "");
assert.equal(getStrokeDashArrayAttr("dotted", 4), dotted.join(" "));

const lineScene = {
  elements: [
    { id: "a", type: "line", strokeStyle: "solid" },
    { id: "b", type: "line", strokeStyle: "solid" },
    { id: "c", type: "rectangle", strokeStyle: "solid" },
  ],
};
const nextScene = updateLineElementsStrokeStyle(lineScene, ["a"], "dotted");
assert.equal(nextScene.elements[0].strokeStyle, "dotted");
assert.equal(nextScene.elements[1].strokeStyle, "solid");
assert.equal(nextScene.elements[2].strokeStyle, "solid");
assert.equal(updateLineElementsStrokeStyle(lineScene, [], "dashed"), lineScene);

assert.equal(STROKE_STYLE_GROUPS.length, 3);
assert.deepEqual(
  STROKE_STYLE_GROUPS.map((group) => group.style),
  ["solid", "dashed", "dotted"],
);
for (const group of STROKE_STYLE_GROUPS) {
  assert.deepEqual([...group.widths], [...DRAW_STROKE_OPTIONS]);
}

const shapeControls = read("features/canvas/selection/components/SelectionShapeControls.tsx");
assert.match(shapeControls, /StrokeStyleItems/, "shape border style uses the shared groups");
assert.match(shapeControls, /onShapeStrokeWidthChange/, "shape style items set the stroke width");
assert.match(shapeControls, /strokeStyle:\s*"none"|value="none"/, "shapes keep a no-border option");

const strokeControls = read("features/canvas/selection/components/SelectionStrokeControls.tsx");
assert.match(strokeControls, /StrokeStyleSelect/, "lines use the shared style dropdown");
assert.match(strokeControls, /onLineStrokeStyleChange/, "lines expose a stroke style handler");

for (const file of [
  "features/canvas/view/CanvasView.tsx",
  "features/workspace/exportImage.ts",
  "features/canvas/rendering/lineRendering.ts",
]) {
  assert.match(read(file), /getStrokeDashPattern/, `${file} renders dashed/dotted strokes`);
}

const lineRendering = read("features/canvas/rendering/lineRendering.ts");
assert.match(lineRendering, /setLineDash/, "line elements apply a dash pattern");
assert.match(read("features/library/svgAsset.ts"), /dotted/, "svg asset export supports dotted");

for (const file of ["app/state/scenePersistence.ts"]) {
  assert.match(read(file), /"dotted"/, `${file} persists dotted strokes`);
}

console.log("PASS: stroke styles solid/dashed/dotted shared by shapes, lines and exports");
