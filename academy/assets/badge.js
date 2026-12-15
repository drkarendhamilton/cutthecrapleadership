/* Course completion badge, drawn on a canvas so it can be downloaded as a PNG
   (for LinkedIn, email signatures, résumés). Brand colors and fonts; logo with ™.
   Needs Cormorant Garamond + Jost loaded on the page. */
const C = { espresso: '#2A211B', ivory: '#FBF7F1', satin: '#F4ECE0', camel: '#A8703F', camelDark: '#8A5A31', gold: '#C49A5E', sand: '#DCC3A6' };

// "Cut the CRAP Essentials: The Job Is Subtraction" -> "Cut the CRAP Essentials"
export const shortTitle = (t) => String(t || '').split(/[:—–]| - /)[0].trim();

function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  if (lines.length === 2) { // balance two lines so no single word is left alone
    let best = lines, bw = Infinity;
    for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); const w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (w < bw) { bw = w; best = [a, b]; } }
    return best;
  }
  return lines;
}

// Text along the bottom of a circle, reading left to right.
function arcTextBottom(ctx, text, cx, cy, r, spacing) {
  const chars = [...text]; const widths = chars.map(ch => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0) - spacing; let a = Math.PI / 2 + total / r / 2;
  chars.forEach((ch, i) => {
    const w = widths[i] - spacing, mid = a - w / 2 / r; ctx.save(); ctx.translate(cx + r * Math.cos(mid), cy + r * Math.sin(mid));
    ctx.rotate(mid - Math.PI / 2); ctx.fillText(ch, -w / 2, 0); ctx.restore(); a -= widths[i] / r;
  });
}
function arcText(ctx, text, cx, cy, r, centerAngle, spacing) {
  const chars = [...text]; const widths = chars.map(ch => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0) - spacing; let a = centerAngle - total / r / 2;
  chars.forEach((ch, i) => {
    const w = widths[i] - spacing; ctx.save(); ctx.translate(cx + r * Math.cos(a + w / 2 / r), cy + r * Math.sin(a + w / 2 / r));
    ctx.rotate(a + w / 2 / r + Math.PI / 2); ctx.fillText(ch, -w / 2, 0); ctx.restore(); a += widths[i] / r;
  });
}

/* Draws the badge. logoSrc: path to logo-3d.png. Returns the canvas. */
export async function drawBadge(canvas, { title, year, logoSrc = '../logo-3d.png' }) {
  const S = 1000; canvas.width = S; canvas.height = S; const ctx = canvas.getContext('2d');
  // Canvas text doesn't trigger web-font loading on its own, so load the brand fonts first.
  try { await Promise.all(['600 66px "Cormorant Garamond"', 'italic 500 34px "Cormorant Garamond"', '500 30px Jost'].map(f => document.fonts.load(f))); } catch {}
  const cx = S / 2, cy = S / 2;
  ctx.clearRect(0, 0, S, S);
  // medallion
  const g = ctx.createRadialGradient(cx, cy - 120, 60, cx, cy, 480); g.addColorStop(0, C.ivory); g.addColorStop(1, C.satin);
  ctx.beginPath(); ctx.arc(cx, cy, 490, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  // gold rings
  const gold = ctx.createLinearGradient(0, 0, S, S); gold.addColorStop(0, '#E3C48F'); gold.addColorStop(.5, C.gold); gold.addColorStop(1, C.camel);
  ctx.strokeStyle = gold; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, 478, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 440, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = C.sand; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 340, 0, Math.PI * 2); ctx.stroke();
  // ring text
  ctx.fillStyle = C.camelDark; ctx.font = '500 34px Jost, Arial, sans-serif';
  arcText(ctx, 'CUT THE CRAP LEADERSHIP™ ACADEMY', cx, cy, 392, -Math.PI / 2, 7);
  ctx.font = '500 30px Jost, Arial, sans-serif'; arcTextBottom(ctx, 'CUTTHECRAPLEADERSHIP.COM', cx, cy, 418, 7);
  // little gold diamonds at 9 and 3 o'clock
  ctx.fillStyle = C.gold; [[cx - 392, cy], [cx + 392, cy]].forEach(([x, y]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore(); });
  // logo
  try { const logo = await loadImg(logoSrc); const w = 470, h = w * logo.height / logo.width; ctx.drawImage(logo, cx - w / 2, 240, w, h); } catch {}
  // kicker
  ctx.textAlign = 'center'; ctx.fillStyle = C.camel; ctx.font = '500 26px Jost, Arial, sans-serif';
  ctx.letterSpacing = '9px'; ctx.fillText('CERTIFIED COMPLETION', cx + 4, 425); ctx.letterSpacing = '0px';
  // course title
  ctx.fillStyle = C.espresso; let size = 66; ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
  let lines = wrap(ctx, shortTitle(title), 540);
  while ((lines.length > 2 || lines.some(l => ctx.measureText(l).width > 540)) && size > 42) { size -= 4; ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`; lines = wrap(ctx, shortTitle(title), 540); }
  const lh = size * 1.1, top = 545 - (lines.length - 1) * lh / 2 + size * 0.3;
  lines.forEach((l, i) => ctx.fillText(l, cx, top + i * lh));
  // rule + year
  const ry = Math.max(top + (lines.length - 1) * lh + 50, 660);
  ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 90, ry); ctx.lineTo(cx + 90, ry); ctx.stroke();
  ctx.fillStyle = C.camelDark; ctx.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif'; ctx.fillText(String(year || new Date().getFullYear()), cx, ry + 48);
  return canvas;
}
