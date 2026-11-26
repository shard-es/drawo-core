import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fontsharePreviewWeight, isFontshareFamily } from "../../src/lib/fontshare.ts";

const source = readFileSync(
  new URL("../../src/features/canvas/selection/components/SelectionTextControls.tsx", import.meta.url),
  "utf8",
);
const trigger = source.match(/<DropdownMenuSubTrigger\b[\s\S]*?<\/DropdownMenuSubTrigger>/)?.[0];
assert.ok(trigger, "Font submenu trigger must exist");
assert.match(source, /selectedFontFamily && isFontshareFamily\(selectedFontFamily\)/);
assert.match(trigger, /selectedFontshareFamily \?\? localeMessages\.selectionBar\.moreFonts/);
assert.match(trigger, /fontFamily: `"\$\{selectedFontshareFamily\}", sans-serif`/);
assert.match(source, /fontWeight: fontsharePreviewWeight\(name\)/);

for (const family of ["Poppins", "Clash Display", "Pencerio"]) {
  assert.equal(isFontshareFamily(family), true, `Expected Fontshare family: ${family}`);
  assert.ok(Number.isFinite(fontsharePreviewWeight(family)), `Expected supported ${family} weight`);
}
for (const family of ["Rubik", "Shantell Sans", "Imbue", "Cascadia Code", "Unknown", undefined]) {
  assert.equal(isFontshareFamily(family), false, `Unexpected Fontshare family: ${family}`);
}
console.log("PASS: selected extra font label/typeface/weight and basic, unknown, mixed fallback");
