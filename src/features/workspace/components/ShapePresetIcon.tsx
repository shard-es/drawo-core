import { polygonPoints } from "@core/elements/polygon";
import type { ShapePreset } from "@core/scene/shapePresets";

export const ShapePresetIcon = ({ preset }: { preset: ShapePreset }) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {preset.polygon ? <polygon points={polygonPoints(preset.polygon).map(p => `${5 + p.x * 22},${5 + p.y * 22}`).join(" ")} />
      : preset.type === "circle" ? <ellipse cx="16" cy="16" rx="11" ry={preset.square ? 11 : 8} />
      : preset.type === "rectangle" ? <rect x="5" y={preset.square ? 5 : 8} width="22" height={preset.square ? 22 : 16} rx={preset.rounded ? 5 : 0} />
      : <>
        <path d={preset.curved ? "M6 25C6 12 16 6 26 10" : "M5 16H27"} strokeDasharray={preset.dashed ? "2.5 3" : undefined} />
        {preset.endCap === "line arrow" && <path d={preset.curved ? "M22.3 5.3L26 10L20.1 10.9" : "M20 10L26 16L20 22"} />}
        {preset.startCap === "line arrow" && <path d={preset.curved ? "M3 17L5 24L12 22" : "M11 10L5 16L11 22"} />}
        {preset.endCap === "triangle arrow" && <path d="M20 10L28 16L20 22Z" fill="currentColor" />}
        {preset.endCap === "diamond arrow" && <path d="M20 16L24 12L28 16L24 20Z" fill="var(--panel-bg)" />}
        {preset.endCap === "circular arrow" && <circle cx="25" cy="16" r="3" fill="var(--panel-bg)" />}
      </>}
  </svg>
);
