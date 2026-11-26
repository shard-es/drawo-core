import { drawRoundedRect } from "./drawing";

export interface ImageFrameBox {
  x: number;
  y: number;
  width: number;
  height: number;
  frame: boolean;
}

const luminance = (color: string): number => {
  const hex = /^#([\da-f]{6})$/i.exec(color.trim());
  if (hex) {
    const value = Number.parseInt(hex[1], 16);
    const red = (value >> 16) & 255;
    const green = (value >> 8) & 255;
    const blue = value & 255;
    return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  }

  const rgb =
    /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(color);
  if (!rgb) {
    return 0.9;
  }

  return (
    (0.2126 * Number(rgb[1]) +
      0.7152 * Number(rgb[2]) +
      0.0722 * Number(rgb[3])) /
    255
  );
};

export const imageFrameLayout = (width: number, height: number) => {
  const minSide = Math.min(Math.abs(width), Math.abs(height));
  const padding = Math.min(22, Math.max(10, minSide * 0.065));
  return {
    padding: Math.min(padding, minSide * 0.2),
    radius: Math.min(28, Math.max(14, minSide * 0.1)),
  };
};

const imageIsReady = (
  image: CanvasImageSource | null,
): image is CanvasImageSource => {
  if (!image) {
    return false;
  }

  if (image instanceof HTMLImageElement) {
    return image.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
  }

  return true;
};

export const paintImageElement = (
  ctx: CanvasRenderingContext2D,
  box: ImageFrameBox,
  image: CanvasImageSource | null,
  canvasColor: string,
  zoom: number,
) => {
  const ready = imageIsReady(image);
  const safeZoom = Math.max(zoom, 0.01);

  if (!box.frame) {
    if (ready) {
      ctx.drawImage(image, box.x, box.y, box.width, box.height);
      return;
    }

    ctx.fillStyle = "#e6e7e8";
    ctx.fillRect(box.x, box.y, box.width, box.height);
    return;
  }

  const { padding, radius } = imageFrameLayout(box.width, box.height);
  const darkCanvas = luminance(canvasColor) < 0.4;

  ctx.save();
  ctx.shadowColor = darkCanvas
    ? "rgba(0, 0, 0, 0.55)"
    : "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = (darkCanvas ? 24 : 20) / safeZoom;
  ctx.shadowOffsetY = 8 / safeZoom;
  ctx.fillStyle = canvasColor;
  drawRoundedRect(ctx, box.x, box.y, box.width, box.height, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, box.x, box.y, box.width, box.height, radius);
  ctx.clip();

  if (ready) {
    ctx.drawImage(
      image,
      box.x + padding,
      box.y + padding,
      Math.max(1, box.width - padding * 2),
      Math.max(1, box.height - padding * 2),
    );
  }
  ctx.restore();

  ctx.strokeStyle = darkCanvas
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(15, 23, 42, 0.1)";
  ctx.lineWidth = 1 / safeZoom;
  drawRoundedRect(ctx, box.x, box.y, box.width, box.height, radius);
  ctx.stroke();
};
