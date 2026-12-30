import { FILTERS } from '../data/filters';
import { FRAMES } from '../data/frames';
import { LAYOUTS } from '../data/layouts';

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

function drawFrameBackground(ctx, layout, frame, customColors) {
  const { width, height } = layout;
  const bg = frame.id === 'custom-solid' && customColors?.bg ? customColors.bg : frame.bg;
  const accent = frame.id === 'custom-solid' && customColors?.accent ? customColors.accent : frame.accent;
  const textColor = frame.id === 'custom-solid' && customColors?.text ? customColors.text : frame.textColor;

  // Base fill
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  switch (frame.id) {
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

// Draws an image with object-fit: cover semantics + filter inside a rounded slot
function drawCoverImage(ctx, img, x, y, w, h, filterObj, mirror = false) {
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

  // Subtle color-wash tint overlay matching CSS filter aesthetic
  if (filterObj?.overlay) {
    ctx.save();
    ctx.globalCompositeOperation = filterObj.overlay.mode || 'soft-light';
    ctx.fillStyle = filterObj.overlay.color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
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
      ctx.fillText('THE MOCHI TIMES', width / 2, 66);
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
      ctx.fillText('♡ MochiBooth', width / 2, height - 30);
    }
  } else if (isNews) {
    ctx.textAlign = 'left';
    ctx.fillStyle = textColor;
    ctx.font = 'italic 700 30px "Playfair Display", serif';
    ctx.fillText(meta.caption?.trim() || 'Cutest day ever captured!', 46, footerCenterY - 12);
    ctx.font = '700 14px "Space Mono", monospace';
    ctx.fillText(`${dateText || 'TODAY'}  ·  MOCHIBOOTH PRESS`, 46, footerCenterY + 26);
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
      ctx.fillText('✦ MochiBooth ✦', width / 2, dateText ? footerCenterY + 22 : footerCenterY);
    } else if (!dateText) {
      ctx.fillStyle = textColor;
      ctx.font = '700 22px "Fredoka", sans-serif';
      ctx.fillText(frame.subDefault, width / 2, footerCenterY);
    }
  }
  ctx.restore();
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

  layout.slots.forEach((slot, idx) => {
    const img = loadedImages[idx];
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
      drawCoverImage(ctx, img, slot.x, slot.y, slot.w, slot.h, filter, false);
    } else if (drawPlaceholders) {
      ctx.fillStyle = frame.slotBg;
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      // Cute placeholder indicator
      ctx.fillStyle = resolvedColors.accent;
      ctx.globalAlpha = 0.28;
      ctx.font = '700 48px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`0${idx + 1}`, slot.x + slot.w / 2, slot.y + slot.h / 2 - 14);
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Ketuk untuk foto', slot.x + slot.w / 2, slot.y + slot.h / 2 + 26);
    } else {
      ctx.fillStyle = frame.slotBg;
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    }
    ctx.restore();

    // Slot border
    ctx.save();
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, r);
    ctx.strokeStyle = frame.id === 'custom-solid' ? resolvedColors.accent : frame.slotBorder;
    ctx.lineWidth = frame.id === 'y2k-chrome' || frame.id === 'cherry-checker' ? 4 : frame.id === 'kraft-scrapbook' ? 8 : 3;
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

  // 4. Placed stickers (normalized x,y in 0..1 relative to layout)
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
