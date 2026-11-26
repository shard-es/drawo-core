import { useDrawo } from "../context";
import { ToolBar } from "@features/workspace/components/ToolBar";
import { shapeDropBounds } from "@features/workspace/components/ShapeFace";

export function DrawoToolBar() {
  const ctx = useDrawo();
  const {
    scene,
    resolvedTheme,
    isDarkMode,
    isPresentationMode,
    interactionMode,
    drawingTool,
    messages,
    setInteractionMode,
    setDrawingTool,
    handlers,
  } = ctx;

  // Match CanvasView's stored scene theme, not the host's toolbar theme.
  const isSceneDarkMode =
    scene.settings.theme === "dark" ||
    (scene.settings.theme === "system" && isDarkMode);

  return (
    <ToolBar
      camera={scene.camera}
      locale={ctx.locale}
      shapePreset={scene.settings.shapeDefaults.preset}
      shapePaint={scene.settings.shapeDefaults}
      onShapePresetChange={preset => ctx.setSceneWithoutHistory(current => ({
        ...current, settings: { ...current.settings, shapeDefaults: { ...current.settings.shapeDefaults, preset } },
      }))}
      onCreateSticky={(x, y) => (handlers.handleCreateElement as (...args: unknown[]) => void)("sticky", x, y, messages)}
      interactionMode={interactionMode}
      drawingTool={drawingTool}
      isPresentationMode={isPresentationMode}
      messages={messages}
      setInteractionMode={setInteractionMode}
      setDrawingTool={setDrawingTool}
      drawDefaults={scene.settings.drawDefaults}
      invertPaletteInDarkMode={
        isSceneDarkMode && scene.settings.colorScheme === "drawo"
      }
      strokeColors={resolvedTheme.preset.strokeColors}
      onDrawDefaultStrokeColorChange={
        handlers.handleDrawDefaultStrokeColorChange as (
          drawMode: "draw" | "marker" | "quill",
          strokeColor: string,
        ) => void
      }
      onDrawDefaultStrokeWidthChange={
        handlers.handleDrawDefaultStrokeWidthChange as (
          drawMode: "draw" | "marker" | "quill",
          strokeWidth: number,
        ) => void
      }
      onSelectImageFiles={(files) =>
        (handlers.handleInsertImageFiles as (files: File[]) => void)?.(files)
      }
      onCreateShape={(preset, x, y) => {
        const bounds = shapeDropBounds(preset, x, y);
        ctx.setSceneWithoutHistory(current => ({
          ...current,
          settings: {
            ...current.settings,
            shapeDefaults: { ...current.settings.shapeDefaults, preset: preset.id },
          },
        }));
        setInteractionMode("select");
        setDrawingTool(null);
        (handlers.handleCreateElement as (...args: unknown[]) => void)(preset.type, x, y, messages, bounds);
      }}
    />
  );
}
