import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const selectionSource = (file) => readFileSync(
  new URL(`../../src/features/canvas/${file}`, import.meta.url),
  "utf8",
);
const canvas = selectionSource("view/CanvasView.tsx");
const shapeControls = selectionSource("selection/components/SelectionShapeControls.tsx");
const stickyControls = canvas.match(
  /const selectedStickyNotes =[\s\S]*?<SelectionShapeControls([\s\S]*?)<SelectionTextControls/,
)?.[1];

assert.ok(stickyControls, "Sticky selection must include fill and text controls");
assert.match(stickyControls, /shapeColors=\{STICKY_FILL_COLORS\}/, "Sticky fill picker uses the sticky palette");
assert.match(canvas, /const STICKY_FILL_COLORS = \[STICKY_COLORS, \[\]\] as const;/);
assert.match(stickyControls, /\bfillOnly\s*\/>/, "Sticky notes use fill-only shape controls");
assert.ok(
  shapeControls.indexOf('className="selectionbar-separator"') < shapeControls.indexOf("{!fillOnly &&"),
  "Fill-only controls already provide the separator after the fill picker",
);
assert.doesNotMatch(
  stickyControls,
  /className="selectionbar-separator"/,
  "Sticky selection must not add a duplicate separator between fill and text controls",
);

console.log("PASS: sticky selection uses a single separator between fill and text controls");
