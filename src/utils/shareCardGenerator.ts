import type { ShareCardStyle } from '../types/iz';

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;

export interface ShareCardInput {
  style: ShareCardStyle;
  imageUrl: string;
  title: string;
  collectionTitle: string;
  formattedDate: string;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dw / dh;

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function fitTextSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}…`;
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Paylaşım kartı için fotoğraf yüklenemedi.'));
    img.src = url;
  });
}

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';

/**
 * Renders an editorial 1080x1350 PNG share card completely on-device.
 * Intentionally excludes private story and location fields by default.
 */
export async function generateShareCardPng(input: ShareCardInput): Promise<Blob> {
  const img = await loadImage(input.imageUrl);

  const canvas = document.createElement('canvas');
  canvas.width = SHARE_CARD_WIDTH;
  canvas.height = SHARE_CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Görsel oluşturucu başlatılamadı.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (input.style === 'classic') {
    // Warm archival porcelain paper background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, SHARE_CARD_HEIGHT);
    bgGrad.addColorStop(0, '#F7F4F1');
    bgGrad.addColorStop(0.55, '#FAF8F6');
    bgGrad.addColorStop(1, '#F4F0EC');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

    // Subtle soft shadow behind framed photo
    const px = 56;
    const py = 56;
    const pw = SHARE_CARD_WIDTH - 112; // 968
    const ph = 956;
    const radius = 44;

    ctx.save();
    ctx.shadowColor = 'rgba(28, 24, 22, 0.14)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    drawRoundedRectPath(ctx, px, py, pw, ph, radius);
    ctx.fillStyle = '#ECE8E4';
    ctx.fill();
    ctx.restore();

    // Clipped photo
    ctx.save();
    drawRoundedRectPath(ctx, px, py, pw, ph, radius);
    ctx.clip();
    drawImageCover(ctx, img, px, py, pw, ph);
    ctx.restore();

    // Editorial Footer Metadata
    const leftX = 72;
    const maxTextWidth = 770;

    // Collection name
    ctx.fillStyle = '#75706E';
    ctx.font = `500 28px ${FONT_STACK}`;
    ctx.fillText(fitTextSingleLine(ctx, input.collectionTitle, maxTextWidth), leftX, 1104);

    // İz title
    ctx.fillStyle = '#18181A';
    ctx.font = `700 54px ${FONT_STACK}`;
    ctx.fillText(fitTextSingleLine(ctx, input.title, maxTextWidth), leftX, 1176);

    // Date
    ctx.fillStyle = '#686463';
    ctx.font = `400 30px ${FONT_STACK}`;
    ctx.fillText(input.formattedDate, leftX, 1236);

    // Subtle İz brand signature bottom-right
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = '#18181A';
    ctx.font = `700 44px ${FONT_STACK}`;
    ctx.fillText('İz', SHARE_CARD_WIDTH - 72, 1236);
    ctx.restore();
  } else {
    // Full-Photo Editorial Style
    drawImageCover(ctx, img, 0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

    // Soft natural bottom readability scrim
    const scrim = ctx.createLinearGradient(0, SHARE_CARD_HEIGHT * 0.54, 0, SHARE_CARD_HEIGHT);
    scrim.addColorStop(0, 'rgba(12, 12, 16, 0)');
    scrim.addColorStop(0.48, 'rgba(12, 12, 16, 0.28)');
    scrim.addColorStop(1, 'rgba(10, 10, 14, 0.74)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, SHARE_CARD_HEIGHT * 0.54, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT * 0.46);

    const leftX = 72;
    const maxTextWidth = 770;

    // Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 60px ${FONT_STACK}`;
    ctx.fillText(fitTextSingleLine(ctx, input.title, maxTextWidth), leftX, 1196);

    // Date
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = `400 32px ${FONT_STACK}`;
    ctx.fillText(input.formattedDate, leftX, 1256);

    // Subtle İz signature
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.font = `700 46px ${FONT_STACK}`;
    ctx.fillText('İz', SHARE_CARD_WIDTH - 72, 1256);
    ctx.restore();
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) {
    throw new Error('PNG paylaşım kartı oluşturulamadı.');
  }
  return blob;
}
