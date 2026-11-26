import { useEffect, useId, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import type { Camera } from "@core/scene";
import {
  MAIN_SHAPE_IDS,
  SHAPE_PRESETS,
  getShapePreset,
  type ShapePreset,
} from "@core/scene/shapePresets";
import { ShapeFace, shapeFrame } from "./ShapeFace";
import { ShapePresetIcon } from "./ShapePresetIcon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@shared/ui/tooltip";

const COLUMNS = 5;
const LONG_PRESS_MS = 380;
const DRAG_THRESHOLD_PX = 6;

const mainShapes = MAIN_SHAPE_IDS.map(id => getShapePreset(id));
const basicShapes = SHAPE_PRESETS.filter(preset => preset.type !== "line");
const lineShapes = SHAPE_PRESETS.filter(preset => preset.type === "line");

interface ShapePaint {
  fill: string;
  stroke: string;
  lineStroke: string;
}

interface Props {
  camera: Camera;
  selected: string;
  active: boolean;
  disabled: boolean;
  spanish: boolean;
  paint: ShapePaint;
  onOpen: () => void;
  onSelect: (preset: ShapePreset) => void;
  onDrop: (preset: ShapePreset, x: number, y: number) => void;
}

interface DragState {
  preset: ShapePreset;
  startX: number;
  startY: number;
  dragged: boolean;
  source: DOMRect;
  canvas: HTMLCanvasElement | null;
}

export const ShapesTool = ({ camera, selected, active, disabled, spanish, paint, onOpen, onSelect, onDrop }: Props) => {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<ShapePreset | null>(null);
  const group = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const previewEl = useRef<HTMLDivElement>(null);
  const gesture = useRef<DragState | null>(null);
  const animation = useRef<Animation | null>(null);
  const flight = useRef(0);
  const longPress = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const alive = useRef(true);
  const id = useId();
  const label = spanish ? "Formas" : "Shapes";
  const hint = spanish ? "Clic para dibujar · arrastra al lienzo" : "Click to draw · drag onto the canvas";
  const more = spanish ? "Más formas" : "More shapes";
  const name = (preset: ShapePreset) => (spanish ? preset.es : preset.en);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!group.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    group.current?.querySelector<HTMLButtonElement>(`[data-shape-option="${selected}"]`)?.focus();
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (longPress.current) window.clearTimeout(longPress.current);
      animation.current?.cancel();
    };
  }, []);

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const strokePx = (preset: ShapePreset) => Math.max(1, (preset.type === "line" ? 2 : 1) * camera.zoom);

  const placePreview = (preset: ShapePreset, clientX: number, clientY: number) => {
    const el = previewEl.current;
    if (!el) return;
    const frame = shapeFrame(preset);
    el.style.display = "block";
    el.style.left = `${clientX + frame.centerX * camera.zoom}px`;
    el.style.top = `${clientY + frame.centerY * camera.zoom}px`;
    el.style.width = `${frame.width * camera.zoom}px`;
    el.style.height = `${frame.height * camera.zoom}px`;
    el.style.setProperty("--shape-stroke", `${strokePx(preset)}px`);
  };

  const hidePreview = () => {
    animation.current?.cancel();
    animation.current = null;
    if (previewEl.current) previewEl.current.style.display = "none";
    setPreview(null);
  };

  const showMenu = () => {
    if (disabled) return;
    onOpen();
    setOpen(true);
  };

  const clearTimer = () => {
    if (!longPress.current) return;
    window.clearTimeout(longPress.current);
    longPress.current = null;
  };

  const movePreview = (preset: ShapePreset, clientX: number, clientY: number) => {
    const el = previewEl.current;
    if (!el) return;
    const frame = shapeFrame(preset);
    el.style.left = `${clientX + frame.centerX * camera.zoom}px`;
    el.style.top = `${clientY + frame.centerY * camera.zoom}px`;
  };

  const endGesture = () => {
    clearTimer();
    gesture.current = null;
    hidePreview();
  };

  const returnPreview = async (source: DOMRect) => {
    const el = previewEl.current;
    gesture.current = null;
    if (!el || el.style.display === "none") return hidePreview();
    const token = flight.current;
    const current = el.getBoundingClientRect();
    animation.current?.cancel();
    animation.current = el.animate([
      {
        left: `${current.x + current.width / 2}px`,
        top: `${current.y + current.height / 2}px`,
        width: `${current.width}px`,
        height: `${current.height}px`,
        transform: "translate(-50%, -50%) rotate(0deg)",
        opacity: 1,
      },
      {
        left: `${source.x + source.width / 2}px`,
        top: `${source.y + source.height / 2}px`,
        width: `${source.width}px`,
        height: `${source.height}px`,
        transform: "translate(-50%, -50%) rotate(-3deg)",
        opacity: 0.35,
      },
    ], { duration: reduced() ? 0 : 220, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
    try { await animation.current.finished; } catch { /* replaced or unmounted */ }
    if (alive.current && flight.current === token) hidePreview();
  };

  const begin = (preset: ShapePreset, event: ReactPointerEvent<HTMLButtonElement>, holdForMenu: boolean) => {
    if (disabled || event.button !== 0 || !event.isPrimary) return;
    clearTimer();
    suppressClick.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    const canvas = group.current?.closest(".app-workspace")?.querySelector("canvas") as HTMLCanvasElement | null;
    gesture.current = {
      preset,
      startX: event.clientX,
      startY: event.clientY,
      dragged: false,
      source: event.currentTarget.getBoundingClientRect(),
      canvas,
    };
    if (!holdForMenu) return;
    longPress.current = window.setTimeout(() => {
      longPress.current = null;
      const current = gesture.current;
      if (!current || current.dragged) return;
      suppressClick.current = true;
      showMenu();
    }, LONG_PRESS_MS);
  };

  const move = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = gesture.current;
    if (!current) return;
    if (!current.dragged) {
      if (Math.hypot(event.clientX - current.startX, event.clientY - current.startY) < DRAG_THRESHOLD_PX) return;
      current.dragged = true;
      flight.current += 1;
      clearTimer();
      const preset = current.preset;
      const zoom = camera.zoom;
      const frame = shapeFrame(preset);
      flushSync(() => setPreview(preset));
      placePreview(preset, event.clientX, event.clientY);
      const el = previewEl.current;
      if (el) {
        animation.current?.cancel();
        animation.current = el.animate([
          {
            width: `${current.source.width}px`,
            height: `${current.source.height}px`,
            transform: "translate(-50%, -50%) rotate(-3deg)",
            "--shape-stroke": "1.6px",
          },
          {
            width: `${frame.width * zoom}px`,
            height: `${frame.height * zoom}px`,
            transform: "translate(-50%, -50%) rotate(0deg)",
            "--shape-stroke": `${strokePx(preset)}px`,
          },
        ], { duration: reduced() ? 0 : 260, easing: "cubic-bezier(.16,1,.3,1)" });
      }
    }
    movePreview(current.preset, event.clientX, event.clientY);
  };

  const drop = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = gesture.current;
    if (!current) return;
    const dragged = current.dragged;
    const preset = current.preset;
    const source = current.source;
    if (!dragged) {
      endGesture();
      return;
    }
    suppressClick.current = true;
    clearTimer();
    gesture.current = null;
    setOpen(false);
    const canvas = current.canvas;
    const rect = canvas?.getBoundingClientRect();
    const inside = !!rect && event.clientX >= rect.left && event.clientX <= rect.right
      && event.clientY >= rect.top && event.clientY <= rect.bottom;
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    if (!canvas || !rect || !inside || hit?.closest(".tool-bar, .shapes-popover, #search-library-sidebar")) {
      void returnPreview(source);
      return;
    }
    flushSync(() => onDrop(
      preset,
      camera.x + (event.clientX - rect.left) / camera.zoom,
      camera.y + (event.clientY - rect.top) / camera.zoom,
    ));
    hidePreview();
  };

  const choose = (preset: ShapePreset, fromPointer: boolean) => {
    if (fromPointer && suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    onSelect(preset);
    setOpen(false);
    trigger.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    const options = Array.from(group.current?.querySelectorAll<HTMLButtonElement>("[data-shape-option]") ?? []);
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLUMNS, ArrowUp: -COLUMNS };
    if (event.key === "Home" || event.key === "End" || event.key in moves) {
      event.preventDefault();
      event.stopPropagation();
      const next = event.key === "Home"
        ? 0
        : event.key === "End"
          ? options.length - 1
          : (index + moves[event.key] + options.length) % options.length;
      options[next]?.focus();
    }
  };

  const pointerHandlers = (preset: ShapePreset, holdForMenu: boolean) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => begin(preset, event, holdForMenu),
    onPointerMove: move,
    onPointerUp: drop,
    onPointerCancel: () => {
      const source = gesture.current?.source;
      if (gesture.current?.dragged && source) void returnPreview(source);
      else endGesture();
    },
    onLostPointerCapture: () => {
      const source = gesture.current?.source;
      if (!gesture.current) return;
      if (gesture.current.dragged && source) void returnPreview(source);
      else endGesture();
    },
    onClick: (event: ReactMouseEvent<HTMLButtonElement>) => choose(preset, event.detail > 0),
  });

  const chip = (preset: ShapePreset, position: string) => (
    <button
      key={preset.id}
      type="button"
      className={`shape-chip shape-chip--${position}${preview?.id === preset.id ? " is-source" : ""}`}
      data-shape-chip={preset.id}
      aria-label={name(preset)}
      aria-disabled={disabled}
      aria-pressed={active && selected === preset.id}
      title={name(preset)}
      {...pointerHandlers(preset, true)}
    >
      <ShapeFace
        preset={preset}
        variant="toolbar"
        fill={paint.fill}
        stroke={active && selected === preset.id ? "var(--accent)" : paint.stroke}
        lineStroke={active && selected === preset.id ? "var(--accent)" : paint.lineStroke}
      />
    </button>
  );

  const option = (preset: ShapePreset) => (
    <button
      key={preset.id}
      type="button"
      data-shape-option={preset.id}
      className={`shape-option${preview?.id === preset.id ? " is-source" : ""}`}
      aria-label={name(preset)}
      title={name(preset)}
      aria-pressed={active && selected === preset.id}
      {...pointerHandlers(preset, false)}
    >
      <ShapePresetIcon preset={preset} />
    </button>
  );

  return (
    <div ref={group} className={`shape-tool-group${open ? " is-open" : ""}`}
      onContextMenu={event => { event.preventDefault(); showMenu(); }}>
      <div className="shape-tool">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              ref={trigger}
              type="button"
              className="shape-tool-base"
              aria-label={`${label} · ${more}`}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={id}
              disabled={disabled}
              onClick={() => (open ? setOpen(false) : showMenu())}
            />
          </TooltipTrigger>
          <TooltipContent>
            <p>{label}</p>
          </TooltipContent>
        </Tooltip>
        {mainShapes.map((preset, index) => chip(preset, ["square", "arrow", "circle"][index]))}
      </div>
      {open && (
        <div id={id} className="shapes-popover" role="dialog" aria-label={label} onKeyDown={onKeyDown}>
          <div className="shapes-popover-head">
            <span className="shapes-popover-title">{label}</span>
            <span className="shapes-popover-hint">{hint}</span>
          </div>
          <div className="shapes-grid">{basicShapes.map(option)}</div>
          <div className="shapes-group-label">{spanish ? "Líneas" : "Lines"}</div>
          <div className="shapes-grid shapes-grid--lines">{lineShapes.map(option)}</div>
        </div>
      )}
      {typeof document !== "undefined" && createPortal(
        <div ref={previewEl} className="shape-drag-preview" style={{ display: "none" }} aria-hidden="true">
          {preview && (
            <ShapeFace preset={preview} fill={paint.fill} stroke={paint.stroke} lineStroke={paint.lineStroke} />
          )}
        </div>,
        document.body,
      )}
    </div>
  );
};
