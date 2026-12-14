import { EXHIBITS } from '../data/exhibits';
import { VisitorProgress, VisitorReportSummary } from '../types/museum';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[i] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
  }
  return currentY + lineHeight;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadReportCardPng(
  progress: VisitorProgress,
  report: VisitorReportSummary
): Promise<boolean> {
  if (typeof document === 'undefined') return false;

  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    try {
      await document.fonts.ready;
    } catch {
      // Fall back to default font metrics if web fonts fail to load
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  ctx.fillStyle = '#0D0D10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createRadialGradient(280, 180, 40, 340, 260, 620);
  grad.addColorStop(0, 'rgba(125, 0, 255, 0.24)');
  grad.addColorStop(0.55, 'rgba(216, 200, 255, 0.08)');
  grad.addColorStop(1, 'rgba(13, 13, 16, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(216, 200, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

  ctx.strokeStyle = 'rgba(125, 0, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(44, 44, canvas.width - 88, canvas.height - 88);

  const avatarX = 78;
  const avatarY = 84;
  const avatarSize = 340;

  ctx.fillStyle = '#141419';
  ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);

  const portrait = await loadImage(report.character.imagePath);
  if (portrait) {
    ctx.drawImage(portrait, avatarX, avatarY, avatarSize, avatarSize);
  }
  ctx.strokeStyle = 'rgba(216, 200, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(avatarX, avatarY, avatarSize, avatarSize);

  ctx.fillStyle = '#D8C8FF';
  ctx.font = '600 12px "IBM Plex Mono", monospace';
  ctx.fillText('COLLECTIBLE VISITOR EDITION', avatarX, avatarY + avatarSize + 30);

  ctx.fillStyle = '#B8B3C4';
  ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
  wrapCanvasText(
    ctx,
    report.character.subtitle,
    avatarX,
    avatarY + avatarSize + 54,
    avatarSize,
    18
  );

  const rx = 460;
  const rw = 664;

  ctx.fillStyle = '#D8C8FF';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THE MUSEUM OF CRYPTO MISTAKES', rx, 102);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#D8B3FF';
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText(report.character.archiveRank.toUpperCase(), 1124, 102);
  ctx.textAlign = 'left';

  const visitorDisplay = progress.visitorName.trim() || 'Museum Visitor';
  ctx.fillStyle = '#B8B3C4';
  ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Awarded to ${visitorDisplay}`, rx, 144, rw);

  ctx.fillStyle = '#F5F3F8';
  ctx.font = '600 46px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(report.character.title, rx, 198, rw);

  ctx.fillStyle = '#D8C8FF';
  ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
  wrapCanvasText(ctx, report.character.description, rx, 240, rw, 24);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(rx, 316);
  ctx.lineTo(1124, 316);
  ctx.stroke();

  const summaryItems = [
    {
      label: 'WINGS VISITED',
      value: `${report.completedCount} of 5`,
    },
    {
      label: 'CLOSING WALKTHROUGH',
      value: report.betterWayCompleted ? 'Completed' : 'Open',
    },
    {
      label: 'ARCHIVE STATUS',
      value: report.exhibitionCompleted ? 'Complete' : 'In Progress',
    },
  ];

  summaryItems.forEach((m, idx) => {
    const mx = rx + idx * 224;
    ctx.fillStyle = '#B8B3C4';
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(m.label, mx, 354);

    ctx.fillStyle = '#F5F3F8';
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText(m.value, mx, 388, 210);
  });

  ctx.fillStyle = '#D8C8FF';
  ctx.font = '500 12px "IBM Plex Mono", monospace';
  ctx.fillText('EXHIBITION STAMPS', rx, 444);

  EXHIBITS.forEach((exhibit, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const sx = rx + col * 222;
    const sy = 460 + row * 70;
    const attempt = progress.attempts[exhibit.id];
    const done = Boolean(attempt?.completed);

    ctx.fillStyle = done ? '#1B1B24' : '#111116';
    ctx.fillRect(sx, sy, 210, 58);
    ctx.strokeStyle = done ? 'rgba(125, 0, 255, 0.75)' : 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, sy, 210, 58);

    ctx.fillStyle = done ? '#D8C8FF' : '#9B96A8';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillText(
      `${exhibit.number.toUpperCase()} · ${done ? 'Visited' : 'Open'}`,
      sx + 10,
      sy + 22
    );

    ctx.fillStyle = done ? '#F5F3F8' : '#B8B3C4';
    ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(exhibit.title, sx + 10, sy + 42, 190);
  });

  const bwX = rx + 2 * 222;
  const bwY = 460 + 70;
  const bwDone = report.betterWayCompleted;
  ctx.fillStyle = bwDone ? '#1B1B24' : '#111116';
  ctx.fillRect(bwX, bwY, 210, 58);
  ctx.strokeStyle = bwDone ? 'rgba(73, 168, 126, 0.75)' : 'rgba(255, 255, 255, 0.14)';
  ctx.strokeRect(bwX, bwY, 210, 58);
  ctx.fillStyle = bwDone ? '#49A87E' : '#9B96A8';
  ctx.font = '500 11px "IBM Plex Mono", monospace';
  ctx.fillText(`FINALE · ${bwDone ? 'Complete' : 'Open'}`, bwX + 10, bwY + 22);
  ctx.fillStyle = bwDone ? '#F5F3F8' : '#B8B3C4';
  ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A Better Way Forward', bwX + 10, bwY + 42, 190);

  ctx.fillStyle = '#B8B3C4';
  ctx.font = 'italic 14px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    '“Discover the mistake. Understand the lesson. Experience a better way.”',
    rx,
    618
  );

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `museum-card-${report.character.id}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
