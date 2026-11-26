import assert from 'node:assert/strict';
import { initScene } from '../../src/core/scene/types.ts';
import { addElementToScene } from '../../src/core/scene/create.ts';

const messages = { canvas: { newSticky: '', newText: '' } };
const note = addElementToScene(initScene(), 'sticky', 300, 200, messages).elements.at(-1);
assert.equal(note.width, note.height, 'New sticky notes must be square');
assert.equal(note.x + note.width / 2, 300);
assert.equal(note.y + note.height / 2, 200);
console.log('PASS: square sticky centred on placement point');

const { SHAPE_PRESETS, applyShapePreset } = await import('../../src/core/scene/shapePresets.ts');
const { polygonPoints, pointInPolygon } = await import('../../src/core/elements/polygon.ts');
for (const preset of SHAPE_PRESETS) {
  const scene = initScene();
  scene.settings.shapeDefaults.preset = preset.id;
  const created = addElementToScene(scene, preset.type, 300, 200, messages,
    { x: 100, y: 100, width: 150, height: 80 }).elements.at(-1);
  assert.equal(created.type, preset.type);
  if (preset.polygon) {
    assert.equal(created.shapeKind, preset.polygon);
    assert.ok(pointInPolygon(polygonPoints(preset.polygon), 0.5, 0.55));
    assert.ok(!pointInPolygon(polygonPoints(preset.polygon), -0.1, 0.5));
  }
  if (preset.square) assert.equal(created.width, created.height);
  if (preset.type === 'line') {
    assert.equal(created.endCap, preset.endCap ?? 'none');
    assert.equal(created.startCap, preset.startCap ?? 'none');
    assert.equal(Boolean(created.controlPoint), Boolean(preset.curved));
    assert.equal(created.strokeStyle, preset.dashed ? 'dashed' : 'solid');
  }
  assert.deepEqual(applyShapePreset(created, preset.id), created);
}
console.log(`PASS: ${SHAPE_PRESETS.length} editable shape/arrow creation presets`);
