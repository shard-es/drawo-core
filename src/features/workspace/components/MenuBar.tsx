import {
  type ChangeEvent,
  type ReactNode,
  useCallback,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { LocaleMessages } from "@shared/i18n";
import type { SceneElement } from "@core/elements";
import {
  alignSelectedElements,
  distributeSelectedElements,
  duplicateSelectedElements,
  flipSelectedElements,
  getElementsWorldBounds,
  groupSelectedElements,
  pasteElementsIntoScene,
  removeSelectedElement,
  reorderSelectedElements,
  selectElement,
  selectElements,
  type Scene,
  ungroupSelectedElements,
  updateSceneSettings,
  updateTextElementsFontFamily,
  updateTextElementsFontSize,
  updateTextElementsFontStyle,
  updateTextElementsFontWeight,
  updateTextElementsTextAlign,
} from "@core/scene";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowDownToSquare,
  ArrowUp,
  ArrowUpToLine,
  ArrowUturnCcwLeft,
  ArrowUturnCwRight,
  ArrowsExpand,
  ArrowsExpandHorizontal,
  ArrowsExpandVertical,
  Bars,
  Bold,
  BroomMotion,
  ChevronsExpandUpRight,
  Circles5Random,
  Code,
  Copy,
  CopyPlus,
  Cubes3,
  Cup,
  Dots9,
  Eye,
  File,
  FilePlus,
  FolderOpen,
  Font,
  Frame,
  House,
  Gear,
  Heading,
  Italic,
  LayoutCells,
  LayoutHeaderCursor,
  Magnifier,
  MagnifierMinus,
  MagnifierPlus,
  Minus,
  Molecule,
  ObjectAlignJustifyHorizontal,
  ObjectAlignJustifyVertical,
  ObjectsAlignBottom,
  ObjectsAlignCenterHorizontal,
  ObjectsAlignCenterVertical,
  ObjectsAlignLeft,
  ObjectsAlignRight,
  ObjectsAlignTop,
  Pencil,
  PencilToLine,
  PencilToSquare,
  Picture,
  Plus,
  Rectangles4,
  Route,
  Scissors,
  Sparkles,
  SquareDashedCircle,
  Text,
  TextAlignCenter,
  TextAlignLeft,
  TextAlignRight,
  TrashBin,
  VectorSquare,
  Xmark,
} from "@gravity-ui/icons";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@shared/ui/dropdown-menu";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/ui/dialog";
import { Alt, Ctrl, Shift } from "@shared/lib/platform/macShortcuts";
import {
  MAX_CAMERA_ZOOM,
  MIN_CAMERA_ZOOM,
} from "@features/canvas/interaction/constants";
import { ColorSwatchPicker } from "@shared/ui/ColorSwatchPicker";
import { Slider } from "@shared/ui/slider";
import { Switch } from "@shared/ui/switch";
import { ThemeDialog } from "@app/theme/themeDialog";
import { Input } from "@shared/ui/input";
import type { ExportImageFormat } from "@features/workspace/exportImage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shared/ui/select";

export interface MenuBarProps {
  scene: Scene;
  messages: LocaleMessages;
  setScene: Dispatch<SetStateAction<Scene>>;
  setSceneWithoutHistory: Dispatch<SetStateAction<Scene>>;
  onExportProject: () => void;
  onExportImage: (options: {
    format: ExportImageFormat;
    qualityScale: number;
    transparentBackground: boolean;
    padding: number;
  }) => Promise<void>;
  onOpenProject: (file: File) => Promise<void>;
  /** Extra items appended inside the File submenu (before the separator + Clear). */
  extraFileItems?: ReactNode;
  /** Extra items appended inside the View submenu. */
  extraViewItems?: ReactNode;
  /** Extra items appended inside the Settings submenu. */
  extraSettingsItems?: ReactNode;
  /** Custom top-level submenus inserted before Settings. */
  extraMenuSections?: ReactNode;
  /** Content rendered just before Settings. */
  beforeLinks?: ReactNode;
  /** Content rendered after Settings (at the very end of the menu). */
  afterSettings?: ReactNode;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onCopySelection?: () => void;
  onCutSelection?: () => void;
  onPasteSelection?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onZoomReset?: () => void;
  /** Current project name, shown in the rename dialog. */
  projectName?: string | null;
  /** Called when the user asks to go back to the home/studio screen. */
  onGoHome?: () => void;
  /** Called when the user confirms a new project name. */
  onRenameProject?: (name: string) => void | Promise<void>;
}

export const MenuBar = ({
  scene,
  messages,
  setScene,
  setSceneWithoutHistory,
  onExportProject,
  onExportImage,
  onOpenProject,
  extraFileItems,
  extraViewItems,
  extraSettingsItems,
  extraMenuSections,
  beforeLinks,
  afterSettings,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  onCopySelection,
  onCutSelection,
  onPasteSelection,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  projectName,
  onGoHome,
  onRenameProject,
}: MenuBarProps) => {
  const [isThemeDialogOpen, setIsThemeDialogOpen] = useState(false);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportImageFormat>("png");
  const [exportQuality, setExportQuality] = useState(2);
  const [exportPadding, setExportPadding] = useState(24);
  const [exportTransparentBackground, setExportTransparentBackground] =
    useState(false);
  const [isLaserPointerOpen, setIsLaserPointerOpen] = useState(false);
  const [clearMode, setClearMode] = useState<"clear" | "new">("clear");
  const [isOpenProjectConfirmOpen, setIsOpenProjectConfirmOpen] =
    useState(false);
  const [pendingProjectFile, setPendingProjectFile] = useState<File | null>(
    null,
  );
  const [laserSettings, setLaserSettings] = useState(
    scene.settings.laserSettings,
  );
  const projectInputRef = useRef<HTMLInputElement | null>(null);
  const localClipboardRef = useRef<SceneElement[] | null>(null);
  const hasElements = scene.elements.length > 0;
  const selectedIds =
    scene.selectedIds.length > 0
      ? scene.selectedIds
      : scene.selectedId
        ? [scene.selectedId]
        : [];
  const selectedCount = selectedIds.length;
  const hasSelection = selectedCount > 0;
  const selectedElements = scene.elements.filter((element) =>
    selectedIds.includes(element.id),
  );
  const textElements = selectedElements.filter(
    (element) =>
      element.type === "text" ||
      element.type === "rectangle" ||
      element.type === "circle" ||
      element.type === "sticky",
  );
  const textIds = textElements.map((element) => element.id);
  const hasTextSelection = textIds.length > 0;
  const canGroup = selectedCount >= 2;
  const canUngroup = selectedElements.some((element) =>
    Boolean(element.groupId),
  );
  const canFlip = selectedElements.some((element) => element.type !== "text");
  const allBold =
    hasTextSelection &&
    textElements.every(
      (element) => element.fontWeight === "700" || Number(element.fontWeight) >= 600,
    );
  const allItalic =
    hasTextSelection &&
    textElements.every((element) => element.fontStyle === "italic");

  const handleLaserDialogOpen = (open: boolean) => {
    setIsLaserPointerOpen(open);
    if (open) {
      setLaserSettings(scene.settings.laserSettings);
    }
  };

  const handleLaserSave = () => {
    setSceneWithoutHistory((currentScene) =>
      updateSceneSettings(currentScene, {
        laserSettings: laserSettings,
      }),
    );
    setIsLaserPointerOpen(false);
  };

  const handleLaserReset = () => {
    setLaserSettings({
      lifetime: 600,
      baseWidth: 11,
      shadow: false,
      minWidth: 0.3,
      color: "#FF1A28",
    });
  };

  const handleClearCanvas = useCallback(() => {
    setScene((currentScene) => {
      if (currentScene.elements.length === 0 && clearMode !== "new") {
        return currentScene;
      }

      return {
        ...currentScene,
        elements: [],
        selectedId: null,
        selectedIds: [],
        camera:
          clearMode === "new"
            ? { x: 0, y: 0, zoom: 1 }
            : currentScene.camera,
      };
    });
    setIsClearDialogOpen(false);
  }, [clearMode, setScene]);

  const copySelection = useCallback(() => {
    if (onCopySelection) {
      onCopySelection();
      return;
    }

    if (selectedElements.length === 0) {
      return;
    }

    localClipboardRef.current = selectedElements.map((element) => ({
      ...element,
    }));
  }, [onCopySelection, selectedElements]);

  const cutSelection = useCallback(() => {
    if (onCutSelection) {
      onCutSelection();
      return;
    }

    copySelection();
    setScene((currentScene) => removeSelectedElement(currentScene));
  }, [copySelection, onCutSelection, setScene]);

  const pasteSelection = useCallback(() => {
    if (onPasteSelection) {
      onPasteSelection();
      return;
    }

    const elements = localClipboardRef.current;
    if (!elements || elements.length === 0) {
      return;
    }

    setScene((currentScene) =>
      pasteElementsIntoScene(currentScene, elements, {
        offsetX: 24,
        offsetY: 24,
      }),
    );
  }, [onPasteSelection, setScene]);

  const frameElements = useCallback(
    (elements: SceneElement[]) => {
      const bounds = getElementsWorldBounds(elements);
      if (!bounds) {
        return;
      }

      setSceneWithoutHistory((currentScene) => {
        const padding = 72;
        const viewportWidth = Math.max(1, window.innerWidth);
        const viewportHeight = Math.max(1, window.innerHeight);
        const zoom = Math.min(
          2,
          MAX_CAMERA_ZOOM,
          Math.max(
            MIN_CAMERA_ZOOM,
            Math.min(
              (viewportWidth - padding * 2) / bounds.width,
              (viewportHeight - padding * 2) / bounds.height,
            ),
          ),
        );
        const centerX = bounds.x + bounds.width / 2;
        const centerY = bounds.y + bounds.height / 2;

        return {
          ...currentScene,
          camera: {
            zoom,
            x: centerX - viewportWidth / (2 * zoom),
            y: centerY - viewportHeight / (2 * zoom),
          },
        };
      });
    },
    [setSceneWithoutHistory],
  );

  const zoomViewport = useCallback(
    (direction: "in" | "out" | "reset") => {
      if (direction === "in" && onZoomIn) {
        onZoomIn();
        return;
      }
      if (direction === "out" && onZoomOut) {
        onZoomOut();
        return;
      }
      if (direction === "reset" && onZoomReset) {
        onZoomReset();
        return;
      }

      setSceneWithoutHistory((currentScene) => {
        const currentZoom = currentScene.camera.zoom;
        const nextZoom =
          direction === "reset"
            ? 1
            : Math.min(
                MAX_CAMERA_ZOOM,
                Math.max(
                  MIN_CAMERA_ZOOM,
                  currentZoom * (direction === "in" ? 1.2 : 1 / 1.2),
                ),
              );
        if (nextZoom === currentZoom) {
          return currentScene;
        }

        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const worldX = centerX / currentZoom + currentScene.camera.x;
        const worldY = centerY / currentZoom + currentScene.camera.y;

        return {
          ...currentScene,
          camera: {
            x: worldX - centerX / nextZoom,
            y: worldY - centerY / nextZoom,
            zoom: nextZoom,
          },
        };
      });
    },
    [onZoomIn, onZoomOut, onZoomReset, setSceneWithoutHistory],
  );

  const applyOpenProject = useCallback(
    async (file: File) => {
      try {
        await onOpenProject(file);
      } catch {
        window.alert(messages.dialogs.openProject.invalidFile);
      }
    },
    [messages.dialogs.openProject.invalidFile, onOpenProject],
  );

  const handleOpenProjectFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0] ?? null;
      event.currentTarget.value = "";
      if (!file) {
        return;
      }

      if (!file.name.toLowerCase().endsWith(".drawo")) {
        window.alert(messages.dialogs.openProject.invalidExtension);
        return;
      }

      if (hasElements) {
        setPendingProjectFile(file);
        setIsOpenProjectConfirmOpen(true);
        return;
      }

      void applyOpenProject(file);
    },
    [
      applyOpenProject,
      hasElements,
      messages.dialogs.openProject.invalidExtension,
    ],
  );

  const handleConfirmOpenProject = useCallback(() => {
    if (!pendingProjectFile) {
      setIsOpenProjectConfirmOpen(false);
      return;
    }

    const nextFile = pendingProjectFile;
    setPendingProjectFile(null);
    setIsOpenProjectConfirmOpen(false);
    void applyOpenProject(nextFile);
  }, [applyOpenProject, pendingProjectFile]);

  const handleRenameDialogOpen = (open: boolean) => {
    setIsRenameDialogOpen(open);
    if (open) setRenameDraft(projectName ?? "");
  };

  const handleRenameConfirm = async () => {
    const nextName = renameDraft.trim();
    if (!nextName) return;
    await onRenameProject?.(nextName);
    setIsRenameDialogOpen(false);
  };

  const handleExportImage = useCallback(async () => {
    if (isExportingImage) {
      return;
    }

    setIsExportingImage(true);

    try {
      await onExportImage({
        format: exportFormat,
        qualityScale: exportQuality,
        transparentBackground: exportTransparentBackground,
        padding: exportPadding,
      });
      setIsExportDialogOpen(false);
    } catch {
      window.alert(messages.dialogs.exportImage.genericError);
    } finally {
      setIsExportingImage(false);
    }
  }, [
    exportFormat,
    exportPadding,
    exportQuality,
    exportTransparentBackground,
    isExportingImage,
    messages.dialogs.exportImage.genericError,
    onExportImage,
  ]);

  return (
    <div className="settings-bar">
      <input
        ref={projectInputRef}
        type="file"
        accept=".drawo"
        hidden
        onChange={handleOpenProjectFileChange}
      />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className={`tool-item`} onClick={() => { }}>
            <Bars />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {onGoHome ? (
            <>
              <DropdownMenuItem onSelect={onGoHome}>
                <House /> {messages.menu.home}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          ) : null}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <File />
              {messages.menu.file}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem
                onClick={() => {
                  if (!hasElements) {
                    setSceneWithoutHistory((currentScene) => ({
                      ...currentScene,
                      camera: { x: 0, y: 0, zoom: 1 },
                      selectedId: null,
                      selectedIds: [],
                    }));
                    return;
                  }
                  setClearMode("new");
                  setIsClearDialogOpen(true);
                }}
              >
                <FilePlus /> {messages.menu.commands.newCanvas}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  projectInputRef.current?.click();
                }}
              >
                <FolderOpen /> {messages.menu.openProject}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onExportProject}>
                <ArrowDownToSquare /> {messages.menu.saveProject}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setIsExportDialogOpen(true)}
                disabled={!hasElements}
              >
                <Picture /> {messages.menu.exportProject}
              </DropdownMenuItem>
              {onRenameProject ? (
                <DropdownMenuItem onClick={() => handleRenameDialogOpen(true)}>
                  <PencilToLine /> {messages.menu.renameProject}
                </DropdownMenuItem>
              ) : null}
              {extraFileItems}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setClearMode("clear");
                  setIsClearDialogOpen(true);
                }}
                disabled={!hasElements}
              >
                <BroomMotion /> {messages.menu.clearCanvas}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <PencilToSquare />
              {messages.menu.edit}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem disabled={!canUndo || !onUndo} onClick={onUndo}>
                <ArrowUturnCcwLeft /> {messages.menu.commands.undo}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>Z</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!canRedo || !onRedo} onClick={onRedo}>
                <ArrowUturnCwRight /> {messages.menu.commands.redo}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>{Shift()}</span>+ <span>Z</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={!hasSelection} onClick={cutSelection}>
                <Scissors /> {messages.contextMenu.cut}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>X</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!hasSelection} onClick={copySelection}>
                <Copy /> {messages.contextMenu.copy}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>C</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={pasteSelection}>
                <ArrowDownToLine /> {messages.contextMenu.paste}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>V</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!hasSelection}
                onClick={() => {
                  setScene((currentScene) => duplicateSelectedElements(currentScene));
                }}
              >
                <CopyPlus /> {messages.contextMenu.duplicate}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>D</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasSelection}
                variant="destructive"
                onClick={() => {
                  setScene((currentScene) => removeSelectedElement(currentScene));
                }}
              >
                <TrashBin /> {messages.contextMenu.delete}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!hasElements}
                onClick={() => {
                  setScene((currentScene) =>
                    selectElements(
                      currentScene,
                      currentScene.elements.map((element) => element.id),
                    ),
                  );
                }}
              >
                <Cubes3 /> {messages.contextMenu.selectEverything}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>A</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasSelection}
                onClick={() => {
                  setScene((currentScene) => selectElement(currentScene, null));
                }}
              >
                <Xmark /> {messages.menu.commands.deselect}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={scene.settings.snapToGrid}
                onClick={() => {
                  setSceneWithoutHistory((currentScene) =>
                    updateSceneSettings(currentScene, {
                      snapToGrid: !currentScene.settings.snapToGrid,
                    }),
                  );
                }}
              >
                <SquareDashedCircle /> {messages.menu.snapToGrid}
              </DropdownMenuCheckboxItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Eye />
              {messages.menu.view}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onClick={() => zoomViewport("in")}>
                <MagnifierPlus /> {messages.menu.commands.zoomIn}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => zoomViewport("out")}>
                <MagnifierMinus /> {messages.menu.commands.zoomOut}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => zoomViewport("reset")}>
                <Magnifier /> {messages.menu.commands.zoomReset}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasElements}
                onClick={() => frameElements(scene.elements)}
              >
                <ArrowsExpand /> {messages.menu.commands.fitContent}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasSelection}
                onClick={() => frameElements(selectedElements)}
              >
                <Frame /> {messages.menu.commands.fitSelection}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={scene.settings.showGrid}
                onClick={() => {
                  setSceneWithoutHistory((currentScene) =>
                    updateSceneSettings(currentScene, {
                      showGrid: !currentScene.settings.showGrid,
                    }),
                  );
                }}
              >
                <LayoutCells /> {messages.menu.showGrid}{" "}
              </DropdownMenuCheckboxItem>

              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <LayoutHeaderCursor />
                  {messages.menu.gridStyle}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup
                    value={scene.settings.gridStyle}
                    onValueChange={(value) => {
                      if (value !== "dots" && value !== "squares") {
                        return;
                      }

                      setSceneWithoutHistory((currentScene) =>
                        updateSceneSettings(currentScene, {
                          gridStyle: value,
                        }),
                      );
                    }}
                  >
                    <DropdownMenuRadioItem value="dots">
                      <Dots9 />
                      {messages.menu.gridStyleDots}
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="squares">
                      <Rectangles4 />
                      {messages.menu.gridStyleSquares}
                    </DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />

              <DropdownMenuCheckboxItem
                checked={scene.settings.zenMode}
                onClick={() => {
                  setSceneWithoutHistory((currentScene) =>
                    updateSceneSettings(currentScene, {
                      zenMode: !currentScene.settings.zenMode,
                    }),
                  );
                }}
              >
                <Cup /> {messages.menu.zenMode}
                <div className="drawo-keybind">
                  <span>{Alt()}</span>+ <span>Z</span>
                </div>
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={scene.settings.presentationMode}
                onClick={() => {
                  setSceneWithoutHistory((currentScene) =>
                    updateSceneSettings(currentScene, {
                      presentationMode: !currentScene.settings.presentationMode,
                    }),
                  );
                }}
              >
                <ChevronsExpandUpRight /> {messages.menu.presentationMode}
                <div className="drawo-keybind">
                  <span>{Alt()}</span>+ <span>R</span>
                </div>
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={scene.settings.quillDrawOptimizations}
                onClick={() => {
                  setSceneWithoutHistory((currentScene) =>
                    updateSceneSettings(currentScene, {
                      quillDrawOptimizations:
                        !currentScene.settings.quillDrawOptimizations,
                    }),
                  );
                }}
              >
                <Molecule /> {messages.menu.quillDrawOptimizations}
              </DropdownMenuCheckboxItem>
              {extraViewItems}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <VectorSquare />
              {messages.menu.object}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem
                disabled={!canGroup}
                onClick={() => {
                  setScene((currentScene) => groupSelectedElements(currentScene));
                }}
              >
                <VectorSquare /> {messages.contextMenu.group}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>G</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!canUngroup}
                onClick={() => {
                  setScene((currentScene) => ungroupSelectedElements(currentScene));
                }}
              >
                <Circles5Random /> {messages.contextMenu.ungroup}
                <div className="drawo-keybind">
                  <span>{Ctrl()}</span>+ <span>{Shift()}</span>+ <span>G</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!hasSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    reorderSelectedElements(currentScene, "front"),
                  );
                }}
              >
                <ArrowUpToLine /> {messages.contextMenu.layers.bringToFront}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    reorderSelectedElements(currentScene, "forward"),
                  );
                }}
              >
                <ArrowUp /> {messages.contextMenu.layers.bringForward}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    reorderSelectedElements(currentScene, "backward"),
                  );
                }}
              >
                <ArrowDown /> {messages.contextMenu.layers.sendBackward}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    reorderSelectedElements(currentScene, "back"),
                  );
                }}
              >
                <ArrowDownToLine /> {messages.contextMenu.layers.sendToBack}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!canFlip}
                onClick={() => {
                  setScene((currentScene) =>
                    flipSelectedElements(currentScene, "horizontal"),
                  );
                }}
              >
                <ArrowsExpandHorizontal /> {messages.menu.commands.flipHorizontal}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!canFlip}
                onClick={() => {
                  setScene((currentScene) =>
                    flipSelectedElements(currentScene, "vertical"),
                  );
                }}
              >
                <ArrowsExpandVertical /> {messages.menu.commands.flipVertical}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Text />
              {messages.menu.text}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsFontFamily(currentScene, textIds, "Rubik"),
                  );
                }}
              >
                <Font /> {messages.fontFamilies.simple}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsFontFamily(currentScene, textIds, "Shantell Sans"),
                  );
                }}
              >
                <Pencil /> {messages.fontFamilies.handwritten}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsFontFamily(currentScene, textIds, "Imbue"),
                  );
                }}
              >
                <Heading /> {messages.fontFamilies.elegant}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsFontFamily(currentScene, textIds, "Cascadia Code"),
                  );
                }}
              >
                <Code /> {messages.fontFamilies.technical}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsFontSize(
                      currentScene,
                      textIds,
                      Math.max(...textElements.map((element) => element.fontSize)) + 4,
                    ),
                  );
                }}
              >
                <Plus /> {messages.menu.commands.increaseFontSize}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsFontSize(
                      currentScene,
                      textIds,
                      Math.min(...textElements.map((element) => element.fontSize)) - 4,
                    ),
                  );
                }}
              >
                <Minus /> {messages.menu.commands.decreaseFontSize}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={allBold}
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsFontWeight(
                      currentScene,
                      textIds,
                      allBold ? "400" : "700",
                    ),
                  );
                }}
              >
                <Bold /> {messages.selectionBar.bold}
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={allItalic}
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsFontStyle(
                      currentScene,
                      textIds,
                      allItalic ? "normal" : "italic",
                    ),
                  );
                }}
              >
                <Italic /> {messages.selectionBar.italic}
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsTextAlign(currentScene, textIds, "left"),
                  );
                }}
              >
                <TextAlignLeft /> {messages.selectionBar.textAlignDirection.left}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsTextAlign(currentScene, textIds, "center"),
                  );
                }}
              >
                <TextAlignCenter /> {messages.selectionBar.textAlignDirection.center}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!hasTextSelection}
                onClick={() => {
                  setScene((currentScene) =>
                    updateTextElementsTextAlign(currentScene, textIds, "right"),
                  );
                }}
              >
                <TextAlignRight /> {messages.selectionBar.textAlignDirection.right}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <ObjectsAlignBottom />
              {messages.menu.organize}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem
                disabled={selectedCount < 2}
                onClick={() => {
                  setScene((currentScene) =>
                    alignSelectedElements(currentScene, "left"),
                  );
                }}
              >
                <ObjectsAlignLeft />
                {messages.menu.organizeActions.alignLeft}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={selectedCount < 2}
                onClick={() => {
                  setScene((currentScene) =>
                    alignSelectedElements(currentScene, "center"),
                  );
                }}
              >
                <ObjectsAlignCenterHorizontal />
                {messages.menu.organizeActions.alignCenter}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={selectedCount < 2}
                onClick={() => {
                  setScene((currentScene) =>
                    alignSelectedElements(currentScene, "right"),
                  );
                }}
              >
                <ObjectsAlignRight />
                {messages.menu.organizeActions.alignRight}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={selectedCount < 2}
                onClick={() => {
                  setScene((currentScene) =>
                    alignSelectedElements(currentScene, "top"),
                  );
                }}
              >
                <ObjectsAlignTop />
                {messages.menu.organizeActions.alignTop}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={selectedCount < 2}
                onClick={() => {
                  setScene((currentScene) =>
                    alignSelectedElements(currentScene, "middle"),
                  );
                }}
              >
                <ObjectsAlignCenterVertical />
                {messages.menu.organizeActions.alignMiddle}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={selectedCount < 2}
                onClick={() => {
                  setScene((currentScene) =>
                    alignSelectedElements(currentScene, "bottom"),
                  );
                }}
              >
                <ObjectsAlignBottom />
                {messages.menu.organizeActions.alignBottom}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={selectedCount < 3}
                onClick={() => {
                  setScene((currentScene) =>
                    distributeSelectedElements(currentScene, "horizontal"),
                  );
                }}
              >
                <ObjectAlignJustifyHorizontal />
                {messages.menu.organizeActions.distributeHorizontal}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={selectedCount < 3}
                onClick={() => {
                  setScene((currentScene) =>
                    distributeSelectedElements(currentScene, "vertical"),
                  );
                }}
              >
                <ObjectAlignJustifyVertical />
                {messages.menu.organizeActions.distributeVertical}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          {extraMenuSections}
          {beforeLinks}
          <DropdownMenuSeparator />
          {/*
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <BucketPaint />
              {messages.menu.theme}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup
                value={`${scene.settings.colorScheme}-${scene.settings.theme === "dark" ? "dark" : "light"}`}
                onValueChange={(value) => {
                  const lastDashIndex = value.lastIndexOf("-");
                  if (lastDashIndex <= 0) {
                    return;
                  }

                  const colorScheme = value.slice(
                    0,
                    lastDashIndex,
                  ) as Scene["settings"]["colorScheme"];
                  const theme = value.slice(lastDashIndex + 1);
                  if (theme !== "light" && theme !== "dark") {
                    return;
                  }

                  setSceneWithoutHistory((currentScene) =>
                    updateSceneSettings(currentScene, {
                      colorScheme,
                      theme,
                    }),
                  );
                }}
              >
                <DropdownMenuRadioItem value="drawo-light">
                  Drawo Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="catppuccin-light">
                  Catppuccin Latte
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="nord-light">
                  Nord Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="solarized-light">
                  Solarized Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="gruvbox-light">
                  Gruvbox Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="tokyonight-light">
                  Tokyo Night Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="rosepine-light">
                  Rose Pine Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="everforest-light">
                  Everforest Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="kanagawa-light">
                  Kanagawa Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dracula-light">
                  Dracula Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="one-light">
                  One Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="ayu-light">
                  Ayu Light
                </DropdownMenuRadioItem>
                <DropdownMenuSeparator />
                <DropdownMenuRadioItem value="drawo-dark">
                  Drawo Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="catppuccin-dark">
                  Catppuccin Mocha
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="nord-dark">
                  Nord Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="solarized-dark">
                  Solarized Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="gruvbox-dark">
                  Gruvbox Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="tokyonight-dark">
                  Tokyo Night Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="rosepine-dark">
                  Rose Pine Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="everforest-dark">
                  Everforest Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="kanagawa-dark">
                  Kanagawa Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dracula-dark">
                  Dracula Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="one-dark">
                  One Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="ayu-dark">
                  Ayu Dark
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>*/}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Gear />
              {messages.menu.settings}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuCheckboxItem
                checked={scene.settings.smartGuides}
                onClick={() => {
                  setSceneWithoutHistory((currentScene) =>
                    updateSceneSettings(currentScene, {
                      smartGuides: !currentScene.settings.smartGuides,
                    }),
                  );
                }}
              >
                <Route /> {messages.menu.smartGuides}
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  handleLaserDialogOpen(true);
                }}
              >
                <Sparkles /> {messages.dialogs.laserCanvas.label}
              </DropdownMenuItem>
              {extraSettingsItems}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          {afterSettings}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isLaserPointerOpen} onOpenChange={handleLaserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{messages.dialogs.laserCanvas.title}</DialogTitle>
            <DialogDescription>
              {messages.dialogs.laserCanvas.description}
            </DialogDescription>
          </DialogHeader>
          <p className="label">{messages.dialogs.laserCanvas.color}</p>
          <div className="colorswatch-dialog">
            <ColorSwatchPicker
              colors={[
                "#FF1A28",
                "#FF7A00",
                "#FFD400",
                "#00E05A",
                "#008CFF",
                "#7c5cff",
                "#FF2BD6",
                "#00E5FF",
              ]}
              currentColor={laserSettings.color}
              uniColor={(color) => color}
              renderItem={({ color, swatch }) => (
                <div
                  key={color}
                  className="drawo-colorselect-item"
                  onPointerDown={() => {
                    setLaserSettings((prev) => ({ ...prev, color }));
                  }}
                >
                  {swatch}
                </div>
              )}
            />
          </div>
          <p className="label">{messages.dialogs.laserCanvas.lifetime}</p>
          <Slider
            value={[laserSettings.lifetime]}
            onValueChange={(val) => {
              setLaserSettings((prev) => ({ ...prev, lifetime: val[0] }));
            }}
            max={2000}
            min={100}
            step={10}
          />
          <p className="label">{messages.dialogs.laserCanvas.baseWidth}</p>
          <Slider
            value={[laserSettings.baseWidth]}
            onValueChange={(val) => {
              setLaserSettings((prev) => ({ ...prev, baseWidth: val[0] }));
            }}
            max={30}
            min={1}
            step={0.5}
          />
          <p className="label">{messages.dialogs.laserCanvas.minWidth}</p>
          <Slider
            value={[laserSettings.minWidth]}
            onValueChange={(val) => {
              setLaserSettings((prev) => ({ ...prev, minWidth: val[0] }));
            }}
            max={5}
            min={0.1}
            step={0.1}
          />
          <div className="drawo-checkbox-section">
            <Switch
              checked={laserSettings.shadow}
              onCheckedChange={(e) => {
                setLaserSettings((prev) => ({
                  ...prev,
                  shadow: e,
                }));
              }}
            />
            <span className="text-flex">
              {messages.dialogs.laserCanvas.enableShadows}{" "}
              <span className="drawo-beta">
                <span>BETA</span>
              </span>
            </span>
          </div>

          <DialogFooter>
            <div className="drawo-dialog-actions drawo-dialog-actions-separated">
              <div className="drawo-dialog-actions-section">
                <button
                  type="button"
                  className="drawo-btn-secondary"
                  onClick={handleLaserReset}
                >
                  {messages.dialogs.laserCanvas.reset}
                </button>
              </div>
              <div className="drawo-dialog-actions-section">
                <DialogClose asChild>
                  <button type="button" className="drawo-btn-secondary">
                    {messages.dialogs.laserCanvas.cancel}
                  </button>
                </DialogClose>
                <button
                  type="button"
                  className="drawo-btn-primary"
                  onClick={handleLaserSave}
                >
                  {messages.dialogs.laserCanvas.save}
                </button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{messages.dialogs.exportImage.title}</DialogTitle>
            <DialogDescription>
              {hasSelection
                ? messages.dialogs.exportImage.descriptionSelection
                : messages.dialogs.exportImage.descriptionAll}
            </DialogDescription>
          </DialogHeader>

          <div className="drawo-export-grid">
            <div className="drawo-export-field">
              <p className="label">{messages.dialogs.exportImage.format}</p>
              <Select
                value={exportFormat}
                onValueChange={(nextValue) => {
                  if (
                    nextValue === "png" ||
                    nextValue === "jpg" ||
                    nextValue === "svg" ||
                    nextValue === "pdf"
                  ) {
                    setExportFormat(nextValue);
                  }
                }}
              >
                <SelectTrigger className="drawo-select-trigger">
                  <SelectValue
                    placeholder={messages.dialogs.exportImage.format}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="png">PNG</SelectItem>
                  <SelectItem value="jpg">JPG</SelectItem>
                  <SelectItem value="svg">SVG</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="drawo-export-field">
              <p className="label">
                {messages.dialogs.exportImage.quality} ({exportQuality}x)
              </p>
              <Slider
                value={[exportQuality]}
                min={1}
                max={4}
                step={1}
                onValueChange={(value) => {
                  setExportQuality(value[0]);
                }}
              />
            </div>

            <div className="drawo-export-field">
              <p className="label">
                {messages.dialogs.exportImage.padding} ({exportPadding}px)
              </p>
              <Slider
                value={[exportPadding]}
                min={0}
                max={96}
                step={2}
                onValueChange={(value) => {
                  setExportPadding(value[0]);
                }}
              />
            </div>
          </div>

          <div className="drawo-checkbox-section">
            <Switch
              disabled={exportFormat === "jpg"}
              checked={
                exportFormat === "jpg" ? false : exportTransparentBackground
              }
              onCheckedChange={(value) => {
                setExportTransparentBackground(value);
              }}
            />
            <span className="text-flex">
              {messages.dialogs.exportImage.transparentBackground}
            </span>
          </div>

          {exportFormat === "jpg" && (
            <p className="label drawo-export-note">
              {messages.dialogs.exportImage.jpgNoTransparency}
            </p>
          )}

          <DialogFooter>
            <div className="drawo-dialog-actions">
              <DialogClose asChild>
                <button type="button" className="drawo-btn-secondary">
                  {messages.dialogs.exportImage.cancel}
                </button>
              </DialogClose>
              <button
                type="button"
                className="drawo-btn-primary"
                onClick={() => {
                  void handleExportImage();
                }}
                disabled={isExportingImage}
              >
                {isExportingImage
                  ? messages.dialogs.exportImage.exporting
                  : messages.dialogs.exportImage.export}
              </button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ThemeDialog
        isOpen={isThemeDialogOpen}
        onOpenChange={setIsThemeDialogOpen}
        currentTheme={`${scene.settings.colorScheme}-${scene.settings.theme === "dark" ? "dark" : "light"}`}
        messages={messages}
        setTheme={(theme) => {
          const separatorIndex = theme.lastIndexOf("-");
          if (separatorIndex === -1) {
            return;
          }

          const colorScheme = theme.slice(
            0,
            separatorIndex,
          ) as Scene["settings"]["colorScheme"];
          const mode = theme.slice(separatorIndex + 1);
          if (mode !== "light" && mode !== "dark") {
            return;
          }

          setSceneWithoutHistory((currentScene) =>
            updateSceneSettings(currentScene, {
              colorScheme,
              theme: mode,
            }),
          );
        }}
      />
      <Dialog open={isClearDialogOpen} onOpenChange={setIsClearDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{messages.dialogs.clearCanvas.title}</DialogTitle>
            <DialogDescription>
              {messages.dialogs.clearCanvas.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <div className="drawo-dialog-actions">
              <DialogClose asChild>
                <button type="button" className="drawo-btn-secondary">
                  {messages.dialogs.clearCanvas.cancel}
                </button>
              </DialogClose>
              <button
                type="button"
                className="drawo-btn-danger"
                onClick={handleClearCanvas}
              >
                {messages.dialogs.clearCanvas.confirm}
              </button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={isOpenProjectConfirmOpen}
        onOpenChange={setIsOpenProjectConfirmOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{messages.dialogs.openProject.title}</DialogTitle>
            <DialogDescription>
              {messages.dialogs.openProject.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <div className="drawo-dialog-actions">
              <DialogClose asChild>
                <button
                  type="button"
                  className="drawo-btn-secondary"
                  onClick={() => {
                    setPendingProjectFile(null);
                  }}
                >
                  {messages.dialogs.openProject.cancel}
                </button>
              </DialogClose>
              <button
                type="button"
                className="drawo-btn-danger"
                onClick={handleConfirmOpenProject}
              >
                {messages.dialogs.openProject.confirm}
              </button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isRenameDialogOpen} onOpenChange={handleRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{messages.dialogs.renameProject.title}</DialogTitle>
            <DialogDescription>
              {messages.dialogs.renameProject.description}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <p className="label">{messages.dialogs.renameProject.label}</p>
            <Input
              autoFocus
              value={renameDraft}
              placeholder={messages.dialogs.renameProject.placeholder}
              onChange={(event) => setRenameDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void handleRenameConfirm();
                }
              }}
            />
          </div>
          <DialogFooter>
            <div className="drawo-dialog-actions">
              <DialogClose asChild>
                <button type="button" className="drawo-btn-secondary">
                  {messages.dialogs.renameProject.cancel}
                </button>
              </DialogClose>
              <button
                type="button"
                className="drawo-btn-primary"
                disabled={renameDraft.trim().length === 0}
                onClick={() => void handleRenameConfirm()}
              >
                {messages.dialogs.renameProject.confirm}
              </button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
