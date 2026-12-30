import { FILTERS } from '../data/filters';
import { FRAMES } from '../data/frames';
import { LAYOUTS } from '../data/layouts';
import { getCachedPersonMask } from './segmenter';
import { drawSlotBackground } from './slotBackground';

// Simple rounded rectangle path helper
function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// Hand-drawn vector helpers so frames stay razor-sharp at 4K!
function drawSparkle(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
  ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
  ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
  ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeart(ctx, x, y, size, color, strokeColor = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.bezierCurveTo(-12, -6, -24, 6, 0, 22);
  ctx.bezierCurveTo(24, 6, 12, -6, 0, 7);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBow(ctx, x, y, size, color, outline) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 40;
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Left tail
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.quadraticCurveTo(-16, 18, -22, 30);
  ctx.lineTo(-10, 26);
  ctx.lineTo(-2, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right tail
  ctx.beginPath();
  ctx.moveTo(4, 4);
  ctx.quadraticCurveTo(16, 18, 22, 30);
  ctx.lineTo(10, 26);
  ctx.lineTo(2, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left loop
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.bezierCurveTo(-18, -20, -34, -8, -28, 8);
  ctx.bezierCurveTo(-24, 18, -8, 12, -2, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right loop
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.bezierCurveTo(18, -20, 34, -8, 28, 8);
  ctx.bezierCurveTo(24, 18, 8, 12, 2, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Knot
  ctx.beginPath();
  ctx.roundRect(-7, -7, 14, 14, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawStrawberry(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 28;
  ctx.scale(s, s);
  // Body
  ctx.fillStyle = '#ff5c8a';
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.bezierCurveTo(16, -12, 16, 10, 0, 18);
  ctx.bezierCurveTo(-16, 10, -16, -12, 0, -10);
  ctx.closePath();
  ctx.fill();
  // Seeds
  ctx.fillStyle = '#ffe5ec';
  [[-5, -2], [5, -2], [0, 3], [-4, 8], [4, 8], [0, 12]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 1.3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // Leaves
  ctx.fillStyle = '#5bb974';
  [-6, 0, 6].forEach((lx) => {
    ctx.beginPath();
    ctx.ellipse(lx, -10, 5, 3, lx * 0.08, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawCherry(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 30;
  ctx.scale(s, s);
  ctx.strokeStyle = '#3b8c52';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 6);
  ctx.quadraticCurveTo(-4, -12, 2, -16);
  ctx.moveTo(10, 8);
  ctx.quadraticCurveTo(8, -10, 2, -16);
  ctx.stroke();
  // Leaf
  ctx.fillStyle = '#5bb974';
  ctx.beginPath();
  ctx.ellipse(8, -13, 7, 3.6, -0.45, 0, Math.PI * 2);
  ctx.fill();
  // Berries
  ctx.fillStyle = '#d9264f';
  ctx.beginPath();
  ctx.arc(-9, 8, 8, 0, Math.PI * 2);
  ctx.arc(10, 10, 8, 0, Math.PI * 2);
  ctx.fill();
  // Highlights
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.arc(-11.5, 5.5, 2.2, 0, Math.PI * 2);
  ctx.arc(7.5, 7.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDaisy(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const petalLen = size * 0.48;
  ctx.fillStyle = '#fffef7';
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 4) * i);
    ctx.beginPath();
    ctx.ellipse(0, -petalLen * 0.62, petalLen * 0.34, petalLen * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffbe2e';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCloud(ctx, x, y, size, color = 'rgba(255,255,255,0.88)') {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 40;
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-16, 4, 14, 0, Math.PI * 2);
  ctx.arc(0, -6, 18, 0, Math.PI * 2);
  ctx.arc(18, 2, 14, 0, Math.PI * 2);
  ctx.roundRect(-24, 2, 48, 16, 8);
  ctx.fill();
  ctx.restore();
}

function drawTape(ctx, x, y, w, h, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.72;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
  ctx.restore();
}

function drawBarcode(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.fillStyle = color;
  const pattern = [2, 1, 3, 1, 1, 2, 1, 4, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1];
  const total = pattern.reduce((a, b) => a + b, 0);
  let cursor = x;
  pattern.forEach((p, idx) => {
    const bw = (p / total) * w;
    if (idx % 2 === 0) {
      ctx.fillRect(cursor, y, Math.max(1.2, bw * 0.82), h);
    }
    cursor += bw;
  });
  ctx.restore();
}

function drawGingham(ctx, width, height, baseColor, stripeColor, cellSize = 46) {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = stripeColor;
  for (let x = 0; x < width; x += cellSize * 2) {
    ctx.fillRect(x, 0, cellSize, height);
  }
  for (let y = 0; y < height; y += cellSize * 2) {
    ctx.fillRect(0, y, width, cellSize);
  }
}

// === Celebration & Cartoon Vector Helpers ===

function drawBalloon(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 36;
  ctx.scale(s, s);
  // String
  ctx.strokeStyle = 'rgba(43, 33, 53, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(-5, 28, 3, 38);
  ctx.stroke();
  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  // Knot
  ctx.beginPath();
  ctx.moveTo(-3, 16);
  ctx.lineTo(3, 16);
  ctx.lineTo(0, 20);
  ctx.closePath();
  ctx.fill();
  // Gloss highlight
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.ellipse(-5, -6, 3.2, 5.5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBirthdayCake(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 44;
  ctx.scale(s, s);
  // Plate
  ctx.fillStyle = '#ffe799';
  roundRect(ctx, -22, 12, 44, 6, 3);
  ctx.fill();
  // Cake base
  ctx.fillStyle = '#ffb5cf';
  roundRect(ctx, -17, -4, 34, 17, 4);
  ctx.fill();
  // Frosting wave
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-17, -4);
  ctx.lineTo(17, -4);
  ctx.lineTo(17, 2);
  ctx.quadraticCurveTo(11, 7, 6, 2);
  ctx.quadraticCurveTo(0, 7, -6, 2);
  ctx.quadraticCurveTo(-11, 7, -17, 2);
  ctx.closePath();
  ctx.fill();
  // Candles
  [-8, 0, 8].forEach((cx, idx) => {
    ctx.fillStyle = idx === 1 ? '#70d6ff' : '#ffd166';
    ctx.fillRect(cx - 2, -14, 4, 10);
    // Flame
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath();
    ctx.ellipse(cx, -18, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawFirework(ctx, x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  const rays = 12;
  for (let i = 0; i < rays; i++) {
    const angle = (Math.PI * 2 * i) / rays;
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(radius * 0.25, 0);
    ctx.lineTo(radius * (i % 2 === 0 ? 1 : 0.72), 0);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(radius * (i % 2 === 0 ? 1 : 0.72), 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawGradCap(ctx, x, y, size, capColor = '#1f3a6d', goldColor = '#e9b949') {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 46;
  ctx.scale(s, s);
  // Base skullcap
  ctx.fillStyle = capColor;
  ctx.beginPath();
  ctx.moveTo(-13, 2);
  ctx.lineTo(13, 2);
  ctx.lineTo(11, 13);
  ctx.quadraticCurveTo(0, 18, -11, 13);
  ctx.closePath();
  ctx.fill();
  // Mortarboard diamond
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(24, -2);
  ctx.lineTo(0, 8);
  ctx.lineTo(-24, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Tassel
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(17, 4);
  ctx.lineTo(17, 16);
  ctx.stroke();
  ctx.fillStyle = goldColor;
  ctx.beginPath();
  ctx.arc(0, -2, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRings(ctx, x, y, size, color = '#d99b52') {
  ctx.save();
  ctx.translate(x, y);
  const r = size * 0.34;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(-r * 0.55, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.55, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  // Tiny diamond on right ring
  ctx.fillStyle = '#fff5f8';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(r * 0.55, -r - 6);
  ctx.lineTo(r * 0.55 + 5, -r - 1);
  ctx.lineTo(r * 0.55, -r + 3);
  ctx.lineTo(r * 0.55 - 5, -r - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCrescent(ctx, x, y, size, color = '#e4b853') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.48, 0.45, Math.PI * 2 - 0.45);
  ctx.quadraticCurveTo(-size * 0.02, 0, Math.cos(0.45) * size * 0.48, Math.sin(0.45) * size * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLantern(ctx, x, y, size, color = '#e4b853', accent = '#1f7a5c') {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 40;
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(0, -14);
  ctx.stroke();
  // Cap
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(8, -10);
  ctx.lineTo(0, -16);
  ctx.closePath();
  ctx.fill();
  // Body
  ctx.fillStyle = accent;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  roundRect(ctx, -9, -10, 18, 22, 4);
  ctx.fill();
  ctx.stroke();
  // Inner glow
  ctx.fillStyle = '#fff3b0';
  roundRect(ctx, -4, -5, 8, 12, 3);
  ctx.fill();
  // Bottom tip
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-5, 12);
  ctx.lineTo(5, 12);
  ctx.lineTo(0, 19);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSnowflake(ctx, x, y, size, color = '#9bd4ff') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 3) * i);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size);
    ctx.moveTo(-size * 0.25, -size * 0.58);
    ctx.lineTo(0, -size * 0.42);
    ctx.lineTo(size * 0.25, -size * 0.58);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawMickeySilhouette(ctx, x, y, size, color = '#171717', withBow = false) {
  ctx.save();
  ctx.translate(x, y);
  const r = size * 0.34;
  ctx.fillStyle = color;
  // Head
  ctx.beginPath();
  ctx.arc(0, r * 0.25, r, 0, Math.PI * 2);
  ctx.fill();
  // Left & Right Ears
  ctx.beginPath();
  ctx.arc(-r * 0.85, -r * 0.68, r * 0.62, 0, Math.PI * 2);
  ctx.arc(r * 0.85, -r * 0.68, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  if (withBow) {
    drawBow(ctx, 0, -r * 0.65, size * 0.62, '#e02424', '#ffffff');
  }
  ctx.restore();
}

function drawKittyHead(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 50;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Head + Ears
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#33222b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(-19, -20);
  ctx.lineTo(-7, -14);
  ctx.quadraticCurveTo(0, -16, 7, -14);
  ctx.lineTo(19, -20);
  ctx.lineTo(16, -6);
  ctx.bezierCurveTo(23, 2, 20, 16, 0, 16);
  ctx.bezierCurveTo(-20, 16, -23, 2, -16, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#33222b';
  ctx.beginPath();
  ctx.ellipse(-8.5, 2, 1.9, 2.6, 0, 0, Math.PI * 2);
  ctx.ellipse(8.5, 2, 1.9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = '#ffd147';
  ctx.strokeStyle = '#33222b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 5.5, 2.8, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Whiskers
  ctx.strokeStyle = '#33222b';
  ctx.lineWidth = 1.8;
  [[-15, 0, -24, -2], [-16, 4, -25, 4], [-15, 8, -23, 10]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });
  [[15, 0, 24, -2], [16, 4, 25, 4], [15, 8, 23, 10]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  // Signature red/pink bow on right ear
  drawBow(ctx, 12, -13, 20, '#ff3b7f', '#33222b');
  ctx.restore();
}

function drawFlowerCloud(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.22;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * size * 0.12, Math.sin(a) * size * 0.12);
    ctx.lineTo(Math.cos(a) * size * 0.42, Math.sin(a) * size * 0.42);
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGoldBell(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const r = size * 0.45;
  ctx.fillStyle = '#ffd13b';
  ctx.strokeStyle = '#3b2b10';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, -r * 0.2);
  ctx.lineTo(r * 0.9, -r * 0.2);
  ctx.stroke();
  ctx.fillStyle = '#3b2b10';
  ctx.beginPath();
  ctx.arc(0, r * 0.25, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, r * 0.42);
  ctx.lineTo(0, r * 0.95);
  ctx.stroke();
  ctx.restore();
}

function drawBolt(ctx, x, y, size, color = '#e63946') {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 36;
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#2b2135';
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -18);
  ctx.lineTo(-10, 2);
  ctx.lineTo(0, 2);
  ctx.lineTo(-5, 18);
  ctx.lineTo(11, -3);
  ctx.lineTo(1, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawFloppyPup(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 50;
  ctx.scale(s, s);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#54a6eb';
  ctx.lineWidth = 2.4;
  // Floppy ears
  ctx.beginPath();
  ctx.ellipse(-20, 4, 11, 5.5, -0.35, 0, Math.PI * 2);
  ctx.ellipse(20, 4, 11, 5.5, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Head
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Blue eyes
  ctx.fillStyle = '#4a98dc';
  ctx.beginPath();
  ctx.ellipse(-6, -1, 1.8, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(6, -1, 1.8, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pink cheeks
  ctx.fillStyle = '#ffa6c9';
  ctx.beginPath();
  ctx.ellipse(-9.5, 3.5, 3.2, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(9.5, 3.5, 3.2, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFrameBackground(ctx, layout, frame, customColors) {
  const { width, height } = layout;
  const bg = frame.id === 'custom-solid' && customColors?.bg ? customColors.bg : frame.bg;
  const accent = frame.id === 'custom-solid' && customColors?.accent ? customColors.accent : frame.accent;
  const textColor = frame.id === 'custom-solid' && customColors?.text ? customColors.text : frame.textColor;

  // Base fill
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  switch (frame.id) {
    // === PERAYAAN / CELEBRATION ===
    case 'birthday-party': {
      ctx.fillStyle = '#fff8ec';
      ctx.fillRect(0, 0, width, height);
      // Festive bunting flags across top edge
      const flagColors = ['#ff5d9e', '#ffd166', '#69dbaf', '#9b8cff', '#ff9e6d'];
      const flagCount = Math.max(8, Math.floor(width / 64));
      const flagW = width / flagCount;
      for (let i = 0; i < flagCount; i++) {
        ctx.fillStyle = flagColors[i % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(i * flagW, 0);
        ctx.lineTo((i + 1) * flagW, 0);
        ctx.lineTo(i * flagW + flagW / 2, 26);
        ctx.closePath();
        ctx.fill();
      }
      // Colorful confetti dots around edges
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = flagColors[i % flagColors.length];
        ctx.globalAlpha = 0.45;
        const cx = (i * 97 + 25) % width;
        const cy = (i * 157 + 45) % height;
        ctx.beginPath();
        ctx.arc(cx, cy, 4 + (i % 3) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawBalloon(ctx, 56, 72, 34, '#ff6ba8');
      drawBalloon(ctx, width - 56, 72, 34, '#72cfff');
      drawBirthdayCake(ctx, 64, height - 74, 42);
      drawBirthdayCake(ctx, width - 64, height - 74, 42);
      drawSparkle(ctx, 108, 48, 12, '#ffd166');
      drawSparkle(ctx, width - 108, 48, 12, '#ff5d9e');
      break;
    }

    case 'new-year-eve': {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#0b1026');
      grad.addColorStop(0.5, '#192147');
      grad.addColorStop(1, '#0d132b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      // Twinkling gold stars
      for (let i = 0; i < 48; i++) {
        const sx = (i * 89 + 22) % width;
        const sy = (i * 149 + 30) % height;
        drawSparkle(ctx, sx, sy, i % 3 === 0 ? 10 : 5, i % 2 === 0 ? '#ffd166' : '#ffe9b8');
      }
      // Double champagne-gold art-deco border
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      roundRect(ctx, 18, 18, width - 36, height - 36, 22);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      roundRect(ctx, 27, 27, width - 54, height - 54, 16);
      ctx.stroke();
      // Fireworks bursts
      drawFirework(ctx, 68, 70, 32, '#ffd166');
      drawFirework(ctx, width - 68, 70, 32, '#ff85b3');
      drawFirework(ctx, 70, height - 76, 30, '#7ce7ff');
      drawFirework(ctx, width - 70, height - 76, 30, '#ffd166');
      break;
    }

    case 'anniversary-love': {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#fff2f5');
      grad.addColorStop(1, '#ffe4ec');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      // Subtle scattered blush hearts
      for (let i = 0; i < 26; i++) {
        const hx = (i * 103 + 20) % width;
        const hy = (i * 167 + 30) % height;
        drawHeart(ctx, hx, hy, 12, 'rgba(214, 69, 107, 0.16)');
      }
      // Rose-gold double frame
      ctx.strokeStyle = '#d99b52';
      ctx.lineWidth = 3;
      roundRect(ctx, 20, 20, width - 40, height - 40, 26);
      ctx.stroke();
      ctx.strokeStyle = '#e5989b';
      ctx.lineWidth = 1.5;
      roundRect(ctx, 28, 28, width - 56, height - 56, 20);
      ctx.stroke();

      drawHeart(ctx, 62, 66, 26, '#e05378');
      drawHeart(ctx, width - 62, 66, 26, '#e05378');
      drawRings(ctx, 70, height - 72, 34, '#d99b52');
      drawRings(ctx, width - 70, height - 72, 34, '#d99b52');
      break;
    }

    case 'graduation-day': {
      ctx.fillStyle = '#f5f8fd';
      ctx.fillRect(0, 0, width, height);
      // Academic navy & gold border
      ctx.strokeStyle = '#1f3a6d';
      ctx.lineWidth = 6;
      roundRect(ctx, 16, 16, width - 32, height - 32, 20);
      ctx.stroke();
      ctx.strokeStyle = '#e9b949';
      ctx.lineWidth = 2.5;
      roundRect(ctx, 26, 26, width - 52, height - 52, 14);
      ctx.stroke();
      // Gold star confetti
      for (let i = 0; i < 20; i++) {
        const sx = (i * 113 + 35) % width;
        const sy = (i * 179 + 45) % height;
        drawSparkle(ctx, sx, sy, 9, 'rgba(233, 185, 73, 0.42)');
      }
      drawGradCap(ctx, 68, 66, 42, '#1f3a6d', '#e9b949');
      drawGradCap(ctx, width - 68, 66, 42, '#1f3a6d', '#e9b949');
      drawSparkle(ctx, 64, height - 74, 18, '#e9b949');
      drawSparkle(ctx, width - 64, height - 74, 18, '#e9b949');
      break;
    }

    case 'eid-mubarak': {
      ctx.fillStyle = '#eef7f1';
      ctx.fillRect(0, 0, width, height);
      // Gold & emerald ornate border
      ctx.strokeStyle = '#1f7a5c';
      ctx.lineWidth = 5;
      roundRect(ctx, 18, 18, width - 36, height - 36, 24);
      ctx.stroke();
      ctx.strokeStyle = '#d6aa47';
      ctx.lineWidth = 2;
      roundRect(ctx, 28, 28, width - 56, height - 56, 18);
      ctx.stroke();
      for (let i = 0; i < 22; i++) {
        const sx = (i * 99 + 40) % width;
        const sy = (i * 161 + 40) % height;
        drawSparkle(ctx, sx, sy, 8, 'rgba(214, 170, 71, 0.45)');
      }
      drawLantern(ctx, 64, 58, 38, '#d6aa47', '#1f7a5c');
      drawLantern(ctx, width - 64, 58, 38, '#d6aa47', '#1f7a5c');
      drawCrescent(ctx, 66, height - 72, 34, '#d6aa47');
      drawCrescent(ctx, width - 66, height - 72, 34, '#d6aa47');
      break;
    }

    case 'christmas-joy': {
      ctx.fillStyle = '#fff9f2';
      ctx.fillRect(0, 0, width, height);
      // Candy-cane striped outer trim
      const stripeW = 24;
      for (let x = -height; x < width + height; x += stripeW * 2) {
        ctx.fillStyle = '#d63447';
        ctx.fillRect(x, 0, stripeW, 14);
        ctx.fillRect(x, height - 14, stripeW, 14);
        ctx.fillStyle = '#2d7a4f';
        ctx.fillRect(x + stripeW, 0, stripeW, 14);
        ctx.fillRect(x + stripeW, height - 14, stripeW, 14);
      }
      drawSnowflake(ctx, 62, 68, 20, '#8cc8ff');
      drawSnowflake(ctx, width - 62, 68, 20, '#8cc8ff');
      drawSnowflake(ctx, 66, height - 74, 18, '#8cc8ff');
      drawSnowflake(ctx, width - 66, height - 74, 18, '#8cc8ff');
      drawSparkle(ctx, 108, 48, 11, '#e9b949');
      drawSparkle(ctx, width - 108, 48, 11, '#e9b949');
      break;
    }

    // === KARTUN / CARTOON ===
    case 'mickey-classic': {
      ctx.fillStyle = '#fff9f2';
      ctx.fillRect(0, 0, width, height);
      // Polka dot background pattern
      ctx.fillStyle = 'rgba(224, 36, 36, 0.11)';
      for (let y = 30; y < height; y += 54) {
        for (let x = 30; x < width; x += 54) {
          ctx.beginPath();
          ctx.arc(x + ((y / 54) % 2 ? 27 : 0), y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Classic red trousers band along bottom edge
      const bandH = 22;
      ctx.fillStyle = '#e02424';
      ctx.fillRect(0, height - bandH, width, bandH);
      // Yellow Mickey buttons
      ctx.fillStyle = '#ffd23f';
      ctx.strokeStyle = '#171717';
      ctx.lineWidth = 2;
      [-22, 22].forEach((ox) => {
        ctx.beginPath();
        ctx.ellipse(width / 2 + ox, height - bandH / 2, 7, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Bold comic border
      ctx.strokeStyle = '#171717';
      ctx.lineWidth = 5;
      roundRect(ctx, 14, 14, width - 28, height - bandH - 22, 24);
      ctx.stroke();
      // Mickey & Minnie silhouettes
      drawMickeySilhouette(ctx, 62, 66, 46, '#171717', false);
      drawMickeySilhouette(ctx, width - 62, 66, 46, '#171717', true);
      drawMickeySilhouette(ctx, 62, height - 80, 34, '#171717', false);
      drawMickeySilhouette(ctx, width - 62, height - 80, 34, '#171717', true);
      break;
    }

    case 'hello-kitty': {
      drawGingham(ctx, width, height, '#fff4f8', 'rgba(255, 166, 198, 0.28)', 44);
      // Cute red-pink polka dots on corners
      ctx.strokeStyle = '#ff5c93';
      ctx.lineWidth = 4;
      roundRect(ctx, 18, 18, width - 36, height - 36, 28);
      ctx.stroke();
      drawKittyHead(ctx, 66, 68, 52);
      drawKittyHead(ctx, width - 66, 68, 52);
      drawBow(ctx, 64, height - 74, 42, '#ff3b7f', '#33222b');
      drawBow(ctx, width - 64, height - 74, 42, '#ff3b7f', '#33222b');
      drawHeart(ctx, 118, 50, 18, '#ff3b7f');
      drawHeart(ctx, width - 118, 50, 18, '#ff3b7f');
      break;
    }

    case 'spongebob-fun': {
      ctx.fillStyle = '#fff04d';
      ctx.fillRect(0, 0, width, height);
      // Organic sponge pores along edges
      ctx.fillStyle = 'rgba(204, 168, 0, 0.34)';
      for (let i = 0; i < 28; i++) {
        const px = (i * 119 + 24) % width;
        const py = (i * 173 + 22) % height;
        const pr = 8 + (i % 4) * 5;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bikini Bottom ocean blue bottom wave
      ctx.fillStyle = '#29a8e0';
      ctx.fillRect(0, height - 24, width, 24);
      // Bikini Bottom flower clouds
      drawFlowerCloud(ctx, 56, 64, 38, '#ff77aa');
      drawFlowerCloud(ctx, width - 56, 64, 38, '#66d7ee');
      drawFlowerCloud(ctx, 64, height - 78, 34, '#a6e22e');
      drawFlowerCloud(ctx, width - 64, height - 78, 34, '#ff9f43');
      // Bubbles
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.5;
      [[108, 44, 8], [width - 108, 48, 9], [36, height * 0.45, 7], [width - 36, height * 0.55, 9]].forEach(([bx, by, br]) => {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      });
      break;
    }

    case 'doraemon-sky': {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#3aa8f7');
      grad.addColorStop(1, '#258ce0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      // Fluffy clouds
      drawCloud(ctx, 72, 62, 50, 'rgba(255,255,255,0.82)');
      drawCloud(ctx, width - 72, 62, 50, 'rgba(255,255,255,0.82)');
      // Red collar strip near bottom
      ctx.fillStyle = '#e63946';
      ctx.fillRect(0, height - 22, width, 12);
      // Golden bell at bottom center/sides
      drawGoldBell(ctx, 64, height - 72, 36);
      drawGoldBell(ctx, width - 64, height - 72, 36);
      drawSparkle(ctx, 114, 48, 12, '#ffe066');
      drawSparkle(ctx, width - 114, 48, 12, '#ffe066');
      break;
    }

    case 'pikachu-zap': {
      ctx.fillStyle = '#ffe548';
      ctx.fillRect(0, 0, width, height);
      // Subtle diagonal yellow stripes
      ctx.fillStyle = 'rgba(255, 200, 0, 0.25)';
      for (let x = 0; x < width; x += 52) {
        ctx.fillRect(x, 0, 24, height);
      }
      // Black comic frame border
      ctx.strokeStyle = '#2b2135';
      ctx.lineWidth = 5;
      roundRect(ctx, 16, 16, width - 32, height - 32, 24);
      ctx.stroke();
      // Rosy red cheeks & lightning bolts
      drawBolt(ctx, 60, 66, 36, '#e63946');
      drawBolt(ctx, width - 60, 66, 36, '#e63946');
      ctx.fillStyle = '#ff4d4d';
      ctx.beginPath();
      ctx.arc(62, height - 74, 15, 0, Math.PI * 2);
      ctx.arc(width - 62, height - 74, 15, 0, Math.PI * 2);
      ctx.fill();
      drawSparkle(ctx, 108, 48, 11, '#ffffff');
      drawSparkle(ctx, width - 108, 48, 11, '#ffffff');
      break;
    }

    case 'cinnamoroll-sky': {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#d6f0ff');
      grad.addColorStop(0.6, '#ecf8ff');
      grad.addColorStop(1, '#ffe8f4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      drawCloud(ctx, 74, 64, 52);
      drawCloud(ctx, width - 74, 68, 50);
      drawFloppyPup(ctx, 68, height - 72, 50);
      drawFloppyPup(ctx, width - 68, height - 72, 50);
      drawSparkle(ctx, 116, 48, 12, '#ffb8d2');
      drawSparkle(ctx, width - 116, 52, 12, '#ffe066');
      break;
    }

    case 'strawberry-milk': {
      drawGingham(ctx, width, height, '#ffeff5', 'rgba(255, 168, 200, 0.28)', 44);
      // Soft scallop top & bottom border
      ctx.fillStyle = '#ffffff';
      for (let x = 0; x <= width; x += 36) {
        ctx.beginPath();
        ctx.arc(x, 12, 20, 0, Math.PI * 2);
        ctx.arc(x, height - 12, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      drawStrawberry(ctx, 56, 74, 38);
      drawStrawberry(ctx, width - 56, 74, 38);
      drawSparkle(ctx, 112, 46, 12, '#ff7aa8');
      drawSparkle(ctx, width - 112, 54, 10, '#ff7aa8');
      drawHeart(ctx, 56, height - 74, 24, '#ff7aa8');
      drawHeart(ctx, width - 56, height - 74, 24, '#ff7aa8');
      break;
    }

    case 'coquette-ribbon': {
      // Soft pearl polka background
      ctx.fillStyle = '#fff5f8';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(244, 181, 203, 0.26)';
      for (let y = 26; y < height; y += 44) {
        for (let x = 26; x < width; x += 44) {
          ctx.beginPath();
          ctx.arc(x + ((y / 44) % 2 ? 22 : 0), y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Double dainty frame border
      ctx.strokeStyle = '#f0a6c1';
      ctx.lineWidth = 4;
      roundRect(ctx, 18, 18, width - 36, height - 36, 26);
      ctx.stroke();
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 2;
      roundRect(ctx, 28, 28, width - 56, height - 56, 20);
      ctx.stroke();
      ctx.setLineDash([]);
      // Satin bows on corners
      drawBow(ctx, 64, 58, 52, '#ffb8d1', '#b05b7b');
      drawBow(ctx, width - 64, 58, 52, '#ffb8d1', '#b05b7b');
      drawBow(ctx, 64, height - 62, 42, '#ffb8d1', '#b05b7b');
      drawBow(ctx, width - 64, height - 62, 42, '#ffb8d1', '#b05b7b');
      break;
    }

    case 'y2k-chrome': {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#cfc7ff');
      grad.addColorStop(0.5, '#f2c9ff');
      grad.addColorStop(1, '#b8f2ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      // Retro pixel grid
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < width; x += 38) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 38) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      // Window chrome top bar
      const barH = layout.headerHeight < 100 ? 40 : 56;
      const barY = layout.headerHeight < 100 ? 16 : 22;
      ctx.fillStyle = '#231f4d';
      roundRect(ctx, 22, barY, width - 44, barH, 14);
      ctx.fill();
      // Window dots
      ['#ff6b9d', '#ffd166', '#69f0ae'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(54 + i * 26, barY + barH / 2, 7.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 17px "Space Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('HD_BOOTH.EXE  ×', width - 44, barY + barH / 2 + 6);

      // Floating chrome sparkles
      drawSparkle(ctx, 56, height - 70, 22, '#635bff');
      drawSparkle(ctx, width - 58, height - 72, 24, '#ffffff');
      drawSparkle(ctx, width - 92, height - 102, 12, '#635bff');
      break;
    }

    case 'matcha-cream': {
      ctx.fillStyle = '#eaf4e2';
      ctx.fillRect(0, 0, width, height);
      // Vertical soft stripes
      ctx.fillStyle = 'rgba(139, 184, 122, 0.18)';
      for (let x = 0; x < width; x += 56) {
        ctx.fillRect(x, 0, 28, height);
      }
      ctx.strokeStyle = '#7da86f';
      ctx.lineWidth = 4;
      roundRect(ctx, 22, 22, width - 44, height - 44, 24);
      ctx.stroke();
      // Cute leaves corners
      drawSparkle(ctx, 58, 66, 16, '#5f8f54');
      drawSparkle(ctx, width - 58, 66, 16, '#5f8f54');
      drawHeart(ctx, 64, height - 76, 22, '#8cb880');
      drawHeart(ctx, width - 64, height - 76, 22, '#8cb880');
      break;
    }

    case 'classic-film': {
      ctx.fillStyle = '#18161d';
      ctx.fillRect(0, 0, width, height);
      // Film sprocket holes along left & right edges
      const holeW = 18;
      const holeH = 26;
      ctx.fillStyle = '#2d2a35';
      for (let y = 32; y < height - 32; y += 54) {
        roundRect(ctx, 14, y, holeW, holeH, 5);
        ctx.fill();
        roundRect(ctx, width - 14 - holeW, y, holeW, holeH, 5);
        ctx.fill();
      }
      // Subtle warm frame index numbers along bottom edge of each slot
      ctx.fillStyle = '#f5b041';
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      layout.slots.forEach((slot, idx) => {
        ctx.fillText(`▶ 0${idx + 1}A`, slot.x + 4, slot.y + slot.h + 13);
      });
      ctx.textAlign = 'right';
      layout.slots.forEach((slot, idx) => {
        ctx.fillText(`400-${idx + 1}`, slot.x + slot.w - 4, slot.y + slot.h + 13);
      });
      break;
    }

    case 'cloud-dream': {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#c6e8ff');
      grad.addColorStop(0.55, '#eaf6ff');
      grad.addColorStop(1, '#ffdff0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      drawCloud(ctx, 72, 64, 58);
      drawCloud(ctx, width - 74, 72, 52);
      drawCloud(ctx, 84, height - 74, 52);
      drawCloud(ctx, width - 72, height - 66, 60);
      drawSparkle(ctx, width / 2 - 140, 48, 13, '#ffe066');
      drawSparkle(ctx, width / 2 + 135, 58, 11, '#ff9ec7');
      drawSparkle(ctx, 36, height * 0.45, 14, '#ffffff');
      drawSparkle(ctx, width - 36, height * 0.52, 16, '#ffe066');
      break;
    }

    case 'sunny-check': {
      drawGingham(ctx, width, height, '#fff6cc', 'rgba(255, 204, 77, 0.34)', 42);
      drawDaisy(ctx, 56, 64, 42);
      drawDaisy(ctx, width - 56, 64, 42);
      drawDaisy(ctx, 64, height - 70, 38);
      drawDaisy(ctx, width - 64, height - 70, 38);
      drawSparkle(ctx, 110, 44, 10, '#e59a1a');
      drawSparkle(ctx, width - 110, 48, 10, '#e59a1a');
      break;
    }

    case 'daily-news': {
      ctx.fillStyle = '#f3ede2';
      ctx.fillRect(0, 0, width, height);
      // Subtle paper fiber dots
      ctx.fillStyle = 'rgba(80, 65, 45, 0.05)';
      for (let i = 0; i < 260; i++) {
        const rx = ((i * 73) % width);
        const ry = ((i * 137) % height);
        ctx.fillRect(rx, ry, 2, 2);
      }
      // Classic newspaper rules adapted to layout header/footer
      const topRuleY = Math.max(54, layout.headerHeight - 24);
      const bottomRuleY = height - layout.footerHeight + 24;
      ctx.strokeStyle = '#23201e';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, width - 40, height - 40);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(42, topRuleY);
      ctx.lineTo(width - 42, topRuleY);
      ctx.moveTo(42, topRuleY + 7);
      ctx.lineTo(width - 42, topRuleY + 7);
      ctx.moveTo(42, bottomRuleY);
      ctx.lineTo(width - 42, bottomRuleY);
      ctx.stroke();

      // Barcode footer
      drawBarcode(ctx, width - 168, height - 88, 114, 38, '#23201e');
      break;
    }

    case 'midnight-berry': {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#1e1635');
      grad.addColorStop(0.5, '#341f52');
      grad.addColorStop(1, '#1e274f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      // Stars field
      for (let i = 0; i < 42; i++) {
        const sx = (i * 97 + 28) % width;
        const sy = (i * 173 + 19) % height;
        const sz = (i % 3) === 0 ? 11 : 6;
        const sc = i % 2 === 0 ? '#ffe07a' : '#ff9ee0';
        drawSparkle(ctx, sx, sy, sz, sc);
      }
      // Glowing outline
      ctx.strokeStyle = '#ff8bd1';
      ctx.lineWidth = 3;
      roundRect(ctx, 20, 20, width - 40, height - 40, 26);
      ctx.stroke();
      break;
    }

    case 'cherry-checker': {
      ctx.fillStyle = '#fff5ea';
      ctx.fillRect(0, 0, width, height);
      // Checker border strip top & bottom
      const sq = 24;
      for (let x = 0; x < width; x += sq) {
        for (let r = 0; r < 2; r++) {
          if (((x / sq) + r) % 2 === 0) {
            ctx.fillStyle = '#e6395a';
            ctx.fillRect(x, r * sq, sq, sq);
            ctx.fillRect(x, height - (r + 1) * sq, sq, sq);
          }
        }
      }
      drawCherry(ctx, 64, 92, 42);
      drawCherry(ctx, width - 64, 92, 42);
      drawCherry(ctx, 68, height - 92, 36);
      drawCherry(ctx, width - 68, height - 92, 36);
      break;
    }

    case 'grape-soda': {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#efe2ff');
      grad.addColorStop(1, '#dcc7ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      // Fizzy soda bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.58)';
      for (let i = 0; i < 34; i++) {
        const bx = (i * 89 + 24) % width;
        const by = (i * 151 + 20) % height;
        const br = 6 + (i % 5) * 4;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#8a52e5';
      ctx.lineWidth = 4;
      roundRect(ctx, 20, 20, width - 40, height - 40, 28);
      ctx.stroke();
      drawSparkle(ctx, 60, 68, 16, '#8a52e5');
      drawSparkle(ctx, width - 60, 68, 16, '#ffffff');
      drawHeart(ctx, 60, height - 74, 24, '#8a52e5');
      drawHeart(ctx, width - 60, height - 74, 24, '#ff7eb6');
      break;
    }

    case 'kawaii-bento': {
      ctx.fillStyle = '#ffe9da';
      ctx.fillRect(0, 0, width, height);
      // Cute heart confetti pattern
      for (let i = 0; i < 24; i++) {
        const hx = (i * 107 + 30) % width;
        const hy = (i * 163 + 40) % height;
        drawHeart(ctx, hx, hy, 12 + (i % 3) * 4, i % 2 === 0 ? 'rgba(255, 132, 96, 0.28)' : 'rgba(255, 255, 255, 0.65)');
      }
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = '#ef7650';
      ctx.lineWidth = 3.5;
      roundRect(ctx, 22, 22, width - 44, height - 44, 28);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }

    case 'kraft-scrapbook': {
      ctx.fillStyle = '#e6cfb1';
      ctx.fillRect(0, 0, width, height);
      // Subtle warm grain speckles
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(110, 74, 42, 0.08)' : 'rgba(255, 244, 222, 0.14)';
        const gx = (i * 83) % width;
        const gy = (i * 127) % height;
        ctx.fillRect(gx, gy, 3, 2);
      }
      // Masking tape corners on slots
      layout.slots.forEach((s, i) => {
        if (i % 2 === 0) {
          drawTape(ctx, s.x + 28, s.y + 4, 88, 22, -0.28, '#ffe08a');
        } else {
          drawTape(ctx, s.x + s.w - 28, s.y + 4, 88, 22, 0.26, '#ffb8cf');
        }
      });
      drawHeart(ctx, 64, height - 74, 22, '#d96b6b');
      drawSparkle(ctx, width - 64, height - 74, 18, '#fff4de');
      break;
    }

    case 'seoul-minimal': {
      ctx.fillStyle = '#fdfcfb';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#e7e2dc';
      ctx.lineWidth = 2;
      roundRect(ctx, 18, 18, width - 36, height - 36, 12);
      ctx.stroke();
      break;
    }

    case 'custom-solid': {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      roundRect(ctx, 20, 20, width - 40, height - 40, 26);
      ctx.stroke();
      drawSparkle(ctx, 58, 66, 15, accent);
      drawSparkle(ctx, width - 58, 66, 15, accent);
      drawHeart(ctx, 58, height - 72, 22, accent);
      drawHeart(ctx, width - 58, height - 72, 22, accent);
      break;
    }

    default:
      break;
  }

  return { accent, textColor };
}

// Computes object-fit: cover source crop coordinates for an image into a slot
function getCoverCrop(img, w, h) {
  const imgRatio = img.width / img.height;
  const slotRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > slotRatio) {
    sw = img.height * slotRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / slotRatio;
    sy = (img.height - sh) / 2;
  }
  return { sx, sy, sw, sh };
}

// Draws an image with object-fit: cover semantics + filter inside a rounded slot
function drawCoverImage(ctx, img, x, y, w, h, filterObj, mirror = false) {
  const { sx, sy, sw, sh } = getCoverCrop(img, w, h);

  ctx.save();
  if (filterObj?.css && filterObj.css !== 'none') {
    ctx.filter = filterObj.css;
  }
  if (mirror) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  ctx.restore();

  // Soft-focus porcelain skin bloom pass (keeps eyes crisp while smoothing skin)
  if (filterObj?.softSkin) {
    const blurPx = Math.max(1.5, w * 0.0045).toFixed(2);
    const baseFilter = filterObj.css && filterObj.css !== 'none' ? `${filterObj.css} ` : '';
    ctx.save();
    ctx.globalAlpha = filterObj.softSkin;
    ctx.filter = `${baseFilter}blur(${blurPx}px) brightness(1.06)`;
    if (mirror) {
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    } else {
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    }
    ctx.restore();
  }

  // Subtle color-wash tint overlay matching CSS filter aesthetic
  if (filterObj?.overlay) {
    ctx.save();
    ctx.globalCompositeOperation = filterObj.overlay.mode || 'soft-light';
    ctx.fillStyle = filterObj.overlay.color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
}

// Draws a segmented person over a themed frame backdrop or bokeh background
function drawSegmentedSlotImage(ctx, img, maskCanvas, slot, frame, filterObj, bgMode, customColors, scale) {
  const { x, y, w, h } = slot;
  const { sx, sy, sw, sh } = getCoverCrop(img, w, h);

  // 1. Background layer
  if (bgMode === 'blur') {
    const blurAmount = Math.max(10, Math.round(w * 0.025));
    ctx.save();
    ctx.filter = `${filterObj?.css && filterObj.css !== 'none' ? filterObj.css + ' ' : ''}blur(${blurAmount}px)`;
    // Slight zoom to hide dark edges from blur
    const pad = w * 0.04;
    ctx.drawImage(img, sx, sy, sw, sh, x - pad, y - pad, w + pad * 2, h + pad * 2);
    ctx.restore();
  } else {
    drawSlotBackground(ctx, frame, x, y, w, h, customColors);
  }

  // 2. Person foreground layer on an offscreen canvas at target resolution
  const pw = Math.max(1, Math.round(w * scale));
  const ph = Math.max(1, Math.round(h * scale));
  const personCanvas = document.createElement('canvas');
  personCanvas.width = pw;
  personCanvas.height = ph;
  const pCtx = personCanvas.getContext('2d');
  pCtx.setTransform(scale, 0, 0, scale, 0, 0);

  drawCoverImage(pCtx, img, 0, 0, w, h, filterObj, false);

  // Apply feathered person alpha mask using the exact same cover crop
  const mx = (sx / img.width) * maskCanvas.width;
  const my = (sy / img.height) * maskCanvas.height;
  const mw = (sw / img.width) * maskCanvas.width;
  const mh = (sh / img.height) * maskCanvas.height;

  pCtx.save();
  pCtx.globalCompositeOperation = 'destination-in';
  pCtx.imageSmoothingEnabled = true;
  pCtx.imageSmoothingQuality = 'high';
  pCtx.filter = `blur(${Math.max(1.2, w * 0.003).toFixed(2)}px)`;
  pCtx.drawImage(maskCanvas, mx, my, mw, mh, 0, 0, w, h);
  pCtx.restore();

  ctx.drawImage(personCanvas, 0, 0, pw, ph, x, y, w, h);
}

function drawBadgeSticker(ctx, sticker) {
  ctx.save();
  ctx.font = '800 32px "Fredoka", sans-serif';
  const metrics = ctx.measureText(sticker.value);
  const padX = 22;
  const padY = 12;
  const bw = metrics.width + padX * 2;
  const bh = 32 + padY * 2;

  ctx.fillStyle = 'rgba(43, 33, 53, 0.22)';
  roundRect(ctx, -bw / 2 + 3, -bh / 2 + 5, bw, bh, 999);
  ctx.fill();

  ctx.fillStyle = sticker.bg || '#ff7eb6';
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 999);
  ctx.fill();

  ctx.strokeStyle = sticker.border || '#2b2135';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = sticker.fg || '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sticker.value, 0, 2);
  ctx.restore();
}

function drawHeaderAndFooter(ctx, layout, frame, meta, resolvedColors) {
  const { width, height, headerHeight, footerHeight } = layout;
  const title = (meta.caption?.trim() || frame.titleDefault);
  const dateText = meta.showDate ? (meta.dateText || formatCuteDate()) : '';
  const isNews = frame.id === 'daily-news';
  const isChrome = frame.id === 'y2k-chrome';
  const textColor = resolvedColors.textColor;
  const accent = resolvedColors.accent;

  // Header
  if (headerHeight >= 110) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isNews) {
      ctx.fillStyle = textColor;
      ctx.font = '900 44px "Playfair Display", serif';
      ctx.fillText('THE DONAD TIMES', width / 2, 66);
      ctx.font = '700 14px "Space Mono", monospace';
      ctx.fillText(`EST. 2026  ·  ${dateText || 'SPECIAL EDITION'}  ·  VOL. 01`, width / 2, 102);
    } else if (isChrome) {
      ctx.fillStyle = textColor;
      ctx.font = '700 26px "Space Mono", monospace';
      ctx.fillText(title.toUpperCase(), width / 2, 112);
    } else if (frame.id === 'seoul-minimal') {
      ctx.fillStyle = textColor;
      ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(title.toUpperCase(), width / 2, headerHeight * 0.48);
      ctx.fillStyle = 'rgba(43,33,53,0.48)';
      ctx.font = '600 14px "Space Mono", monospace';
      ctx.fillText(frame.subDefault, width / 2, headerHeight * 0.74);
    } else if (frame.id === 'kraft-scrapbook') {
      ctx.fillStyle = textColor;
      ctx.font = '700 48px "Caveat", cursive';
      ctx.fillText(title, width / 2, headerHeight * 0.56);
    } else {
      ctx.fillStyle = textColor;
      ctx.font = `700 ${width > 800 ? 46 : 36}px ${frame.fontFamily}`;
      ctx.fillText(title, width / 2, headerHeight * 0.48);
      ctx.fillStyle = accent;
      ctx.font = '700 14px "Space Mono", monospace';
      ctx.fillText(frame.subDefault, width / 2, headerHeight * 0.75);
    }
    ctx.restore();
  }

  // Footer
  const footerCenterY = height - footerHeight / 2;
  ctx.save();
  ctx.textBaseline = 'middle';

  if (layout.id === 'polaroid-1') {
    ctx.textAlign = 'center';
    ctx.fillStyle = textColor;
    ctx.font = '700 58px "Caveat", cursive';
    ctx.fillText(title, width / 2, footerCenterY - 22);
    if (dateText) {
      ctx.fillStyle = accent;
      ctx.font = '700 20px "Space Mono", monospace';
      ctx.fillText(dateText, width / 2, footerCenterY + 34);
    }
    if (meta.showWatermark) {
      ctx.fillStyle = textColor;
      ctx.globalAlpha = 0.48;
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('♡ DonadBooth', width / 2, height - 30);
    }
  } else if (isNews) {
    ctx.textAlign = 'left';
    ctx.fillStyle = textColor;
    ctx.font = 'italic 700 30px "Playfair Display", serif';
    ctx.fillText(meta.caption?.trim() || 'Cutest day ever captured!', 46, footerCenterY - 12);
    ctx.font = '700 14px "Space Mono", monospace';
    ctx.fillText(`${dateText || 'TODAY'}  ·  DONADBOOTH PRESS`, 46, footerCenterY + 26);
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = textColor;
    if (dateText) {
      ctx.font = '700 20px "Space Mono", monospace';
      ctx.fillText(dateText, width / 2, footerCenterY - 16);
    }
    if (meta.showWatermark) {
      ctx.fillStyle = accent;
      ctx.font = '700 22px "Fredoka", sans-serif';
      ctx.fillText('✦ DonadBooth ✦', width / 2, dateText ? footerCenterY + 22 : footerCenterY);
    } else if (!dateText) {
      ctx.fillStyle = textColor;
      ctx.font = '700 22px "Fredoka", sans-serif';
      ctx.fillText(frame.subDefault, width / 2, footerCenterY);
    }
  }
  ctx.restore();
}

function drawEmoji(ctx, emoji, x, y, size, rotationDeg = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  if (rotationDeg) ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.globalAlpha = alpha;
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(43, 33, 53, 0.2)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillText(emoji, 0, 2);
  ctx.restore();
}

function drawPillTag(ctx, text, x, y, bg, fg, border, rotationDeg = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rotationDeg) ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.font = '800 13px "Fredoka", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 11;
  const bw = metrics.width + padX * 2;
  const bh = 24;
  ctx.fillStyle = 'rgba(43, 33, 53, 0.22)';
  roundRect(ctx, -bw / 2 + 2, -bh / 2 + 3, bw, bh, 999);
  ctx.fill();
  ctx.fillStyle = bg;
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 999);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

const FRAME_DECOR = {
  'birthday-party': {
    emojis: ['🎂', '🥳', '🎈', '🎁', '🎉', '🧁', '🍰', '✨'],
    tag: { text: 'HBD! 🎂', bg: '#ff5d9e', fg: '#ffffff', border: '#2b2135' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawBalloon(ctx, x, y, sz * 0.9, i % 4 === 0 ? '#ff6ba8' : '#72cfff')
        : drawSparkle(ctx, x, y, sz * 0.45, '#ffd166'),
  },
  'new-year-eve': {
    emojis: ['🎆', '🥂', '🎇', '✨', '🥳', '🍾', '🌟', '🎊'],
    tag: { text: '2027 ✨', bg: '#ffd166', fg: '#10152b', border: '#ffffff' },
    charm: (ctx, x, y, sz, i) =>
      drawFirework(ctx, x, y, sz * 0.65, i % 2 === 0 ? '#ffd166' : '#ff85b3'),
  },
  'anniversary-love': {
    emojis: ['💍', '💐', '💕', '🥂', '💌', '❤️', '🕊️', '💖'],
    tag: { text: 'LOVE ♥', bg: '#ffd6e5', fg: '#8d1131', border: '#d6456b' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawHeart(ctx, x, y - sz * 0.25, sz * 0.72, '#e05378')
        : drawRings(ctx, x, y, sz * 0.75, '#d99b52'),
  },
  'graduation-day': {
    emojis: ['🎓', '📜', '💐', '🏆', '⭐', '👏', '🎉', '✨'],
    tag: { text: 'CONGRATS 🎓', bg: '#1f3a6d', fg: '#ffd166', border: '#e9b949' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawGradCap(ctx, x, y, sz * 0.95, '#1f3a6d', '#e9b949')
        : drawSparkle(ctx, x, y, sz * 0.48, '#e9b949'),
  },
  'eid-mubarak': {
    emojis: ['🌙', '🕌', '✨', '🪔', '🌟', '💚', '🤲', '🌸'],
    tag: { text: 'MUBARAK ✨', bg: '#1f7a5c', fg: '#fff5d6', border: '#d6aa47' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawCrescent(ctx, x, y, sz * 0.85, '#d6aa47')
        : drawLantern(ctx, x, y, sz * 0.85, '#d6aa47', '#1f7a5c'),
  },
  'christmas-joy': {
    emojis: ['🎄', '🎅', '⛄', '🎁', '❄️', '🔔', '🦌', '✨'],
    tag: { text: 'HOLLY ♥', bg: '#d63447', fg: '#ffffff', border: '#2d7a4f' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawSnowflake(ctx, x, y, sz * 0.48, '#7cc0ff')
        : drawSparkle(ctx, x, y, sz * 0.45, '#e9b949'),
  },
  'mickey-classic': {
    emojis: ['🐭', '🎀', '🧤', '❤️', '💛', '🖤', '⭐', '✨'],
    tag: { text: 'OH BOY!', bg: '#e02424', fg: '#ffd23f', border: '#171717' },
    charm: (ctx, x, y, sz, i) =>
      drawMickeySilhouette(ctx, x, y, sz * 0.95, '#171717', i % 2 === 1),
  },
  'hello-kitty': {
    emojis: ['🐱', '🎀', '🍓', '🍎', '💗', '🥛', '🌸', '✨'],
    tag: { text: 'KAWAII ♡', bg: '#ff3b7f', fg: '#ffffff', border: '#33222b' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawBow(ctx, x, y, sz * 0.9, '#ff3b7f', '#33222b')
        : drawHeart(ctx, x, y - sz * 0.2, sz * 0.65, '#ff77aa'),
  },
  'spongebob-fun': {
    emojis: ['🧽', '🍍', '⭐', '🦀', '🫧', '🍔', '🌊', '🐠'],
    tag: { text: "I'M READY!", bg: '#29a8e0', fg: '#ffffff', border: '#4a3200' },
    charm: (ctx, x, y, sz, i) =>
      drawFlowerCloud(ctx, x, y, sz * 0.9, ['#ff77aa', '#66d7ee', '#a6e22e', '#ff9f43'][i % 4]),
  },
  'doraemon-sky': {
    emojis: ['🔔', '🤖', '🐱', '🚁', '☁️', '🥞', '💙', '✨'],
    tag: { text: '4D POCKET', bg: '#e63946', fg: '#ffe066', border: '#ffffff' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawGoldBell(ctx, x, y, sz * 0.85)
        : drawCloud(ctx, x, y, sz * 0.85, 'rgba(255,255,255,0.92)'),
  },
  'pikachu-zap': {
    emojis: ['⚡', '💛', '🔥', '💥', '🌟', '❤️', '✨', '🎮'],
    tag: { text: 'PIKA ⚡', bg: '#e63946', fg: '#ffffff', border: '#2b2135' },
    charm: (ctx, x, y, sz) => drawBolt(ctx, x, y, sz * 0.9, '#e63946'),
  },
  'cinnamoroll-sky': {
    emojis: ['☁️', '🐶', '🩵', '🎀', '🧁', '🌸', '✨', '⭐'],
    tag: { text: 'FLUFFY ♡', bg: '#ffffff', fg: '#235280', border: '#54a6eb' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawCloud(ctx, x, y, sz * 0.9, '#ffffff')
        : drawSparkle(ctx, x, y, sz * 0.48, '#ffb8d2'),
  },
  'strawberry-milk': {
    emojis: ['🍓', '🥛', '🍰', '🩷', '🎀', '💌', '✨', '🌸'],
    tag: { text: '100% SWEET', bg: '#ff5c93', fg: '#ffffff', border: '#ffffff' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawStrawberry(ctx, x, y, sz * 0.9)
        : drawHeart(ctx, x, y - sz * 0.2, sz * 0.68, '#ff7aa8'),
  },
  'coquette-ribbon': {
    emojis: ['🎀', '🦢', '🩰', '🤍', '🌷', '🕯️', '💗', '✨'],
    tag: { text: 'XOXO 🎀', bg: '#ffdde9', fg: '#8d435f', border: '#b05b7b' },
    charm: (ctx, x, y, sz) => drawBow(ctx, x, y, sz * 0.85, '#ffb8d1', '#b05b7b'),
  },
  'y2k-chrome': {
    emojis: ['💿', '👾', '⚡', '🦋', '📱', '💜', '🌐', '✨'],
    tag: { text: 'Y2K.EXE', bg: '#231f4d', fg: '#89e9ff', border: '#635bff' },
    charm: (ctx, x, y, sz, i) =>
      drawSparkle(ctx, x, y, sz * 0.5, i % 2 === 0 ? '#635bff' : '#ffffff'),
  },
  'matcha-cream': {
    emojis: ['🍵', '🍡', '🌿', '🫧', '🤍', '🍀', '💚', '✨'],
    tag: { text: 'MATCHA ♡', bg: '#5f8f54', fg: '#ffffff', border: '#36582e' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawHeart(ctx, x, y - sz * 0.2, sz * 0.65, '#8cb880')
        : drawSparkle(ctx, x, y, sz * 0.45, '#5f8f54'),
  },
  'classic-film': {
    emojis: ['🎞️', '📷', '🎬', '🍿', '⭐', '🖤', '✨', '📽️'],
    tag: { text: 'ISO 400', bg: '#f5b041', fg: '#1c1a22', border: '#f8e9d2' },
    charm: (ctx, x, y, sz) => drawSparkle(ctx, x, y, sz * 0.42, '#f5b041'),
    skipSideRail: true,
  },
  'cloud-dream': {
    emojis: ['☁️', '🌈', '🌙', '⭐', '🫧', '🦋', '🩵', '✨'],
    tag: { text: 'DREAMY ☁️', bg: '#56a3eb', fg: '#ffffff', border: '#ffffff' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawCloud(ctx, x, y, sz * 0.85, '#ffffff')
        : drawSparkle(ctx, x, y, sz * 0.45, '#ffe066'),
  },
  'sunny-check': {
    emojis: ['🌼', '🐝', '🧺', '🍋', '☀️', '🌻', '💛', '✨'],
    tag: { text: 'SUNNY! 🌼', bg: '#e59a1a', fg: '#ffffff', border: '#7a4f06' },
    charm: (ctx, x, y, sz) => drawDaisy(ctx, x, y, sz * 0.9),
  },
  'daily-news': {
    emojis: ['📰', '☕', '✒️', '📸', '🗞️', '👓', '⭐', '✨'],
    tag: { text: 'EXTRA!', bg: '#23201e', fg: '#f4efe6', border: '#23201e' },
    charm: (ctx, x, y, sz) => drawSparkle(ctx, x, y, sz * 0.36, '#23201e'),
  },
  'midnight-berry': {
    emojis: ['🌙', '🪐', '✨', '🔮', '💫', '💜', '🌟', '🩷'],
    tag: { text: 'STARLIGHT', bg: '#ff8bd1', fg: '#241a3f', border: '#7ce7ff' },
    charm: (ctx, x, y, sz, i) =>
      drawSparkle(ctx, x, y, sz * 0.48, i % 2 === 0 ? '#ffe07a' : '#ff9ee0'),
  },
  'cherry-checker': {
    emojis: ['🍒', '🍨', '🥤', '🍟', '❤️', '🎀', '🍰', '✨'],
    tag: { text: 'CHERRY ♥', bg: '#d9264f', fg: '#ffffff', border: '#8d1131' },
    charm: (ctx, x, y, sz) => drawCherry(ctx, x, y, sz * 0.9),
  },
  'grape-soda': {
    emojis: ['🍇', '🫧', '🧃', '💜', '🍬', '🌟', '🦄', '✨'],
    tag: { text: 'FIZZY POP!', bg: '#8a52e5', fg: '#ffffff', border: '#ffffff' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawHeart(ctx, x, y - sz * 0.2, sz * 0.65, '#8a52e5')
        : drawSparkle(ctx, x, y, sz * 0.45, '#ffffff'),
  },
  'kawaii-bento': {
    emojis: ['🍑', '🍱', '🍙', '🌸', '🧡', '🐾', '🍡', '✨'],
    tag: { text: 'PEACHY ♡', bg: '#ef7650', fg: '#ffffff', border: '#8c3b20' },
    charm: (ctx, x, y, sz) => drawHeart(ctx, x, y - sz * 0.2, sz * 0.65, '#ef7650'),
  },
  'kraft-scrapbook': {
    emojis: ['📔', '📎', '🌻', '🍂', '💌', '🧸', '☕', '✨'],
    tag: { text: 'MEMORY', bg: '#7a5230', fg: '#fff4de', border: '#fff4de' },
    charm: (ctx, x, y, sz, i) =>
      i % 2 === 0
        ? drawHeart(ctx, x, y - sz * 0.2, sz * 0.6, '#d96b6b')
        : drawSparkle(ctx, x, y, sz * 0.42, '#fff4de'),
  },
  'seoul-minimal': {
    emojis: ['🤍', '🕊️', '🌷', '🎧', '☕', '🖤', '🫧', '✨'],
    tag: { text: 'SEOUL · 26', bg: '#2b2135', fg: '#fdfcfb', border: '#2b2135' },
    charm: (ctx, x, y, sz) => drawSparkle(ctx, x, y, sz * 0.38, '#2b2135'),
  },
  'custom-solid': {
    emojis: ['🎨', '✨', '💖', '🌈', '⭐', '🎀', '💫', '🥳'],
    tag: { text: 'CUSTOM ♡', bg: '#ffffff', fg: '#2b2135', border: '#2b2135' },
    charm: (ctx, x, y, sz, i) =>
      drawSparkle(ctx, x, y, sz * 0.45, i % 2 === 0 ? '#ffffff' : '#2b2135'),
  },
};

export function getFrameDecor(frameId) {
  return FRAME_DECOR[frameId] || FRAME_DECOR['custom-solid'];
}

function drawFrameForeground(ctx, layout, frame, resolvedColors) {
  const { width, height, headerHeight, footerHeight, slots } = layout;
  const decor = getFrameDecor(frame.id);
  const emojis = decor.emojis || ['✨', '💖', '🎀', '⭐'];
  const firstSlot = slots[0];
  const marginX = firstSlot ? Math.max(18, firstSlot.x * 0.48) : 24;
  const cornerX = frame.id === 'classic-film' ? 54 : 34;

  // 1. Left & right margin rail (alternating emojis & theme vector charms)
  if (!decor.skipSideRail && height > 700) {
    const startY = headerHeight + 55;
    const endY = height - footerHeight - 55;
    const railCount = height > 1300 ? 5 : 4;
    for (let i = 0; i < railCount; i++) {
      const yPos = startY + ((endY - startY) * (i + 0.5)) / railCount;
      const leftEmoji = emojis[i % emojis.length];
      const rightEmoji = emojis[(i + 3) % emojis.length];
      if (i % 2 === 0) {
        drawEmoji(ctx, leftEmoji, marginX, yPos, 24, -14);
        drawEmoji(ctx, rightEmoji, width - marginX, yPos, 24, 14);
      } else {
        decor.charm?.(ctx, marginX, yPos, 22, i);
        decor.charm?.(ctx, width - marginX, yPos, 22, i + 1);
      }
    }
  }

  // 2. Cute overlapping slot-corner emojis & mini charms (Purikura/Life4Cuts vibe)
  slots.forEach((slot, idx) => {
    const eTop = emojis[(idx * 2) % emojis.length];
    const eBottom = emojis[(idx * 2 + 1) % emojis.length];
    const even = idx % 2 === 0;
    const cornerSize = Math.min(30, Math.max(22, Math.round(slot.w * 0.075)));

    // Top corner charm/emoji hugging slot border
    if (even) {
      drawEmoji(ctx, eTop, slot.x + 6, slot.y + 4, cornerSize, -14);
      if (decor.charm) {
        decor.charm(ctx, slot.x + slot.w - 8, slot.y + 6, cornerSize * 0.9, idx);
      }
      drawEmoji(ctx, eBottom, slot.x + slot.w - 8, slot.y + slot.h - 6, cornerSize - 2, 12);
    } else {
      drawEmoji(ctx, eTop, slot.x + slot.w - 6, slot.y + 4, cornerSize, 14);
      if (decor.charm) {
        decor.charm(ctx, slot.x + 8, slot.y + 6, cornerSize * 0.9, idx);
      }
      drawEmoji(ctx, eBottom, slot.x + 8, slot.y + slot.h - 6, cornerSize - 2, -12);
    }
  });

  // 3. Center crossroads ornament on 2x2 / 2x3 / collage-3 grids
  if ((layout.id === 'grid-2x2' || layout.id === 'grid-2x3') && slots.length >= 4) {
    const midX = width / 2;
    const midY1 = slots[0].y + slots[0].h + (slots[2].y - (slots[0].y + slots[0].h)) / 2;
    drawEmoji(ctx, emojis[0], midX, midY1, 30, 0);
    if (layout.id === 'grid-2x3' && slots.length >= 6) {
      const midY2 = slots[2].y + slots[2].h + (slots[4].y - (slots[2].y + slots[2].h)) / 2;
      drawEmoji(ctx, emojis[2], midX, midY2, 30, 0);
    }
  } else if (layout.id === 'collage-3' && slots.length >= 3) {
    const midX = width / 2;
    const midY = slots[0].y + slots[0].h + (slots[1].y - (slots[0].y + slots[0].h)) / 2;
    drawEmoji(ctx, emojis[0], midX, midY, 30, 0);
  }

  // 4. Header & Footer corner emojis + cute theme pill tag
  if (headerHeight >= 110 && frame.id !== 'y2k-chrome' && frame.id !== 'daily-news') {
    drawEmoji(ctx, emojis[0], cornerX, 34, 28, -16);
    drawEmoji(ctx, emojis[1], width - cornerX, 34, 28, 16);
    if (width >= 860) {
      drawEmoji(ctx, emojis[4 % emojis.length], 116, headerHeight * 0.56, 26, -10);
      drawEmoji(ctx, emojis[5 % emojis.length], width - 116, headerHeight * 0.56, 26, 10);
    }
  } else if (frame.id === 'y2k-chrome' && headerHeight >= 110) {
    drawEmoji(ctx, '💿', 46, 110, 26, -12);
    drawEmoji(ctx, '👾', width - 46, 110, 26, 12);
  }

  // Footer side emojis & tilted cute badge tag
  if (frame.id !== 'daily-news') {
    const fTop = height - footerHeight + 28;
    const fBot = height - 34;
    drawEmoji(ctx, emojis[2 % emojis.length], cornerX, fBot, 26, -14);
    drawEmoji(ctx, emojis[3 % emojis.length], width - cornerX, fBot, 26, 14);
    if (decor.tag) {
      const tagBg = frame.id === 'custom-solid' ? resolvedColors.accent : decor.tag.bg;
      const tagFg = frame.id === 'custom-solid' ? '#ffffff' : decor.tag.fg;
      const tagX = layout.id === 'wide-4' ? width - 118 : width - 78;
      const tagY = layout.id === 'wide-4' ? height - footerHeight * 0.5 : fTop;
      drawPillTag(ctx, decor.tag.text, tagX, tagY, tagBg, tagFg, decor.tag.border, 7);
    }
    if (width >= 860) {
      drawEmoji(ctx, emojis[6 % emojis.length], 96, height - footerHeight * 0.45, 26, -8);
      if (layout.id === 'wide-4') {
        drawEmoji(ctx, emojis[7 % emojis.length], width - 220, height - footerHeight * 0.45, 24, 8);
      }
    }
  } else {
    // Donad Times newspaper corner emoji accents
    drawEmoji(ctx, '📰', 42, 46, 26, -10);
    drawEmoji(ctx, '☕', width - 42, 46, 26, 10);
  }
}

export function formatCuteDate(date = new Date()) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}.${m}.${y}`;
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Renders the full photobooth composition onto a canvas.
 * Returns { width, height } of the canvas.
 */
export async function renderPhotoboothCanvas(canvas, options) {
  const {
    layoutId,
    frameId,
    filterId,
    photos = [], // array of dataURL/objectURL or HTMLImageElement
    stickers = [],
    caption = '',
    dateText = '',
    showDate = true,
    showWatermark = true,
    customColors = null,
    bgMode = 'frame',
    scale = 1,
    drawPlaceholders = true,
  } = options;

  const layout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];
  const frame = FRAMES.find((f) => f.id === frameId) || FRAMES[0];
  const filter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];

  const targetW = Math.round(layout.width * scale);
  const targetH = Math.round(layout.height * scale);
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, layout.width, layout.height);

  // 1. Background & theme ornaments
  const resolvedColors = drawFrameBackground(ctx, layout, frame, customColors);

  // 2. Photos in each slot
  const loadedImages = await Promise.all(
    layout.slots.map(async (_, idx) => {
      const item = photos[idx];
      if (!item) return null;
      if (item instanceof HTMLImageElement) return item;
      try {
        return await loadImage(item);
      } catch {
        return null;
      }
    })
  );

  // Pre-compute cached person segmentation masks when bgMode is 'frame' or 'blur'
  const slotMasks =
    bgMode !== 'original'
      ? await Promise.all(
          loadedImages.map((img, idx) =>
            img ? getCachedPersonMask(img, typeof photos[idx] === 'string' ? photos[idx] : null) : null
          )
        )
      : [];

  layout.slots.forEach((slot, idx) => {
    const img = loadedImages[idx];
    const maskCanvas = slotMasks[idx] || null;
    const r = frame.id === 'daily-news' || frame.id === 'classic-film' ? 8 : layout.slotRadius;

    // Subtle soft shadow behind polaroid/kraft slots
    if (frame.id === 'kraft-scrapbook' || layout.id === 'polaroid-1') {
      ctx.save();
      ctx.fillStyle = 'rgba(43, 33, 53, 0.14)';
      roundRect(ctx, slot.x + 4, slot.y + 6, slot.w, slot.h, r);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, r);
    ctx.clip();

    if (img) {
      if (bgMode !== 'original' && maskCanvas) {
        drawSegmentedSlotImage(ctx, img, maskCanvas, slot, frame, filter, bgMode, customColors, scale);
      } else {
        drawCoverImage(ctx, img, slot.x, slot.y, slot.w, slot.h, filter, false);
      }
    } else if (drawPlaceholders) {
      drawSlotBackground(ctx, frame, slot.x, slot.y, slot.w, slot.h, customColors);
      // Cute placeholder indicator
      ctx.fillStyle = resolvedColors.textColor;
      ctx.globalAlpha = 0.28;
      ctx.font = '700 48px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`0${idx + 1}`, slot.x + slot.w / 2, slot.y + slot.h / 2 - 14);
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Ketuk untuk foto', slot.x + slot.w / 2, slot.y + slot.h / 2 + 26);
    } else {
      drawSlotBackground(ctx, frame, slot.x, slot.y, slot.w, slot.h, customColors);
    }
    ctx.restore();

    // Slot border
    ctx.save();
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, r);
    ctx.strokeStyle = frame.id === 'custom-solid' ? resolvedColors.accent : frame.slotBorder;
    ctx.lineWidth =
      frame.id === 'y2k-chrome' ||
      frame.id === 'cherry-checker' ||
      frame.id === 'mickey-classic' ||
      frame.id === 'pikachu-zap'
        ? 4
        : frame.id === 'kraft-scrapbook'
          ? 8
          : 3;
    ctx.stroke();
    ctx.restore();
  });

  // 3. Header & Footer text
  drawHeaderAndFooter(
    ctx,
    layout,
    frame,
    { caption, dateText, showDate, showWatermark },
    resolvedColors
  );

  // 4. Foreground frame decorations & theme emojis
  drawFrameForeground(ctx, layout, frame, resolvedColors);

  // 5. Placed stickers (normalized x,y in 0..1 relative to layout)
  stickers.forEach((sticker) => {
    ctx.save();
    ctx.translate(sticker.x * layout.width, sticker.y * layout.height);
    ctx.rotate(((sticker.rotation || 0) * Math.PI) / 180);
    const s = sticker.scale || 1;
    ctx.scale(sticker.flipX ? -s : s, s);
    if (sticker.type === 'badge') {
      drawBadgeSticker(ctx, sticker);
    } else {
      ctx.font = '86px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(43, 33, 53, 0.16)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillText(sticker.value, 0, 4);
    }
    ctx.restore();
  });

  return { width: targetW, height: targetH };
}

/**
 * Generates a high-resolution downloadable Blob (PNG or JPG).
 */
export async function exportPhotoboothBlob(options, { scale = 2, format = 'image/png', quality = 0.94 } = {}) {
  const offscreen = document.createElement('canvas');
  const dims = await renderPhotoboothCanvas(offscreen, {
    ...options,
    scale,
    drawPlaceholders: false,
  });

  return new Promise((resolve, reject) => {
    offscreen.toBlob(
      (blob) => {
        if (!blob) return reject(new Error('Gagal membuat file gambar'));
        resolve({ blob, width: dims.width, height: dims.height });
      },
      format,
      format === 'image/jpeg' ? quality : undefined
    );
  });
}
