import type { BrandLogo } from "./brands";
import { shortDateTime, wrapText, type Language } from "./notification-format";

export type LogoSource =
  { kind: "brand"; brand: BrandLogo } | { kind: "image"; image: HTMLImageElement };

export interface NotificationSpec {
  logo: LogoSource;
  name: string;
  title: string;
  message: string;
  date: string;
  time: string;
  language: Language;
}

const WIDTH = 370;
const TEXT_X = 64;
const TEXT_WIDTH = WIDTH - TEXT_X - 16;
const LINE = 20;
const PADDING = 13;
const LOGO_SIZE = 40;
const INK = "#101014";
const FONT = '-apple-system, "SF Pro Text", Inter, "Noto Color Emoji", sans-serif';

type Ctx = CanvasRenderingContext2D;

function setFont(ctx: Ctx, weight: number, size: number) {
  ctx.font = `${weight} ${size}px ${FONT}`;
}

function drawLogo(ctx: Ctx, logo: LogoSource, x: number, y: number) {
  const size = LOGO_SIZE;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 9.5);
  ctx.clip();
  if (logo.kind === "image") {
    const { naturalWidth: w, naturalHeight: h } = logo.image;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, size, size);
    // SVG files without a size report 0, so draw those as a square.
    const ratio = w > 0 && h > 0 ? w / h : 1;
    const drawWidth = ratio >= 1 ? size : size * ratio;
    const drawHeight = ratio >= 1 ? size / ratio : size;
    ctx.drawImage(
      logo.image,
      x + (size - drawWidth) / 2,
      y + (size - drawHeight) / 2,
      drawWidth,
      drawHeight,
    );
  } else {
    const { background, scale, viewBox, paths } = logo.brand;
    ctx.fillStyle = background;
    ctx.fillRect(x, y, size, size);
    const inset = (size * (1 - scale)) / 2;
    ctx.translate(x + inset, y + inset);
    ctx.scale((size * scale) / viewBox, (size * scale) / viewBox);
    for (const path of paths) {
      ctx.fillStyle = path.fill;
      ctx.fill(new Path2D(path.d));
    }
  }
  ctx.restore();
}

export async function renderNotification(spec: NotificationSpec, scale = 3): Promise<Blob> {
  // A blocked web font must not stop the image: the canvas then uses the system font.
  await Promise.allSettled(
    ["400 15px Inter", "600 15px Inter"].map((font) => document.fonts.load(font)),
  );
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't draw images");
  const measure = (value: string) => ctx.measureText(value).width;

  const rows: { text: string; weight: number }[] = [];
  const addRows = (value: string, weight: number, maxLines: number) => {
    if (!value.trim()) return;
    setFont(ctx, weight, 15);
    for (const text of wrapText(value, TEXT_WIDTH, maxLines, measure)) rows.push({ text, weight });
  };
  addRows(spec.title, 600, 2);
  addRows(spec.message, 400, 5);
  const height = Math.max(66, PADDING * 2 + LINE * (rows.length + 1));

  // Resizing clears the canvas and its font, so this follows the measuring.
  canvas.width = WIDTH * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  // White corners, because some chats turn transparent ones black.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.fillStyle = "#f0f0f2";
  ctx.beginPath();
  ctx.roundRect(0, 0, WIDTH, height, 24);
  ctx.fill();
  drawLogo(ctx, spec.logo, PADDING, (height - LOGO_SIZE) / 2);

  ctx.textBaseline = "middle";
  const headerY = PADDING + LINE / 2;
  const timeLabel = shortDateTime(spec.date, spec.time, spec.language);
  setFont(ctx, 400, 13);
  const timeWidth = measure(timeLabel);
  ctx.fillStyle = "#6b6b70";
  ctx.textAlign = "right";
  ctx.fillText(timeLabel, TEXT_X + TEXT_WIDTH, headerY);

  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  setFont(ctx, 600, 15);
  const [name = ""] = wrapText(spec.name, TEXT_WIDTH - timeWidth - 12, 1, measure);
  ctx.fillText(name, TEXT_X, headerY);
  rows.forEach((row, index) => {
    setFont(ctx, row.weight, 15);
    ctx.fillText(row.text, TEXT_X, headerY + LINE * (index + 1));
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The image could not be created"))),
      "image/png",
    );
  });
}
