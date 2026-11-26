import assert from "node:assert/strict";
import { initScene } from "../../src/core/scene/types.ts";
import { createInitialAppState } from "../../src/app/state/reducer.ts";

const remote = initScene();
remote.elements = [{
  id: "remote-sticky",
  type: "sticky",
  x: 40,
  y: 60,
  width: 188,
  height: 188,
  rotation: 0,
  fillStyle: "solid",
  fill: "#ffd84d",
  stroke: "#cccccc",
  strokeWidth: 1,
  strokeStyle: "none",
  opacity: 100,
  tilt: 0,
  createdAt: 1,
  text: "Remote",
  fontFamily: "Shantell Sans, sans-serif",
  fontSize: 22,
  fontWeight: "500",
  fontStyle: "normal",
  color: "#3d2b12",
  textAlign: "left",
}];
const originalSettings = JSON.stringify(remote.settings);
const hydrated = createInitialAppState(remote, true);
assert.equal(hydrated.present.elements[0]?.id, "remote-sticky");
assert.equal(hydrated.present.elements[0]?.text, "Remote");
assert.notEqual(hydrated.present, remote, "normalization must not mutate the host scene");
assert.equal(JSON.stringify(remote.settings), originalSettings);
assert.equal(createInitialAppState(undefined, true).present.elements.length, 0);
console.log("PASS: initialScene hydrates the reducer and disabled persistence starts empty");
