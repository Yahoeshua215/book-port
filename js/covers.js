// Procedural book-cover and spine artwork, drawn to canvas and used as
// Three.js textures. Each project gets a unique motif keyed off its data.

const COVER_W = 640;
const COVER_H = 960;
const SPINE_W = 180;
const SPINE_H = 960;

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ---------- motifs ---------- */

function motifBranching(ctx, W, H, p) {
  ctx.strokeStyle = p.accents[1];
  ctx.fillStyle = p.accents[1];
  ctx.lineWidth = 7;
  ctx.lineCap = "round";

  const baseX = W * 0.5;
  const baseY = H * 0.82;
  const midY = H * 0.6;

  // trunk
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(baseX, midY);
  ctx.stroke();

  const tips = [];
  const level1 = [
    { x: W * 0.3, y: H * 0.44 },
    { x: W * 0.7, y: H * 0.44 },
  ];
  for (const b of level1) {
    ctx.beginPath();
    ctx.moveTo(baseX, midY);
    ctx.bezierCurveTo(baseX, midY - 60, b.x, b.y + 70, b.x, b.y);
    ctx.stroke();
    const spread = W * 0.11;
    for (const dx of [-spread, spread]) {
      const tip = { x: b.x + dx, y: H * 0.29 };
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.bezierCurveTo(b.x, b.y - 45, tip.x, tip.y + 55, tip.x, tip.y);
      ctx.stroke();
      tips.push(tip);
    }
  }

  // split nodes
  ctx.fillStyle = p.accent;
  for (const n of [{ x: baseX, y: midY }, ...level1]) {
    ctx.beginPath();
    ctx.arc(n.x, n.y, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // leaf tips as open rings
  ctx.lineWidth = 6;
  ctx.strokeStyle = p.accent;
  for (const t of tips) {
    ctx.beginPath();
    ctx.arc(t.x, t.y, 15, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function motifIndex(ctx, W, H, p) {
  const cols = 6;
  const rows = 5;
  const cell = W * 0.093;
  const gap = cell * 0.55;
  const gridW = cols * cell + (cols - 1) * gap;
  const x0 = (W - gridW) / 2;
  const y0 = H * 0.34;

  // deterministic fill pattern
  const filled = new Set([1, 4, 8, 9, 13, 16, 20, 22, 27, 30, 33, 38, 40]);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const x = x0 + c * (cell + gap);
      const y = y0 + r * (cell + gap);
      if (filled.has(i)) {
        ctx.fillStyle = p.accents[0];
        ctx.fillRect(x, y, cell, cell);
      } else {
        ctx.strokeStyle = p.accents[0];
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
      }
    }
  }

  // one highlighted cell with a ring — the "found" event
  const hx = x0 + 3 * (cell + gap) + cell / 2;
  const hy = y0 + 3 * (cell + gap) + cell / 2;
  ctx.strokeStyle = p.accents[1];
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(hx, hy, cell * 1.15, 0, Math.PI * 2);
  ctx.stroke();
}

function motifStrata(ctx, W, H, p) {
  // stacked version layers
  const layers = [
    { w: 0.62, off: 0.0, a: 0.95 },
    { w: 0.5, off: -0.06, a: 0.55 },
    { w: 0.68, off: 0.04, a: 0.75 },
    { w: 0.46, off: -0.02, a: 0.45 },
    { w: 0.58, off: 0.06, a: 0.85 },
    { w: 0.52, off: -0.05, a: 0.55 },
  ];
  const bandH = H * 0.045;
  const gap = bandH * 0.75;
  const totalH = layers.length * bandH + (layers.length - 1) * gap;
  const y0 = H * 0.52 - totalH / 2;

  layers.forEach((l, i) => {
    const bw = W * l.w;
    const x = (W - bw) / 2 + W * l.off;
    const y = y0 + i * (bandH + gap);
    ctx.globalAlpha = l.a;
    ctx.fillStyle = p.accents[1];
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bandH, bandH / 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // timeline dots on the right
  const tx = W * 0.84;
  ctx.strokeStyle = p.accents[0];
  ctx.lineWidth = 3;
  ctx.setLineDash([2, 10]);
  ctx.beginPath();
  ctx.moveTo(tx, y0 - 10);
  ctx.lineTo(tx, y0 + totalH + 10);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = p.accents[0];
  for (const fy of [0.12, 0.5]) {
    ctx.beginPath();
    ctx.arc(tx, y0 + totalH * fy, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // restore point ring
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(tx, y0 + totalH * 0.88, 13, 0, Math.PI * 2);
  ctx.stroke();
}

function motifComposer(ctx, W, H, p) {
  // abstract paper plane built from three facets
  const cx = W * 0.5;
  const cy = H * 0.48;
  const s = W * 0.3;

  ctx.lineJoin = "round";

  // dotted flight path
  ctx.strokeStyle = p.accents[0];
  ctx.lineWidth = 4;
  ctx.setLineDash([3, 14]);
  ctx.beginPath();
  ctx.moveTo(W * 0.12, H * 0.68);
  ctx.bezierCurveTo(W * 0.25, H * 0.75, W * 0.4, H * 0.62, cx - s * 0.5, cy + s * 0.32);
  ctx.stroke();
  ctx.setLineDash([]);

  // upper wing
  ctx.fillStyle = p.accents[0];
  ctx.beginPath();
  ctx.moveTo(cx + s, cy - s * 0.55);
  ctx.lineTo(cx - s * 0.75, cy + s * 0.05);
  ctx.lineTo(cx - s * 0.1, cy + s * 0.18);
  ctx.closePath();
  ctx.fill();

  // lower wing (darker facet)
  ctx.fillStyle = p.accents[1];
  ctx.beginPath();
  ctx.moveTo(cx + s, cy - s * 0.55);
  ctx.lineTo(cx - s * 0.1, cy + s * 0.18);
  ctx.lineTo(cx + s * 0.05, cy + s * 0.52);
  ctx.closePath();
  ctx.fill();

  // keel outline
  ctx.strokeStyle = p.accents[0];
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx + s, cy - s * 0.55);
  ctx.lineTo(cx - s * 0.28, cy + s * 0.4);
  ctx.lineTo(cx - s * 0.1, cy + s * 0.18);
  ctx.stroke();
}

function motifSystem(ctx, W, H, p) {
  const s = W * 0.155;
  const gx = W * 0.5;
  const gy = H * 0.47;
  const off = s * 1.55;
  const [red, gold, sage, blue] = p.accents;

  // circle
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.arc(gx - off + s * 0.5 - s * 0.5, gy - off + s * 0.5, s * 0.62, 0, Math.PI * 2);
  ctx.fill();

  // square
  ctx.fillStyle = gold;
  ctx.fillRect(gx + off - s * 1.1, gy - off - s * 0.12, s * 1.24, s * 1.24);

  // triangle
  ctx.fillStyle = sage;
  ctx.beginPath();
  ctx.moveTo(gx - off - s * 0.62, gy + off + s * 0.62);
  ctx.lineTo(gx - off + s * 0.62, gy + off + s * 0.62);
  ctx.lineTo(gx - off, gy + off - s * 0.62);
  ctx.closePath();
  ctx.fill();

  // half-circle
  ctx.fillStyle = blue;
  ctx.beginPath();
  ctx.arc(gx + off - s * 0.48, gy + off + s * 0.62, s * 0.62, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
}

const MOTIFS = {
  branching: motifBranching,
  index: motifIndex,
  strata: motifStrata,
  composer: motifComposer,
  system: motifSystem,
};

/* ---------- cover / spine ---------- */

export function drawCover(project) {
  const canvas = makeCanvas(COVER_W, COVER_H);
  const ctx = canvas.getContext("2d");
  const p = project.palette;
  const W = COVER_W;
  const H = COVER_H;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // motif
  MOTIFS[project.motif](ctx, W, H, p);

  // frame rule
  ctx.strokeStyle = p.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.globalAlpha = 1;

  // title
  ctx.fillStyle = p.text;
  ctx.textBaseline = "top";
  ctx.font = "500 58px Newsreader, Georgia, serif";
  const lines = wrapLines(ctx, project.title, W - 140);
  let ty = 72;
  for (const line of lines) {
    ctx.fillText(line, 64, ty);
    ty += 64;
  }

  // small rule under title
  ctx.fillRect(64, ty + 16, 70, 3);

  // author + year at bottom
  ctx.font = "italic 400 30px Newsreader, Georgia, serif";
  ctx.fillText("Joshua Marowitz", 64, H - 122);
  ctx.font = "500 20px Inter, sans-serif";
  ctx.globalAlpha = 0.7;
  ctx.fillText(("ONESIGNAL  ·  " + project.year).toUpperCase(), 64, H - 76);
  ctx.globalAlpha = 1;

  // spine-side shading for depth
  const grad = ctx.createLinearGradient(0, 0, 90, 0);
  grad.addColorStop(0, "rgba(0,0,0,0.28)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 90, H);

  return canvas;
}

export function drawSpine(project) {
  const canvas = makeCanvas(SPINE_W, SPINE_H);
  const ctx = canvas.getContext("2d");
  const p = project.palette;
  const W = SPINE_W;
  const H = SPINE_H;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // top & bottom bands
  ctx.fillStyle = p.accent;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(0, 46, W, 4);
  ctx.fillRect(0, H - 50, W, 4);
  ctx.globalAlpha = 1;

  // title running down the spine
  ctx.save();
  ctx.translate(W / 2, 92);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = p.text;
  ctx.textBaseline = "middle";
  ctx.font = "500 44px Newsreader, Georgia, serif";
  ctx.fillText(project.title, 0, 0);
  ctx.restore();

  // monogram at the base
  ctx.fillStyle = p.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 34px Newsreader, Georgia, serif";
  ctx.fillText("JM", W / 2, H - 108);
  ctx.font = "500 19px Inter, sans-serif";
  ctx.globalAlpha = 0.7;
  ctx.fillText(project.year, W / 2, H - 152);
  ctx.globalAlpha = 1;

  // rounded-spine shading
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "rgba(0,0,0,0.32)");
  grad.addColorStop(0.18, "rgba(0,0,0,0)");
  grad.addColorStop(0.82, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.32)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  return canvas;
}

export function drawBackCover(project) {
  const canvas = makeCanvas(COVER_W, COVER_H);
  const ctx = canvas.getContext("2d");
  const p = project.palette;
  const W = COVER_W;
  const H = COVER_H;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = p.accent;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.globalAlpha = 1;

  ctx.fillStyle = p.text;
  ctx.textAlign = "center";
  ctx.font = "italic 400 26px Newsreader, Georgia, serif";
  ctx.globalAlpha = 0.85;
  const lines = wrapLines(ctx, project.subtitle, W - 220);
  let ty = H * 0.4;
  for (const line of lines) {
    ctx.fillText(line, W / 2, ty);
    ty += 40;
  }
  ctx.globalAlpha = 0.6;
  ctx.font = "500 18px Inter, sans-serif";
  ctx.fillText("A CASE STUDY", W / 2, H - 100);
  ctx.globalAlpha = 1;

  const grad = ctx.createLinearGradient(W, 0, W - 90, 0);
  grad.addColorStop(0, "rgba(0,0,0,0.28)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(W - 90, 0, 90, H);

  return canvas;
}
