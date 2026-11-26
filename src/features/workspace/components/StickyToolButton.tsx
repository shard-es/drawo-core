import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import type { Camera } from "@core/scene";
import { STICKY_COLORS, STICKY_NOTE_WIDTH } from "@core/elements";
import { requestStickyEdit } from "@features/canvas/sticky/stickyEditRequest";
import { Tooltip, TooltipContent, TooltipTrigger } from "@shared/ui/tooltip";

interface Props {
  camera: Camera;
  disabled: boolean;
  label: string;
  hint: string;
  onCreate: (x: number, y: number) => void;
}

type Gesture = { x: number; y: number; dragged: boolean; source: DOMRect; canvas: HTMLCanvasElement };

const noteStyle = { "--sticky-note-fill": STICKY_COLORS[0] } as CSSProperties;

export const StickyToolButton = ({ camera, disabled, label, hint, onCreate }: Props) => {
  const button = useRef<HTMLButtonElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const animation = useRef<Animation | null>(null);
  const busy = useRef(false);
  const alive = useRef(true);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = () => button.current?.closest(".app-workspace")?.querySelector("canvas") ?? null;
  const sourceRect = () => button.current?.querySelector(".sticky-sheet--front")?.getBoundingClientRect();

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; animation.current?.cancel(); };
  }, []);

  const reset = () => {
    if (preview.current) preview.current.style.display = "none";
    button.current?.classList.remove("is-lifting");
    gesture.current = null;
    busy.current = false;
  };

  const showPreview = (x: number, y: number, size: number) => {
    const el = preview.current;
    if (!el) return;
    Object.assign(el.style, { display: "block", left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` });
    button.current?.classList.add("is-lifting");
  };

  const finish = async (target: HTMLCanvasElement, x: number, y: number, from?: DOMRect) => {
    const el = preview.current;
    if (!el || disabled) return reset();
    busy.current = true;
    const size = STICKY_NOTE_WIDTH * camera.zoom;
    const rect = target.getBoundingClientRect();
    if (from) showPreview(from.x + from.width / 2, from.y + from.height / 2, from.width);
    const current = el.getBoundingClientRect();
    Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` });
    animation.current?.cancel();
    animation.current = el.animate([
      { left: `${current.x + current.width / 2}px`, top: `${current.y + current.height / 2}px`, width: `${current.width}px`, height: `${current.height}px`, transform: "translate(-50%, -50%) rotate(-2deg)" },
      { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px`, transform: "translate(-50%, -50%) rotate(0deg)" },
    ], { duration: reduced() ? 0 : from ? 380 : 160, easing: "cubic-bezier(.2,.8,.2,1)" });
    try {
      await animation.current.finished;
      if (!alive.current) return;
      requestStickyEdit();
      flushSync(() => onCreate(camera.x + (x - rect.left) / camera.zoom, camera.y + (y - rect.top) / camera.zoom));
      reset();
    } catch { if (alive.current) reset(); }
  };

  const activate = () => {
    if (disabled || busy.current) return;
    const target = canvas(), source = sourceRect();
    if (!target || !source) return;
    const rect = target.getBoundingClientRect();
    void finish(target, rect.x + rect.width / 2, rect.y + rect.height / 2, source);
  };

  const cancel = async () => {
    const el = preview.current, source = sourceRect();
    gesture.current = null;
    if (!el || !source || el.style.display === "none") return reset();
    busy.current = true;
    animation.current?.cancel();
    const current = el.getBoundingClientRect();
    animation.current = el.animate([
      { left: `${current.x + current.width / 2}px`, top: `${current.y + current.height / 2}px`, width: `${current.width}px`, height: `${current.height}px`, opacity: 1 },
      { left: `${source.x + source.width / 2}px`, top: `${source.y + source.height / 2}px`, width: `${source.width}px`, height: `${source.height}px`, opacity: 0.5 },
    ], { duration: reduced() ? 0 : 220, easing: "cubic-bezier(.2,.8,.2,1)" });
    try { await animation.current.finished; } catch { /* Cancelled by unmount. */ }
    if (alive.current) reset();
  };

  const pointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || busy.current || event.button !== 0 || !event.isPrimary) return;
    const target = canvas(), source = sourceRect();
    if (!target || !source) return;
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { x: event.clientX, y: event.clientY, dragged: false, source, canvas: target };
  };

  const pointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current, el = preview.current;
    if (!active || !el) return;
    if (!active.dragged && Math.hypot(event.clientX - active.x, event.clientY - active.y) < 6) return;
    if (!active.dragged) {
      active.dragged = true;
      const size = STICKY_NOTE_WIDTH * camera.zoom;
      showPreview(event.clientX, event.clientY, size);
      animation.current = el.animate([
        { width: `${active.source.width}px`, height: `${active.source.height}px`, transform: "translate(-50%, -50%) rotate(-3deg)" },
        { width: `${size}px`, height: `${size}px`, transform: "translate(-50%, -50%) rotate(0deg)" },
      ], { duration: reduced() ? 0 : 260, easing: "cubic-bezier(.16,1,.3,1)" });
    }
    el.style.left = `${event.clientX}px`;
    el.style.top = `${event.clientY}px`;
  };

  const pointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active) return;
    gesture.current = null;
    if (!active.dragged) return activate();
    const rect = active.canvas.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right
      && event.clientY >= rect.top && event.clientY <= rect.bottom;
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    if (inside && !hit?.closest(".tool-bar, .shapes-popover, #search-library-sidebar")) {
      void finish(active.canvas, event.clientX, event.clientY);
    } else {
      void cancel();
    }
  };

  return <>
    <Tooltip>
      <TooltipTrigger asChild>
        <button ref={button} type="button" className="tool-item sticky-tool" aria-label={label}
          aria-disabled={disabled} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
          onPointerCancel={() => void cancel()} onLostPointerCapture={() => { if (gesture.current) void cancel(); }}
          onKeyDown={event => { if (event.key === "Escape") { animation.current?.cancel(); reset(); } }}
          onClick={event => { if (event.detail === 0) activate(); }}>
          <span className="sticky-tool-note" style={noteStyle} aria-hidden="true">
            <span className="sticky-sheet sticky-sheet--back" />
            <span className="sticky-sheet sticky-sheet--middle" />
            <span className="sticky-sheet sticky-sheet--front" />
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent sideOffset={22}><p>{hint}</p></TooltipContent>
    </Tooltip>
    {typeof document !== "undefined" && createPortal(
      <div ref={preview} className="sticky-drag-preview" style={{ ...noteStyle, display: "none" }} aria-hidden="true" />,
      document.body,
    )}
  </>;
};
