"""Static regression checks for the Drawo pencil, shape well and sticky notes."""

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
DRAWO = ROOT / "src"


def read(path: str) -> str:
    return (DRAWO / path).read_text()


def css_rule(css: str, selector: str) -> str:
    match = re.search(rf"(?m)^{re.escape(selector)}\s*\{{([^{{}}]*)\}}", css)
    assert match, f"Missing CSS rule: {selector}"
    return match.group(1)


css = read("app/App.css")
icons = read("features/workspace/components/Draw/icons.tsx")
canvas = read("features/canvas/view/CanvasView.tsx")
sticky_layer = read("features/canvas/sticky/StickyNotesLayer.tsx")
sticky = read("core/elements/sticky.ts")
create = read("core/scene/create.ts")
sticky_tool = read("features/workspace/components/StickyToolButton.tsx")
toolbar = read("features/workspace/components/ToolBar.tsx")
export = read("features/workspace/exportImage.ts")

pen_icon = icons.split("export function QuillIcon", 1)[0]
assert 'viewBox="4 3 16 21"' in pen_icon, "Pencil artwork must use its cropped viewBox"
pen_button = css_rule(css, ".tool-item.drawtool-main")
assert re.search(r"\bpadding:\s*0\s*;", pen_button), "Main pencil button must have no padding"
pen_svg_rules = re.findall(r"(?m)^\.drawtool-main \.drawtool-icon\s*\{([^{}]*)\}", css)
assert len(pen_svg_rules) == 1, "Main pencil SVG must not be rescaled by responsive overrides"
pen_svg = pen_svg_rules[0]
assert "width: 100% !important" in pen_svg and "height: 100% !important" in pen_svg
assert "transform: none" in pen_svg
assert not re.search(r"\bscale\s*:", pen_svg + css_rule(css, ".drawtool-icon"))
assert "*:size-6! drawtool-main" not in toolbar, "Tailwind's 24px utility overrides the full-size pencil"

for selector in [".shape-tool", "html.dark .shape-tool"]:
    shape_well = css_rule(css, selector)
    assert "background: transparent" in shape_well, f"{selector} must be transparent at rest"
    assert "box-shadow: none" in shape_well and "inset" not in shape_well
assert css_rule(css, ".shape-tool-base:hover"), "Shape well must retain its hover feedback"
assert "outline: 2px solid var(--accent) !important" in css_rule(css, ".shape-tool-base:focus-visible")
assert "outline: 2px solid var(--accent) !important" in css_rule(css, ".shape-chip:focus-visible")

palette_match = re.search(r"STICKY_COLORS\s*=\s*\[([\s\S]*?)\]\s*as const", sticky)
assert palette_match
palette = re.findall(r'"#[0-9a-fA-F]{6}"', palette_match.group(1))
assert len(palette) == 8
assert palette[0] == '"#ffd84d"', "Default sticky must be a bright, saturated yellow"
assert "const fill = STICKY_COLORS[0]" in create
assert '"--sticky-note-fill": STICKY_COLORS[0]' in sticky_tool
red, green, blue = (int(palette[0][2 + offset:4 + offset], 16) for offset in (0, 2, 4))
assert (max(red, green, blue) - min(red, green, blue)) / max(red, green, blue) > 0.6
assert (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 > 0.75
assert "const STICKY_FILL_COLORS = [STICKY_COLORS, []] as const;" in canvas
sticky_controls = re.search(
    r"const selectedStickyNotes =[\s\S]*?<SelectionShapeControls([\s\S]*?)<SelectionTextControls",
    canvas,
)
assert sticky_controls and "shapeColors={STICKY_FILL_COLORS}" in sticky_controls.group(1)

for selector in [".sticky-sheet--front", ".sticky-drag-preview", ".sticky-face"]:
    assert f"{selector}::before" in css and f"{selector}::after" in css, f"Missing fold on {selector}"
for variable in ["--sticky-note-fold", "--sticky-note-fold-highlight", "--sticky-note-fold-shadow"]:
    declaration = re.search(rf"{re.escape(variable)}:\s*([^;]+);", css)
    assert declaration and "color-mix" in declaration.group(1) and "var(--sticky-note-fill)" in declaration.group(1)
assert "background: linear-gradient(" in css and "clip-path: polygon(0 0, 100% 100%, 0 100%)" in css
assert '"--sticky-note-fill": note.fill' in sticky_layer
assert 'fillStyle === "none" ? "transparent" : "var(--sticky-note-fill)"' in sticky_layer
none_fold = css_rule(css, ".sticky-face.is-none::before,\n.sticky-face.is-none::after")
assert "display: none" in none_fold, "No-fill notes must not paint a fold"
assert "fontSize: note.fontSize * camera.zoom" in sticky_layer and "sticky-face p" in css

export_sticky = export.split('if (element.type === "sticky")', 1)[1].split(
    'if (element.type === "rectangle" || element.type === "circle")', 1
)[0]
assert 'if (element.fillStyle !== "none")' in export_sticky
assert "const foldSize" in export_sticky and "ctx.createLinearGradient" in export_sticky
assert "ctx.moveTo(foldLeft, element.y)" in export_sticky
assert "ctx.lineTo(foldRight, foldBottom)" in export_sticky
assert "ctx.lineTo(foldLeft, foldBottom)" in export_sticky

print("PASS: pencil sizing, transparent shape well, sticky palette, DOM folds and Canvas export fold")
