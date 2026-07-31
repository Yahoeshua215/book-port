import * as THREE from "three";
import { PROJECTS } from "./projects.js";
import { drawCover, drawSpine, drawBackCover, drawFillerSpine } from "./covers.js";

/* ============================================================
   Josh Marowitz — portfolio bookcase
   Four shelves, a full run of books. Five of them are "marked
   volumes": gilt spines that catch the light, a ribbon bookmark,
   and they stand slightly proud of the row. Those are the ones
   that open.
   ============================================================ */

const PAPER = 0xf4efe6;

// --- case geometry -----------------------------------------
const INNER_L = -4.3;
const INNER_R = 4.3;
const INNER_W = INNER_R - INNER_L;
const BOARD = 0.15;
const CASE_D = 1.9;
const CASE_W = INNER_W + 0.62;
const CASE_H = 9.8; // crown to plinth, used for the responsive fit

// One consistent marker colour across all five volumes: a single signal
// reads as "these open", five different ones read as decoration.
const RIBBON = 0xc9912f;

// shelf surfaces, top row first
const SHELF_Y = [2.355, 0.07, -2.215, -4.5];

// books line up near the front of each compartment
const FRONT_Z = 0.7;
const PROUD = 0.15; // how far a marked volume stands out from the row

const canvas = document.getElementById("scene");
const header = document.getElementById("site-header");
const hint = document.getElementById("hint");
const caption = document.getElementById("caption");
const captionTitle = document.getElementById("caption-title");
const captionYear = document.getElementById("caption-year");
const panel = document.getElementById("panel");
const panelContent = document.getElementById("panel-content");
const panelScroll = document.getElementById("panel-scroll");
const panelClose = document.getElementById("panel-close");

let renderer, scene, camera;
let caseGroup;
const books = []; // clickable project books only
let hovered = null;
let openState = null;
let pendingOpen = null;
let groupScale = 1;
const pointer = new THREE.Vector2(-10, -10);
const pointerSmooth = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();

/* ---------- deterministic randomness ---------- */

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20260731);

/* ---------- tiny tween engine ---------- */

const tweens = [];
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t) => t * t * t;
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function tween(dur, ease, update, done) {
  tweens.push({ start: performance.now(), dur, ease, update, done });
}

function stepTweens(now) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    const k = Math.min(1, (now - tw.start) / tw.dur);
    tw.update(tw.ease(k), k);
    if (k >= 1) {
      tweens.splice(i, 1);
      if (tw.done) tw.done();
    }
  }
}

/* ---------- scene setup ---------- */

function initRenderer() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);

  camera = new THREE.PerspectiveCamera(
    38,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );
  camera.position.set(0, -0.09, 15.2);
  camera.lookAt(0, -0.09, 0);

  scene.add(new THREE.HemisphereLight(0xfff8ec, 0xc9b79c, 1.45));

  // key light kept frontal so the compartments don't go dark
  const key = new THREE.DirectionalLight(0xfff3de, 1.35);
  key.position.set(-4.5, 6.5, 13);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0006;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xf3ecdc, 0.55);
  fill.position.set(6, 1.5, 11);
  scene.add(fill);

  const room = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 70),
    new THREE.MeshStandardMaterial({ color: PAPER, roughness: 1 })
  );
  room.position.set(0, 0, -1.4);
  room.receiveShadow = true;
  scene.add(room);
}

/* ---------- the case ---------- */

function buildCase() {
  caseGroup = new THREE.Group();
  scene.add(caseGroup);

  const oak = new THREE.MeshStandardMaterial({
    color: 0xd3bd97,
    roughness: 0.78,
  });
  const oakDark = new THREE.MeshStandardMaterial({
    color: 0xb99f76,
    roughness: 0.86,
  });

  const top = SHELF_Y[0] + 2.145;
  const bottom = SHELF_Y[SHELF_Y.length - 1];

  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    caseGroup.add(m);
    return m;
  };

  // back panel, set behind the books
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(INNER_W, top - bottom),
    oakDark
  );
  back.position.set(0, (top + bottom) / 2, -CASE_D / 2 + 0.06);
  back.receiveShadow = true;
  caseGroup.add(back);

  // sides
  const sideGeo = new THREE.BoxGeometry(0.28, top - bottom + BOARD * 2 + 0.3, CASE_D);
  const sideY = (top + bottom) / 2;
  add(sideGeo, oak, INNER_L - 0.14, sideY, 0);
  add(sideGeo, oak, INNER_R + 0.14, sideY, 0);

  // shelf boards: one under each surface, plus the crown
  const boardGeo = new THREE.BoxGeometry(INNER_W, BOARD, CASE_D);
  for (const y of SHELF_Y) add(boardGeo, oak, 0, y - BOARD / 2, 0);

  const crownGeo = new THREE.BoxGeometry(CASE_W, 0.2, CASE_D + 0.12);
  add(crownGeo, oak, 0, top + 0.1, 0.06);

  // plinth
  add(
    new THREE.BoxGeometry(CASE_W, 0.22, CASE_D + 0.06),
    oakDark,
    0,
    bottom - BOARD - 0.11,
    0.03
  );
}

/* ---------- shared materials ---------- */

const pageMat = new THREE.MeshStandardMaterial({
  color: 0xe9dfc6,
  roughness: 0.95,
});

const fillerTexCache = new Map();
const fillerSideCache = new Map();

const FILLER_COLORS = [
  { bg: "#7d7466", ink: "#d9cfb8" },
  { bg: "#5f6b6a", ink: "#cfd8d2" },
  { bg: "#8a6b57", ink: "#e6d5bf" },
  { bg: "#6b6f7d", ink: "#d3d7e0" },
  { bg: "#96856a", ink: "#efe4cc" },
  { bg: "#7a5f5a", ink: "#e0cdc4" },
  { bg: "#67735d", ink: "#d8dfc9" },
  { bg: "#a89478", ink: "#3d3527" },
  { bg: "#5a5f68", ink: "#ccd2da" },
  { bg: "#8f7f8a", ink: "#e4dae0" },
  { bg: "#b0a288", ink: "#42392a" },
  { bg: "#6e5d4e", ink: "#ddd0bb" },
];

function makeTexture(canvasEl) {
  const tex = new THREE.CanvasTexture(canvasEl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function fillerSpineMat(colorIdx, variant) {
  const key = colorIdx + ":" + variant;
  let mat = fillerTexCache.get(key);
  if (!mat) {
    const spec = { ...FILLER_COLORS[colorIdx], variant };
    mat = new THREE.MeshStandardMaterial({
      map: makeTexture(drawFillerSpine(spec)),
      roughness: 0.92,
    });
    fillerTexCache.set(key, mat);
  }
  return mat;
}

function fillerSideMat(colorIdx) {
  let mat = fillerSideCache.get(colorIdx);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(FILLER_COLORS[colorIdx].bg).multiplyScalar(0.86),
      roughness: 0.94,
    });
    fillerSideCache.set(colorIdx, mat);
  }
  return mat;
}

/* ---------- filler books ---------- */

function makeFillerBook(t, h, d, colorIdx, variant) {
  const side = fillerSideMat(colorIdx);
  return new THREE.Mesh(new THREE.BoxGeometry(t, h, d), [
    side,
    side,
    pageMat,
    pageMat,
    fillerSpineMat(colorIdx, variant),
    pageMat,
  ]);
}

// Fill a run of shelf exactly `width` wide starting at x0.
function fillRow(x0, width, shelfY) {
  if (width < 0.24) return x0 + width;

  const gap = 0.028;
  const n = Math.max(1, Math.round(width / 0.255));
  const raws = [];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const r = 0.72 + rng() * 0.62;
    raws.push(r);
    sum += r;
  }
  const avail = width - n * gap;

  let x = x0 + gap / 2;
  for (let i = 0; i < n; i++) {
    const t = (raws[i] / sum) * avail;
    const h = 1.34 + rng() * 0.54;
    const d = 1.06 + rng() * 0.3;
    const colorIdx = Math.floor(rng() * FILLER_COLORS.length);
    const variant = Math.floor(rng() * 6);

    const book = makeFillerBook(t, h, d, colorIdx, variant);
    // a little slop in how far each one was pushed in
    const z = FRONT_Z - rng() * 0.14 - d / 2;
    book.position.set(x + t / 2, shelfY + h / 2, z);
    book.castShadow = true;
    book.receiveShadow = true;
    caseGroup.add(book);

    x += t + gap;
  }
  return x0 + width;
}

// A short stack lying flat, spines out.
function placeStack(x0, width, shelfY) {
  const count = 3 + Math.floor(rng() * 2);
  let y = shelfY;
  for (let i = 0; i < count; i++) {
    const t = 0.15 + rng() * 0.1;
    const w = width * (0.82 + rng() * 0.14);
    const d = 1.06 + rng() * 0.2;
    const colorIdx = Math.floor(rng() * FILLER_COLORS.length);
    const side = fillerSideMat(colorIdx);
    const spine = new THREE.MeshStandardMaterial({
      color: new THREE.Color(FILLER_COLORS[colorIdx].bg),
      roughness: 0.92,
    });
    const book = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), [
      pageMat,
      pageMat,
      side,
      side,
      spine,
      pageMat,
    ]);
    book.position.set(
      x0 + width / 2 + (rng() - 0.5) * 0.08,
      y + t / 2,
      FRONT_Z - d / 2 - 0.05
    );
    book.rotation.y = (rng() - 0.5) * 0.05;
    book.castShadow = true;
    book.receiveShadow = true;
    caseGroup.add(book);
    y += t;
  }
  return x0 + width;
}

// A single book leaning into open space.
function placeLeaner(x0, width, shelfY) {
  const t = 0.2 + rng() * 0.1;
  const h = 1.5 + rng() * 0.3;
  const d = 1.1 + rng() * 0.2;
  const colorIdx = Math.floor(rng() * FILLER_COLORS.length);
  const book = makeFillerBook(t, h, d, colorIdx, Math.floor(rng() * 6));
  const lean = 0.26;
  book.rotation.z = -lean;
  book.position.set(
    x0 + t / 2 + Math.sin(lean) * (h / 2),
    shelfY + Math.cos(lean) * (h / 2),
    FRONT_Z - d / 2 - 0.04
  );
  book.castShadow = true;
  book.receiveShadow = true;
  caseGroup.add(book);
  return x0 + width;
}

/* ---------- objects ---------- */

function placePlant(x0, width, shelfY) {
  const plant = new THREE.Group();
  plant.position.set(x0 + width / 2, shelfY, FRONT_Z - 0.7);
  plant.scale.setScalar(0.88);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.28, 0.56, 32),
    new THREE.MeshStandardMaterial({ color: 0xc07352, roughness: 0.9 })
  );
  pot.position.y = 0.28;
  pot.castShadow = true;
  plant.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.33, 0.33, 0.04, 32),
    new THREE.MeshStandardMaterial({ color: 0x3d3227, roughness: 1 })
  );
  soil.position.y = 0.55;
  plant.add(soil);

  const blades = [
    { x: 0.0, z: 0.0, len: 1.7, lean: 0.02, turn: 0.2, c: 0x5f7a58 },
    { x: 0.13, z: 0.05, len: 1.35, lean: 0.17, turn: 0.9, c: 0x6d8a64 },
    { x: -0.14, z: 0.04, len: 1.48, lean: -0.19, turn: -0.7, c: 0x54704e },
    { x: 0.06, z: -0.11, len: 1.12, lean: 0.1, turn: 2.1, c: 0x71906a },
    { x: -0.07, z: -0.1, len: 1.26, lean: -0.09, turn: -1.9, c: 0x5f7a58 },
    { x: 0.17, z: -0.03, len: 0.9, lean: 0.3, turn: 1.4, c: 0x66815e },
    { x: -0.18, z: -0.02, len: 0.96, lean: -0.28, turn: -1.3, c: 0x6d8a64 },
  ];
  for (const b of blades) {
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, b.len, 10),
      new THREE.MeshStandardMaterial({ color: b.c, roughness: 0.85 })
    );
    blade.scale.z = 0.42;
    blade.position.set(b.x, 0.54 + b.len / 2 - 0.06, b.z);
    blade.rotation.z = b.lean;
    blade.rotation.y = b.turn;
    blade.castShadow = true;
    plant.add(blade);
  }

  caseGroup.add(plant);
  return x0 + width;
}

function placeVase(x0, width, shelfY) {
  const points = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const r = 0.17 + Math.sin(t * Math.PI) * 0.11 - t * 0.06;
    points.push(new THREE.Vector2(Math.max(0.05, r), t * 0.78));
  }
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(points, 32),
    new THREE.MeshStandardMaterial({ color: 0xd8cbb2, roughness: 0.95 })
  );
  vase.position.set(x0 + width / 2, shelfY, FRONT_Z - 0.62);
  vase.castShadow = true;
  vase.receiveShadow = true;
  caseGroup.add(vase);
  return x0 + width;
}

/* ---------- marked volumes (the clickable books) ---------- */

function placeProject(project, x0, shelfY) {
  const { height: h, depth: d, thickness: t } = project.dims;

  const front = new THREE.MeshStandardMaterial({
    map: makeTexture(drawCover(project)),
    roughness: 0.6,
  });
  const back = new THREE.MeshStandardMaterial({
    map: makeTexture(drawBackCover(project)),
    roughness: 0.6,
  });

  const sp = drawSpine(project);
  const spine = new THREE.MeshStandardMaterial({
    map: makeTexture(sp.base),
    emissiveMap: makeTexture(sp.gilt),
    emissive: new THREE.Color(0xffd9a0),
    emissiveIntensity: 0.3,
    roughness: 0.5,
  });

  const book = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), [
    front,
    back,
    pageMat,
    pageMat,
    spine,
    pageMat,
  ]);

  book.position.set(x0 + t / 2, shelfY + h / 2, FRONT_Z + PROUD - d / 2);
  book.castShadow = true;
  book.receiveShadow = true;

  // ribbon bookmark rising out of the top of the block
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(t * 0.62, 0.25, 0.022),
    new THREE.MeshStandardMaterial({
      color: RIBBON,
      roughness: 0.62,
      emissive: RIBBON,
      emissiveIntensity: 0.2,
    })
  );
  ribbon.position.set(0, h / 2 + 0.09, d / 2 - 0.15);
  ribbon.rotation.z = 0.05;
  ribbon.castShadow = true;
  book.add(ribbon);

  book.userData = {
    project,
    state: "shelf",
    home: book.position.clone(),
    hoverT: 0,
    spineMat: spine,
    phase: books.length * 1.27,
  };

  caseGroup.add(book);
  books.push(book);
  return x0 + t;
}

/* ---------- shelf layout ---------- */

const PAD = 0.05; // breathing room either side of a marked volume

function itemWidth(item) {
  if (item.kind === "project") return item.project.dims.thickness + PAD * 2;
  return item.width;
}

function layoutShelf(shelfIdx, items) {
  const y = SHELF_Y[shelfIdx];
  let fixed = 0;
  let fillCount = 0;
  for (const it of items) {
    if (it.kind === "fill") fillCount++;
    else fixed += itemWidth(it);
  }
  const per = fillCount ? Math.max(0, INNER_W - fixed) / fillCount : 0;

  let x = INNER_L;
  for (const it of items) {
    if (it.kind === "fill") x = fillRow(x, per, y);
    else if (it.kind === "project") x = placeProject(it.project, x + PAD, y) + PAD;
    else if (it.kind === "plant") x = placePlant(x, it.width, y);
    else if (it.kind === "vase") x = placeVase(x, it.width, y);
    else if (it.kind === "stack") x = placeStack(x, it.width, y);
    else if (it.kind === "lean") x = placeLeaner(x, it.width, y);
    else x += it.width; // gap
  }
}

function byId(id) {
  return PROJECTS.find((p) => p.id === id);
}

function buildShelves() {
  const P = (id) => ({ kind: "project", project: byId(id) });
  const fill = { kind: "fill" };

  layoutShelf(0, [
    { kind: "plant", width: 1.16 },
    { kind: "gap", width: 0.16 },
    fill,
    P("lumen"),
    fill,
    { kind: "lean", width: 0.5 },
    { kind: "gap", width: 0.34 },
  ]);

  layoutShelf(1, [
    fill,
    P("email-composer"),
    fill,
    P("split-branching"),
    fill,
  ]);

  layoutShelf(2, [
    { kind: "stack", width: 1.34 },
    { kind: "gap", width: 0.14 },
    fill,
    P("event-index"),
    fill,
    { kind: "vase", width: 0.7 },
  ]);

  layoutShelf(3, [
    fill,
    P("version-history"),
    fill,
    { kind: "lean", width: 0.5 },
    { kind: "gap", width: 0.3 },
    { kind: "stack", width: 1.2 },
  ]);
}

/* ---------- focus placement for the open book ---------- */

function computeFocus(book) {
  const narrow = window.innerWidth < 900;
  const zTarget = camera.position.z - 4.8;
  const dist = camera.position.z - zTarget;
  const vFov = (camera.fov * Math.PI) / 180;
  const visH = 2 * Math.tan(vFov / 2) * dist;
  const visW = visH * camera.aspect;

  const ndcX = narrow ? 0 : -0.5;
  const x = ndcX * (visW / 2);
  const y = camera.position.y;

  const h = book.geometry.parameters.height;
  const d = book.geometry.parameters.depth;
  let scale = (visH * 0.66) / h;
  const regionW = (visW / 2) * (narrow ? 1.7 : 0.82);
  scale = Math.min(scale, regionW / d);
  scale = THREE.MathUtils.clamp(scale, 0.7, 2.2);

  const yaw = Math.atan2(camera.position.x - x, camera.position.z - zTarget) * 0.6;

  return { pos: new THREE.Vector3(x, y, zTarget), scale, yaw };
}

/* ---------- open / close ---------- */

const CASE_DROP = 12.5;

function openBook(book) {
  if (openState) return;
  const project = book.userData.project;
  openState = { book, project, focus: null, t: 0 };
  setHovered(null);
  header.classList.add("hidden");
  hint.classList.add("hidden");
  canvas.style.cursor = "default";

  book.userData.state = "opening";
  book.castShadow = false;
  scene.attach(book);

  const startPos = book.position.clone();

  tween(
    300,
    easeOutCubic,
    (e) => {
      book.position.z = startPos.z + 1.2 * e;
    },
    () => {
      const p1 = book.position.clone();
      const s0 = book.scale.x;
      const focus = computeFocus(book);
      openState.focus = focus;

      tween(760, easeInCubic, (e) => {
        caseGroup.position.y = -CASE_DROP * e;
      });

      tween(
        1020,
        easeInOutCubic,
        (e) => {
          book.position.lerpVectors(p1, focus.pos, e);
          book.position.y += Math.sin(e * Math.PI) * 0.45;
          book.rotation.y = (-Math.PI / 2 - Math.PI * 2 + focus.yaw) * e;
          book.scale.setScalar(s0 + (focus.scale - s0) * e);
        },
        () => {
          book.userData.state = "open";
          openState.t = 0;
        }
      );

      setTimeout(() => {
        if (!openState || openState.book !== book) return;
        renderPanel(project);
        panelScroll.scrollTop = 0;
        panel.classList.add("visible");
        panel.setAttribute("aria-hidden", "false");
      }, 400);
    }
  );
}

function closeBook() {
  if (!openState || openState.book.userData.state !== "open") return;
  const book = openState.book;
  book.userData.state = "closing";

  panel.classList.remove("visible");
  panel.setAttribute("aria-hidden", "true");

  tween(800, easeOutCubic, (e) => {
    caseGroup.position.y = -CASE_DROP * (1 - e);
  });

  const startPos = book.position.clone();
  const startRotY = book.rotation.y;
  const startRotX = book.rotation.x;
  const startScale = book.scale.x;
  const home = book.userData.home.clone().multiplyScalar(groupScale);

  tween(
    980,
    easeInOutCubic,
    (e) => {
      book.position.lerpVectors(startPos, home, e);
      book.position.y += Math.sin(e * Math.PI) * 0.35;
      book.rotation.y = startRotY * (1 - e);
      book.rotation.x = startRotX * (1 - e);
      book.scale.setScalar(startScale + (groupScale - startScale) * e);
    },
    () => {
      caseGroup.attach(book);
      book.position.copy(book.userData.home);
      book.rotation.set(0, 0, 0);
      book.scale.setScalar(1);
      book.castShadow = true;
      book.userData.hoverT = 0;
      book.userData.state = "shelf";
      openState = null;
      header.classList.remove("hidden");
      hint.classList.remove("hidden");

      if (pendingOpen) {
        const next = pendingOpen;
        pendingOpen = null;
        setTimeout(() => openBook(next), 120);
      }
    }
  );
}

/* ---------- detail panel ---------- */

function renderPanel(project) {
  const meta = [
    ["Role", project.role],
    ["Team", project.team],
    ["Timeline", project.timeline],
    ["Platform", project.platform],
  ];

  const sectionsHtml = project.sections
    .map(
      (s) => `
      <section class="proj-section">
        <h2>${s.heading}</h2>
        ${s.body.map((p) => `<p>${p}</p>`).join("")}
      </section>`
    )
    .join("");

  const highlightsHtml = project.highlights
    .map(
      (h) => `
      <div class="highlight">
        <div class="value">${h.value}</div>
        <div class="label">${h.label}</div>
      </div>`
    )
    .join("");

  const idx = PROJECTS.indexOf(project);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];

  panelContent.innerHTML = `
    <div class="proj-kicker">${project.kicker}</div>
    <h1 class="proj-title">${project.title}</h1>
    <p class="proj-subtitle">${project.subtitle}</p>
    <div class="proj-meta">
      ${meta
        .map(
          (m) => `
        <div class="meta-item">
          <div class="meta-label">${m[0]}</div>
          <div class="meta-value">${m[1]}</div>
        </div>`
        )
        .join("")}
    </div>
    <div class="proj-tags">
      ${project.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
    </div>
    ${sectionsHtml}
    <div class="proj-highlights">${highlightsHtml}</div>
    <div class="proj-footer">
      <span class="colophon">Vol. ${idx + 1} of ${PROJECTS.length} · Demo copy</span>
      <button id="next-project">Next: ${next.shortTitle} &rarr;</button>
    </div>`;

  document.getElementById("next-project").addEventListener("click", () => {
    pendingOpen = books[(idx + 1) % PROJECTS.length];
    closeBook();
  });
}

/* ---------- hover ---------- */

function setHovered(book) {
  if (hovered === book) return;
  hovered = book;
  if (book) {
    captionTitle.textContent = book.userData.project.title;
    captionYear.textContent = book.userData.project.kicker;
    caption.classList.add("visible");
    canvas.style.cursor = "pointer";
  } else {
    caption.classList.remove("visible");
    canvas.style.cursor = "default";
  }
}

window.addEventListener("pointermove", (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  if (openState) return;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(books, false);
  const hit = hits.length ? hits[0].object : null;
  setHovered(hit && hit.userData.state === "shelf" ? hit : null);
});

canvas.addEventListener("click", () => {
  if (openState) {
    closeBook();
    return;
  }
  if (hovered) openBook(hovered);
});

panelClose.addEventListener("click", closeBook);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeBook();
});

/* ---------- resize ---------- */

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);

  const vFov = (camera.fov * Math.PI) / 180;
  const visH = 2 * Math.tan(vFov / 2) * camera.position.z;
  const visW = visH * camera.aspect;
  groupScale = Math.min(1, (visW * 0.92) / CASE_W, (visH * 0.85) / CASE_H);
  caseGroup.scale.setScalar(groupScale);

  if (openState && openState.book.userData.state === "open") {
    const focus = computeFocus(openState.book);
    openState.focus = focus;
    openState.book.scale.setScalar(focus.scale);
  }
}

window.addEventListener("resize", onResize);

/* ---------- main loop ---------- */

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;

  stepTweens(now);

  pointerSmooth.x += (pointer.x - pointerSmooth.x) * Math.min(1, dt * 6);
  pointerSmooth.y += (pointer.y - pointerSmooth.y) * Math.min(1, dt * 6);

  const k = 1 - Math.exp(-dt * 11);
  for (const book of books) {
    const ud = book.userData;

    // gilding breathes, each volume out of phase with its neighbours
    const idle = 0.26 + Math.sin(t * 0.9 + ud.phase) * 0.1;
    const target = book === hovered ? 1 : 0;

    if (ud.state === "shelf") {
      ud.hoverT += (target - ud.hoverT) * k;
      const e = ud.hoverT;
      book.position.z = ud.home.z + 0.78 * e;
      book.position.y = ud.home.y + 0.06 * e;
      book.rotation.y = -0.05 * e;
      ud.spineMat.emissiveIntensity = idle + 0.5 * e;
    } else {
      ud.spineMat.emissiveIntensity = idle;
    }
  }

  if (openState && openState.book.userData.state === "open" && openState.focus) {
    openState.t += dt;
    const b = openState.book;
    const f = openState.focus;
    b.rotation.y =
      -Math.PI / 2 - Math.PI * 2 + f.yaw +
      Math.sin(openState.t * 0.8) * 0.05 +
      pointerSmooth.x * 0.22;
    b.rotation.x = Math.sin(openState.t * 0.55) * 0.02 - pointerSmooth.y * 0.08;
    b.position.set(f.pos.x, f.pos.y + Math.sin(openState.t * 1.1) * 0.04, f.pos.z);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* ---------- boot ---------- */

async function waitForFonts() {
  const wanted = [
    "500 58px Newsreader",
    "italic 400 30px Newsreader",
    "600 34px Newsreader",
    "500 44px Newsreader",
    "500 20px Inter",
  ];
  const timeout = new Promise((r) => setTimeout(r, 1800));
  try {
    await Promise.race([Promise.all(wanted.map((f) => document.fonts.load(f))), timeout]);
  } catch {
    /* fall back to system serif in the canvas art */
  }
}

async function main() {
  initRenderer();
  buildCase();
  await waitForFonts();
  buildShelves();
  onResize();

  caseGroup.position.y = -CASE_DROP;
  tween(1150, easeOutCubic, (e) => {
    caseGroup.position.y = -CASE_DROP * (1 - e);
  });

  requestAnimationFrame(loop);
}

main();
