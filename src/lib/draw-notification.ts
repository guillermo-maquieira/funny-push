import type { BrandLogo } from "./brands";
import {
  clockTime,
  longDate,
  shortDateTime,
  shortTime,
  wrapText,
  type Language,
} from "./notification-format";

export type Phone = "iphone" | "android";
export type Layout = "lock" | "banner";
export type Theme = "light" | "dark";
export type LogoSource =
  { kind: "brand"; brand: BrandLogo } | { kind: "image"; image: HTMLImageElement };

export interface NotificationSpec {
  logo: LogoSource;
  name: string;
  title: string;
  message: string;
  date: string;
  time: string;
  phone: Phone;
  layout: Layout;
  theme: Theme;
  language: Language;
  wallpaper: WallpaperId;
  jokeTag: boolean;
}

export const WALLPAPERS = {
  dusk: {
    label: "Dusk",
    sky: ["#2b2350", "#c4577a", "#f7a072"],
    hills: ["#8c3a68", "#5a2a5c", "#2c1a42"],
  },
  lagoon: {
    label: "Lagoon",
    sky: ["#0b3b52", "#2a8c93", "#b5dfc4"],
    hills: ["#1f7076", "#12505d", "#0a3040"],
  },
  desert: {
    label: "Desert",
    sky: ["#3f6f9c", "#a9c4cf", "#f3d9ae"],
    hills: ["#d08f55", "#a9623b", "#6d3a2b"],
  },
  night: {
    label: "Night",
    sky: ["#07090f", "#121c33", "#2c426b"],
    hills: ["#1b2b4a", "#101a30", "#080d1a"],
  },
} as const;
export type WallpaperId = keyof typeof WALLPAPERS;

const WIDTH = 390;
const LOCK_HEIGHT = 844;
const FONTS: Record<Phone, string> = {
  iphone: '-apple-system, "SF Pro Text", Inter, "Noto Color Emoji", sans-serif',
  android: 'Roboto, "Noto Color Emoji", sans-serif',
};

type Ctx = CanvasRenderingContext2D;

function setFont(ctx: Ctx, phone: Phone, weight: number, size: number) {
  ctx.font = `${weight} ${size}px ${FONTS[phone]}`;
}

function fillRound(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function drawWallpaper(ctx: Ctx, id: WallpaperId, width: number, height: number) {
  const { sky, hills } = WALLPAPERS[id];
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, sky[0]);
  gradient.addColorStop(0.5, sky[1]);
  gradient.addColorStop(0.8, sky[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  hills.forEach((color, index) => {
    const base = height * (0.6 + index * 0.13);
    const swell = height * 0.055;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 3) {
      const wave = Math.sin(x / (95 - index * 14) + index * 2.1) + 0.4 * Math.sin(x / 41 + index);
      ctx.lineTo(x, base - wave * swell);
    }
    ctx.lineTo(width, height);
    ctx.fill();
  });
}

function drawLogo(ctx: Ctx, logo: LogoSource, x: number, y: number, size: number, radius: number) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, radius);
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

interface TextRow {
  text: string;
  weight: number;
  size: number;
  lineHeight: number;
  color: string;
}

/** Measures the card first, so the lock screen can anchor it to the bottom. */
function prepareCard(ctx: Ctx, spec: NotificationSpec, timeLabel: string) {
  const iphone = spec.phone === "iphone";
  const dark = spec.theme === "dark";
  const ink = dark ? "#ffffff" : "#101014";
  const soft = dark ? "rgba(255,255,255,0.62)" : "rgba(16,16,20,0.58)";
  const margin = iphone ? 10 : 12;
  const cardWidth = WIDTH - margin * 2;
  const textX = iphone ? margin + 64 : margin + 56;
  const textWidth = margin + cardWidth - 16 - textX;

  const rows: TextRow[] = [];
  const add = (value: string, lines: number, row: Omit<TextRow, "text">) => {
    if (!value.trim()) return;
    setFont(ctx, spec.phone, row.weight, row.size);
    for (const text of wrapText(value, textWidth, lines, (v) => ctx.measureText(v).width)) {
      rows.push({ ...row, text });
    }
  };
  add(spec.title, 2, { weight: iphone ? 600 : 500, size: 15, lineHeight: 20, color: ink });
  add(spec.message, 5, {
    weight: 400,
    size: iphone ? 15 : 14,
    lineHeight: 20,
    color: iphone ? ink : soft,
  });

  const headerHeight = iphone ? 20 : 22;
  const rowsHeight = rows.reduce((sum, row) => sum + row.lineHeight, 0);
  const height = Math.max(iphone ? 66 : 64, 13 + headerHeight + rowsHeight + 14);

  const draw = (top: number) => {
    ctx.fillStyle = dark
      ? iphone
        ? "rgba(38,38,44,0.82)"
        : "#26272c"
      : iphone
        ? "rgba(246,246,250,0.86)"
        : "#f4f3f8";
    fillRound(ctx, margin, top, cardWidth, height, iphone ? 24 : 28);

    const logoSize = iphone ? 40 : 30;
    const logoY = iphone ? top + (height - logoSize) / 2 : top + 16;
    drawLogo(ctx, spec.logo, margin + 13, logoY, logoSize, iphone ? 9.5 : logoSize / 2);

    ctx.textBaseline = "middle";
    const headerY = top + 13 + 10;
    setFont(ctx, spec.phone, 400, 13);
    const timeWidth = ctx.measureText(timeLabel).width;
    const nameWeight = iphone ? 600 : 400;
    const nameSize = iphone ? 15 : 13;
    setFont(ctx, spec.phone, nameWeight, nameSize);
    const [name = ""] = wrapText(
      spec.name,
      textWidth - timeWidth - 22,
      1,
      (v) => ctx.measureText(v).width,
    );
    ctx.textAlign = "left";
    ctx.fillStyle = iphone ? ink : soft;
    ctx.fillText(name, textX, headerY);
    const nameWidth = ctx.measureText(name).width;

    setFont(ctx, spec.phone, 400, 13);
    ctx.fillStyle = soft;
    if (iphone) {
      ctx.textAlign = "right";
      ctx.fillText(timeLabel, textX + textWidth, headerY);
      ctx.textAlign = "left";
    } else {
      ctx.fillText(name ? `  •  ${timeLabel}` : timeLabel, textX + nameWidth, headerY);
    }

    let y = top + 13 + headerHeight;
    for (const row of rows) {
      setFont(ctx, spec.phone, row.weight, row.size);
      ctx.fillStyle = row.color;
      ctx.fillText(row.text, textX, y + row.lineHeight / 2);
      y += row.lineHeight;
    }
  };
  return { height, draw };
}

function drawStatusIcons(ctx: Ctx, y: number) {
  ctx.fillStyle = "#ffffff";
  [5, 7.5, 10, 12.5].forEach((h, i) => fillRound(ctx, 292 + i * 5, y + 6 - h, 3.2, h, 1));
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (const radius of [4.5, 8.5]) {
    ctx.beginPath();
    ctx.arc(326, y + 5, radius, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(326, y + 4.4, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.roundRect(340, y - 6, 24, 12, 3.8);
  ctx.stroke();
  fillRound(ctx, 365.5, y - 2, 1.6, 4, 0.8);
  ctx.globalAlpha = 1;
  fillRound(ctx, 342, y - 4, 15, 8, 2.2);
}

function drawPadlock(ctx: Ctx, x: number, y: number) {
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.2;
  fillRound(ctx, x - 7, y, 14, 11, 2.5);
  ctx.beginPath();
  ctx.moveTo(x - 4.2, y);
  ctx.lineTo(x - 4.2, y - 4);
  ctx.arc(x, y - 4, 4.2, Math.PI, 0);
  ctx.lineTo(x + 4.2, y);
  ctx.stroke();
}

function drawCornerButtons(ctx: Ctx, y: number) {
  for (const x of [66, WIDTH - 66]) {
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  // Torch
  fillRound(ctx, 60.5, y - 11, 11, 3.5, 1);
  ctx.beginPath();
  ctx.moveTo(60.5, y - 6);
  ctx.lineTo(71.5, y - 6);
  ctx.lineTo(69.5, y - 1);
  ctx.lineTo(69.5, y + 11);
  ctx.lineTo(62.5, y + 11);
  ctx.lineTo(62.5, y - 1);
  ctx.fill();
  // Camera
  const camera = WIDTH - 66;
  fillRound(ctx, camera - 5, y - 9, 10, 5, 2);
  fillRound(ctx, camera - 11, y - 6, 22, 15, 3.5);
  ctx.strokeStyle = "#3a3a3f";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(camera, y + 1.5, 4.3, 0, Math.PI * 2);
  ctx.stroke();
}

function drawJokeTag(ctx: Ctx, spec: NotificationSpec, centerY: number) {
  const label = spec.language === "es" ? "Es broma 😜" : "Just kidding 😜";
  setFont(ctx, spec.phone, 600, 12);
  const width = ctx.measureText(label).width + 22;
  ctx.fillStyle = "#ffd83d";
  fillRound(ctx, (WIDTH - width) / 2, centerY - 12, width, 24, 12);
  ctx.fillStyle = "#2b1015";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, WIDTH / 2, centerY + 0.5);
  ctx.textAlign = "left";
}

function drawLockScreen(ctx: Ctx, spec: NotificationSpec) {
  const clock = clockTime(spec.date, spec.time, spec.language);
  const day = longDate(spec.date, spec.time, spec.language);
  drawWallpaper(ctx, spec.wallpaper, WIDTH, LOCK_HEIGHT);
  drawStatusIcons(ctx, 30);
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  const card = prepareCard(ctx, spec, shortTime(spec.date, spec.time, spec.language));

  if (spec.phone === "iphone") {
    ctx.fillStyle = "#000000";
    fillRound(ctx, WIDTH / 2 - 60, 13, 120, 34, 17);
    drawPadlock(ctx, WIDTH / 2, 76);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    setFont(ctx, "iphone", 500, 21);
    ctx.fillText(day, WIDTH / 2, 116);
    setFont(ctx, "iphone", 600, 94);
    ctx.fillText(clock, WIDTH / 2, 178);
    ctx.textAlign = "left";
    const cardTop = LOCK_HEIGHT - 124 - card.height;
    card.draw(cardTop);
    if (spec.jokeTag) drawJokeTag(ctx, spec, cardTop - 22);
    drawCornerButtons(ctx, LOCK_HEIGHT - 68);
  } else {
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(WIDTH / 2, 28, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    setFont(ctx, "android", 400, 88);
    ctx.fillText(clock, 24, 134);
    setFont(ctx, "android", 500, 18);
    ctx.fillText(day, 28, 200);
    card.draw(236);
    if (spec.jokeTag) drawJokeTag(ctx, spec, 236 + card.height + 22);
    drawPadlock(ctx, WIDTH / 2, LOCK_HEIGHT - 70);
  }
  ctx.fillStyle = "#ffffff";
  fillRound(ctx, WIDTH / 2 - 67, LOCK_HEIGHT - 13, 134, 5, 2.5);
}

const FONT_LOADS = [
  "400 15px Inter",
  "500 15px Inter",
  "600 15px Inter",
  "400 15px Roboto",
  "500 15px Roboto",
];

export async function renderNotification(spec: NotificationSpec, scale = 3): Promise<Blob> {
  // A blocked web font must not stop the image: the canvas then uses the system font.
  await Promise.allSettled(FONT_LOADS.map((font) => document.fonts.load(font)));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't draw images");

  if (spec.layout === "lock") {
    canvas.width = WIDTH * scale;
    canvas.height = LOCK_HEIGHT * scale;
    ctx.scale(scale, scale);
    drawLockScreen(ctx, spec);
  } else {
    const card = prepareCard(ctx, spec, shortDateTime(spec.date, spec.time, spec.language));
    const height = card.height + 24 + (spec.jokeTag ? 32 : 0);
    canvas.width = WIDTH * scale;
    canvas.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    drawWallpaper(ctx, spec.wallpaper, WIDTH, height);
    card.draw(12);
    if (spec.jokeTag) drawJokeTag(ctx, spec, card.height + 32);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The image could not be created"))),
      "image/png",
    );
  });
}
