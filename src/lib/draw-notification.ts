import type { BrandLogo } from "./brands";
import { shortDateTime, wrapText, type Language } from "./notification-format";

export interface NotificationSpec {
  logo: BrandLogo;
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
/** The card itself: the light grey the user went back to. */
export const CARD_FILL = "#f0f0f2";
const FONT = '-apple-system, "SF Pro Text", Inter, "Noto Color Emoji", sans-serif';

type Ctx = CanvasRenderingContext2D;

function setFont(ctx: Ctx, weight: number, size: number) {
  ctx.font = `${weight} ${size}px ${FONT}`;
}

function drawLogo(ctx: Ctx, brand: BrandLogo, x: number, y: number) {
  const size = LOGO_SIZE;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 9.5);
  ctx.clip();
  const { background, scale, viewBox, paths } = brand;
  ctx.fillStyle = background;
  ctx.fillRect(x, y, size, size);
  const inset = (size * (1 - scale)) / 2;
  ctx.translate(x + inset, y + inset);
  ctx.scale((size * scale) / viewBox, (size * scale) / viewBox);
  for (const path of paths) {
    ctx.fillStyle = path.fill;
    ctx.fill(new Path2D(path.d));
  }
  ctx.restore();
}

export const TITLE_LINES = 1;
export const MESSAGE_LINES = 2;

/** Every notification is drawn on a card of this size, so they all match. */
export const CARD_HEIGHT = PADDING * 2 + LINE * (1 + TITLE_LINES + MESSAGE_LINES);

/** Wraps the headline and the message into the lines the card can hold. */
export function buildRows(
  title: string,
  message: string,
  measure: (value: string, weight: number) => number,
) {
  const rows: { text: string; weight: number }[] = [];
  const add = (value: string, weight: number, maxLines: number) => {
    if (!value.trim()) return;
    for (const text of wrapText(value, TEXT_WIDTH, maxLines, (value) => measure(value, weight))) {
      rows.push({ text, weight });
    }
  };
  add(title, 600, TITLE_LINES);
  add(message, 400, MESSAGE_LINES);
  return rows;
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

  const rows = buildRows(spec.title, spec.message, (value, weight) => {
    setFont(ctx, weight, 15);
    return ctx.measureText(value).width;
  });
  const height = CARD_HEIGHT;

  // Resizing clears the canvas and its font, so this follows the measuring.
  canvas.width = WIDTH * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  // Clip every layer, not just the fill: nothing may escape the rounded outline.
  // The untouched canvas outside this path stays fully transparent in the PNG.
  ctx.beginPath();
  ctx.roundRect(0, 0, WIDTH, height, 24);
  ctx.clip();
  ctx.fillStyle = CARD_FILL;
  ctx.fillRect(0, 0, WIDTH, height);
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

  // Chrome refuses WebP on the clipboard, so the copied picture stays a PNG.
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The image could not be created"))),
      "image/png",
    );
  });
}
