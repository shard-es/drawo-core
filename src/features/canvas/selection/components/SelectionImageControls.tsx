import type { PointerEvent } from "react";
import { Square } from "@gravity-ui/icons";
import type { Scene } from "@core/scene";
import type { LocaleMessages } from "@shared/i18n";
import { Tooltip, TooltipContent, TooltipTrigger } from "@shared/ui/tooltip";
import {
  getSelectedImageElements,
  getSharedValue,
} from "@features/canvas/selection/selectionState";

interface SelectionImageControlsProps {
  scene: Scene;
  selectedIds: string[];
  localeMessages: LocaleMessages;
  onImageFrameChange: (ids: string[], frame: boolean) => void;
}

const stopToolbarPointer = (event: PointerEvent) => {
  event.preventDefault();
  event.stopPropagation();
};

export const SelectionImageControls = ({
  scene,
  selectedIds,
  localeMessages,
  onImageFrameChange,
}: SelectionImageControlsProps) => {
  const images = getSelectedImageElements(scene.elements, selectedIds);
  const frameValue = getSharedValue(images, (image) => image.frame);
  const ids = images.map((image) => image.id);

  return (
    <div style={{ display: "flex" }}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={
              "toggle-selectionbar-button" +
              (frameValue === true ? " active" : "")
            }
            onPointerDown={stopToolbarPointer}
            onClick={() => onImageFrameChange(ids, true)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <rect x="2.25" y="2.25" width="13.5" height="13.5" rx="4" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{localeMessages.selectionBar.imageFrame}</p>
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={
              "toggle-selectionbar-button" +
              (frameValue === false ? " active" : "")
            }
            onPointerDown={stopToolbarPointer}
            onClick={() => onImageFrameChange(ids, false)}
          >
            <Square />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{localeMessages.selectionBar.imageSquare}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
};
