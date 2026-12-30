// Draws a cohesive studio backdrop inside a photo slot (or live camera frame)
// so when the person's background is removed, the backdrop matches the selected frame!

function drawSoftBokeh(ctx, x, y, w, h, colors, count = 14) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const bx = x + (((i * 97 + 23) % 100) / 100) * w;
    const by = y + (((i * 151 + 17) % 100) / 100) * h;
    const br = Math.min(w, h) * (0.045 + (i % 4) * 0.025);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSlotSparkle(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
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

function drawSlotHeart(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 24, size / 24);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.bezierCurveTo(-12, -6, -24, 6, 0, 22);
  ctx.bezierCurveTo(24, 6, 12, -6, 0, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSlotCloud(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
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

function drawGradientBackdrop(ctx, x, y, w, h, topColor, bottomColor) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

function drawStudioSpotlight(ctx, x, y, w, h, innerColor, outerColor) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.44;
  const r = Math.max(w, h) * 0.72;
  const grad = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

export function drawSlotBackground(ctx, frame, x, y, w, h, customColors = null) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const unit = Math.min(w, h);

  switch (frame.id) {
    // === PERAYAAN / CELEBRATION ===
    case 'birthday-party': {
      drawGradientBackdrop(ctx, x, y, w, h, '#fff7e8', '#ffd9ec');
      drawSoftBokeh(ctx, x, y, w, h, [
        'rgba(255, 93, 158, 0.2)',
        'rgba(255, 209, 102, 0.28)',
        'rgba(114, 207, 255, 0.22)',
        'rgba(170, 140, 255, 0.2)',
      ], 18);
      // Bunting accent in upper corners
      const colors = ['#ff5d9e', '#ffd166', '#69dbaf', '#9b8cff'];
      for (let i = 0; i < 12; i++) {
        const sx = x + ((i * 79 + 18) % 94) * 0.01 * w;
        const sy = y + ((i * 131 + 12) % 88) * 0.01 * h;
        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.55;
        ctx.fillRect(sx, sy, unit * 0.025, unit * 0.012);
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'new-year-eve': {
      drawGradientBackdrop(ctx, x, y, w, h, '#0b1028', '#222b5e');
      drawSoftBokeh(ctx, x, y, w, h, [
        'rgba(255, 209, 102, 0.24)',
        'rgba(255, 133, 179, 0.16)',
        'rgba(124, 231, 255, 0.16)',
      ], 16);
      for (let i = 0; i < 16; i++) {
        const sx = x + (((i * 83 + 15) % 92) + 4) * 0.01 * w;
        const sy = y + (((i * 137 + 11) % 86) + 5) * 0.01 * h;
        drawSlotSparkle(ctx, sx, sy, unit * (i % 3 === 0 ? 0.028 : 0.016), '#ffd166');
      }
      break;
    }

    case 'anniversary-love': {
      drawStudioSpotlight(ctx, x, y, w, h, '#fff7fa', '#ffd4e2');
      for (let i = 0; i < 14; i++) {
        const hx = x + (((i * 89 + 12) % 90) + 5) * 0.01 * w;
        const hy = y + (((i * 149 + 18) % 86) + 5) * 0.01 * h;
        drawSlotHeart(ctx, hx, hy, unit * (0.04 + (i % 3) * 0.015), 'rgba(224, 83, 120, 0.18)');
      }
      break;
    }

    case 'graduation-day': {
      drawStudioSpotlight(ctx, x, y, w, h, '#ffffff', '#d8e4f8');
      for (let i = 0; i < 14; i++) {
        const sx = x + (((i * 93 + 17) % 92) + 4) * 0.01 * w;
        const sy = y + (((i * 143 + 15) % 88) + 4) * 0.01 * h;
        drawSlotSparkle(ctx, sx, sy, unit * 0.024, 'rgba(233, 185, 73, 0.45)');
      }
      break;
    }

    case 'eid-mubarak': {
      drawGradientBackdrop(ctx, x, y, w, h, '#f2fbf5', '#c8e8d4');
      // Soft golden arch glow behind subject
      ctx.strokeStyle = 'rgba(214, 170, 71, 0.35)';
      ctx.lineWidth = Math.max(2, unit * 0.008);
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.55, unit * 0.44, Math.PI, 0);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const sx = x + (((i * 97 + 19) % 90) + 5) * 0.01 * w;
        const sy = y + (((i * 139 + 14) % 82) + 6) * 0.01 * h;
        drawSlotSparkle(ctx, sx, sy, unit * 0.022, 'rgba(214, 170, 71, 0.55)');
      }
      break;
    }

    case 'christmas-joy': {
      drawGradientBackdrop(ctx, x, y, w, h, '#fff6eb', '#ffdce0');
      drawSoftBokeh(ctx, x, y, w, h, [
        'rgba(214, 52, 71, 0.14)',
        'rgba(45, 122, 79, 0.14)',
        'rgba(255, 215, 115, 0.28)',
      ], 16);
      for (let i = 0; i < 18; i++) {
        const fx = x + (((i * 73 + 11) % 94) + 3) * 0.01 * w;
        const fy = y + (((i * 127 + 9) % 92) + 4) * 0.01 * h;
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        ctx.beginPath();
        ctx.arc(fx, fy, unit * 0.012, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    // === KARTUN / CARTOON ===
    case 'mickey-classic': {
      drawStudioSpotlight(ctx, x, y, w, h, '#fff8eb', '#ffd9d9');
      // Subtle Mickey head pattern
      ctx.fillStyle = 'rgba(23, 23, 23, 0.07)';
      const step = unit * 0.26;
      for (let py = y + step * 0.4; py < y + h; py += step) {
        for (let px = x + step * 0.4; px < x + w; px += step) {
          const r = unit * 0.032;
          ctx.beginPath();
          ctx.arc(px, py + r * 0.25, r, 0, Math.PI * 2);
          ctx.arc(px - r * 0.85, py - r * 0.65, r * 0.6, 0, Math.PI * 2);
          ctx.arc(px + r * 0.85, py - r * 0.65, r * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'hello-kitty': {
      drawGradientBackdrop(ctx, x, y, w, h, '#fff5f9', '#ffd4e6');
      // Polka dots
      ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
      const step = unit * 0.18;
      for (let row = 0; row * step < h + step; row++) {
        for (let col = 0; col * step < w + step; col++) {
          ctx.beginPath();
          ctx.arc(x + col * step + (row % 2 ? step * 0.5 : 0), y + row * step, unit * 0.024, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawSlotHeart(ctx, x + w * 0.14, y + h * 0.16, unit * 0.055, 'rgba(255, 59, 127, 0.22)');
      drawSlotHeart(ctx, x + w * 0.85, y + h * 0.18, unit * 0.05, 'rgba(255, 59, 127, 0.22)');
      break;
    }

    case 'spongebob-fun': {
      // Bikini Bottom ocean blue gradient + sunlight rays + bubbles + flowers
      drawGradientBackdrop(ctx, x, y, w, h, '#6be0ff', '#1ea3e8');
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let i = 0; i < 4; i++) {
        const rx = x + w * (0.12 + i * 0.24);
        ctx.beginPath();
        ctx.moveTo(rx, y);
        ctx.lineTo(rx + w * 0.12, y);
        ctx.lineTo(rx + w * 0.25, y + h);
        ctx.lineTo(rx + w * 0.04, y + h);
        ctx.closePath();
        ctx.fill();
      }
      // Bubbles
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = Math.max(1.5, unit * 0.005);
      for (let i = 0; i < 14; i++) {
        const bx = x + (((i * 89 + 14) % 90) + 5) * 0.01 * w;
        const by = y + (((i * 137 + 12) % 88) + 6) * 0.01 * h;
        const br = unit * (0.018 + (i % 3) * 0.012);
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'doraemon-sky': {
      drawGradientBackdrop(ctx, x, y, w, h, '#7fd0ff', '#e4f5ff');
      drawSlotCloud(ctx, x + w * 0.18, y + h * 0.22, unit * 0.24, 'rgba(255,255,255,0.86)');
      drawSlotCloud(ctx, x + w * 0.82, y + h * 0.18, unit * 0.22, 'rgba(255,255,255,0.86)');
      drawSlotCloud(ctx, x + w * 0.22, y + h * 0.82, unit * 0.18, 'rgba(255,255,255,0.72)');
      drawSlotCloud(ctx, x + w * 0.8, y + h * 0.78, unit * 0.2, 'rgba(255,255,255,0.75)');
      break;
    }

    case 'pikachu-zap': {
      drawStudioSpotlight(ctx, x, y, w, h, '#fff9bd', '#ffe247');
      drawSoftBokeh(ctx, x, y, w, h, ['rgba(255,255,255,0.45)', 'rgba(230, 57, 70, 0.14)'], 12);
      break;
    }

    case 'cinnamoroll-sky': {
      drawGradientBackdrop(ctx, x, y, w, h, '#cdeaff', '#ffe6f3');
      drawSlotCloud(ctx, x + w * 0.16, y + h * 0.2, unit * 0.24, 'rgba(255,255,255,0.9)');
      drawSlotCloud(ctx, x + w * 0.82, y + h * 0.26, unit * 0.22, 'rgba(255,255,255,0.9)');
      drawSlotSparkle(ctx, x + w * 0.5, y + h * 0.12, unit * 0.028, '#ffd166');
      break;
    }

    // === EXISTING FRAMES ===
    case 'strawberry-milk': {
      drawGradientBackdrop(ctx, x, y, w, h, '#fff3f8', '#ffd9e8');
      drawSoftBokeh(ctx, x, y, w, h, ['rgba(255,255,255,0.7)', 'rgba(255, 130, 175, 0.22)'], 14);
      break;
    }

    case 'coquette-ribbon': {
      drawStudioSpotlight(ctx, x, y, w, h, '#ffffff', '#ffe4ef');
      drawSoftBokeh(ctx, x, y, w, h, ['rgba(240, 141, 176, 0.16)', 'rgba(255,255,255,0.7)'], 12);
      break;
    }

    case 'y2k-chrome': {
      drawGradientBackdrop(ctx, x, y, w, h, '#d7ceff', '#bdf2ff');
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1;
      const gStep = unit * 0.12;
      for (let gx = x; gx < x + w; gx += gStep) {
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + h);
        ctx.stroke();
      }
      for (let gy = y; gy < y + h; gy += gStep) {
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + w, gy);
        ctx.stroke();
      }
      break;
    }

    case 'matcha-cream': {
      drawStudioSpotlight(ctx, x, y, w, h, '#f9fdf6', '#d4e8c7');
      break;
    }

    case 'classic-film': {
      drawStudioSpotlight(ctx, x, y, w, h, '#3d3748', '#1d1a24');
      break;
    }

    case 'cloud-dream': {
      drawGradientBackdrop(ctx, x, y, w, h, '#bfe4ff', '#ffe2f2');
      drawSlotCloud(ctx, x + w * 0.2, y + h * 0.22, unit * 0.24, 'rgba(255,255,255,0.85)');
      drawSlotCloud(ctx, x + w * 0.82, y + h * 0.28, unit * 0.2, 'rgba(255,255,255,0.85)');
      break;
    }

    case 'sunny-check': {
      drawStudioSpotlight(ctx, x, y, w, h, '#fffdf0', '#ffe699');
      break;
    }

    case 'daily-news': {
      drawStudioSpotlight(ctx, x, y, w, h, '#f8f4ec', '#e3dac8');
      break;
    }

    case 'midnight-berry': {
      drawGradientBackdrop(ctx, x, y, w, h, '#241842', '#3a225d');
      for (let i = 0; i < 16; i++) {
        const sx = x + (((i * 89 + 19) % 92) + 4) * 0.01 * w;
        const sy = y + (((i * 141 + 17) % 88) + 4) * 0.01 * h;
        drawSlotSparkle(ctx, sx, sy, unit * 0.022, i % 2 === 0 ? '#ffe07a' : '#ff9ee0');
      }
      break;
    }

    case 'cherry-checker': {
      drawStudioSpotlight(ctx, x, y, w, h, '#fff8f0', '#ffd6df');
      break;
    }

    case 'grape-soda': {
      drawGradientBackdrop(ctx, x, y, w, h, '#f2e6ff', '#d8bfff');
      drawSoftBokeh(ctx, x, y, w, h, ['rgba(255,255,255,0.55)', 'rgba(138,82,229,0.14)'], 14);
      break;
    }

    case 'kawaii-bento': {
      drawStudioSpotlight(ctx, x, y, w, h, '#fff7f2', '#ffd6be');
      break;
    }

    case 'kraft-scrapbook': {
      drawStudioSpotlight(ctx, x, y, w, h, '#f7ebd9', '#dec39e');
      break;
    }

    case 'seoul-minimal': {
      drawStudioSpotlight(ctx, x, y, w, h, '#f7f5f3', '#e2dcd6');
      break;
    }

    case 'custom-solid': {
      const bg = customColors?.bg || frame.bg;
      const accent = customColors?.accent || frame.accent;
      drawStudioSpotlight(ctx, x, y, w, h, '#ffffff', bg);
      drawSoftBokeh(ctx, x, y, w, h, [accent + '28', 'rgba(255,255,255,0.45)'], 12);
      break;
    }

    default: {
      drawStudioSpotlight(ctx, x, y, w, h, '#ffffff', frame.bg || '#ffe5ee');
      break;
    }
  }

  ctx.restore();
}
