import type { CSSProperties } from "react";
import { parseRichText, type StickyElement } from "@core/elements";

interface StickyNotesLayerProps {
  notes: StickyElement[];
  camera: { x: number; y: number; zoom: number };
  selectedIds: string[];
  editingId: string | null;
  placeholder: string;
}

const toPlainText = (value: string): string => {
  return parseRichText(value)
    .map((line) => line.runs.map((run) => run.text).join(""))
    .join("\n")
    .trim();
};

export const StickyNotesLayer = ({
  notes,
  camera,
  selectedIds,
  editingId,
  placeholder,
}: StickyNotesLayerProps) => {
  return (
    <div className="sticky-layer" aria-hidden={notes.length === 0}>
      {notes.map((note) => {
        const left = (note.x - camera.x) * camera.zoom;
        const top = (note.y - camera.y) * camera.zoom;
        const width = Math.max(1, note.width) * camera.zoom;
        const height = Math.max(1, note.height) * camera.zoom;
        const text = toPlainText(note.text);
        const isEditing = editingId === note.id;
        const fillStyle = note.fillStyle ?? "solid";

        return (
          <div
            key={note.id}
            className="sticky-slot"
            style={{
              left,
              top,
              width,
              height,
              transform: `rotate(${note.rotation}deg)`,
              opacity: Math.max(0, Math.min(100, note.opacity)) / 100,
            }}
          >
            <div
              className={`sticky-face${fillStyle === "hachure" ? " is-hachure" : ""}${fillStyle === "none" ? " is-none" : ""}${selectedIds.includes(note.id) ? " is-selected" : ""}`}
              style={{
                "--sticky-note-fill": note.fill,
                background: fillStyle === "none" ? "transparent" : "var(--sticky-note-fill)",
                color: note.color,
                fontFamily: note.fontFamily,
                fontSize: note.fontSize * camera.zoom,
                fontWeight: note.fontWeight,
                fontStyle: note.fontStyle,
                textAlign: note.textAlign,
                padding: `${26 * camera.zoom}px ${28 * camera.zoom}px ${22 * camera.zoom}px`,
                borderRadius: `${4 * camera.zoom}px`,
              } as CSSProperties}
            >
              {!isEditing && (
                <p className={text.length === 0 ? "is-placeholder" : undefined}>
                  {text.length === 0 ? placeholder : parseRichText(note.text).map((line, i) => <span key={i}>
                    {i > 0 && <br />}
                    {line.runs.map((run, j) => <span key={j} style={{
                      fontWeight: run.bold === undefined ? undefined : run.bold ? 700 : 400,
                      fontStyle: run.italic === undefined ? undefined : run.italic ? "italic" : "normal",
                      textDecoration: [run.underline ? "underline" : "", run.strikethrough ? "line-through" : ""].filter(Boolean).join(" ") || undefined,
                    }}>{run.text}</span>)}
                  </span>)}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
