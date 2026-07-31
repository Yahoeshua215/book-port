import * as THREE from "three";
import { PROJECTS } from "./projects.js";
import { drawCover, drawSpine, drawBackCover } from "./covers.js";

/* ============================================================
   Josh Marowitz — portfolio bookshelf
   One minimal shelf, a plant, five books. Hover pulls a book
   forward; click spins it off the shelf onto its own page.
   ============================================================ */

const PAPER = 0xf4efe6;
const SHELF_TOP = -1.0;
const SHELF_SPAN = 8.6; // world units the composition needs horizontally
const BOOK_GAP = 0.17;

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
let shelfGroup;
const books = [];
let hovered = null;
let openState = null; // { book, project, focus, t }
let pendingOpen = null;
let groupScale = 1;
const pointer = new THREE.Vector2(-10, -10);
const pointerSmooth = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();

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
    100
  );
  camera.position.set(0, 0.4, 7.6);
  camera.lookAt(0, 0.4, 0);

  const hemi = new THREE.HemisphereLight(0xfff8ec, 0xcbbaa0, 1.3);
  scene.add(hemi);

  const dir = new THREE.DirectionalLight(0xfff3de, 1.6);
  dir.position.set(-2.2, 5.4, 8.5);
  dir.castShadow = true;
  dir.shadow.mapSize.set(2048, 2048);
  dir.shadow.camera.left = -7;
  dir.shadow.camera.right = 7;
  dir.shadow.camera.top = 6;
  dir.shadow.camera.bottom = -5;
  dir.shadow.camera.near = 1;
  dir.shadow.camera.far = 25;
  dir.shadow.bias = -0.0004;
  scene.add(dir);

  const fill = new THREE.DirectionalLight(0xf0ead9, 0.5);
  fill.position.set(4, 2, 6);
  scene.add(fill);

  // back wall
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 40),
    new THREE.MeshStandardMaterial({ color: PAPER, roughness: 1 })
  );
  wall.position.set(0, 0, -1.0);
  wall.receiveShadow = true;
  scene.add(wall);
}

function buildShelf() {
  shelfGroup = new THREE.Group();
  scene.add(shelfGroup);

  const wood = new THREE.MeshStandardMaterial({
    color: 0xe0cfae,
    roughness: 0.75,
  });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.16, 1.72), wood);
  slab.position.set(0, SHELF_TOP - 0.08, 0.05);
  slab.castShadow = true;
  slab.receiveShadow = true;
  shelfGroup.add(slab);

  // slim lip under the front edge for a bit of furniture realism
  const lip = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.1, 0.06), wood);
  lip.position.set(0, SHELF_TOP - 0.21, 0.88);
  lip.castShadow = true;
  shelfGroup.add(lip);
}

function buildPlant() {
  const plant = new THREE.Group();
  plant.position.set(-2.8, SHELF_TOP, 0);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.26, 0.52, 32),
    new THREE.MeshStandardMaterial({ color: 0xc07352, roughness: 0.9 })
  );
  pot.position.y = 0.26;
  pot.castShadow = true;
  plant.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.04, 32),
    new THREE.MeshStandardMaterial({ color: 0x3d3227, roughness: 1 })
  );
  soil.position.y = 0.51;
  plant.add(soil);

  // snake-plant style blades: flattened cones, hand-placed
  const blades = [
    { x: 0.0, z: 0.0, len: 1.55, lean: 0.02, turn: 0.2, c: 0x5f7a58 },
    { x: 0.12, z: 0.05, len: 1.25, lean: 0.16, turn: 0.9, c: 0x6d8a64 },
    { x: -0.13, z: 0.04, len: 1.35, lean: -0.18, turn: -0.7, c: 0x54704e },
    { x: 0.06, z: -0.1, len: 1.05, lean: 0.1, turn: 2.1, c: 0x71906a },
    { x: -0.07, z: -0.09, len: 1.18, lean: -0.09, turn: -1.9, c: 0x5f7a58 },
    { x: 0.16, z: -0.03, len: 0.85, lean: 0.28, turn: 1.4, c: 0x66815e },
    { x: -0.17, z: -0.02, len: 0.9, lean: -0.26, turn: -1.3, c: 0x6d8a64 },
  ];
  for (const b of blades) {
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, b.len, 10),
      new THREE.MeshStandardMaterial({ color: b.c, roughness: 0.85 })
    );
    blade.scale.z = 0.42;
    blade.position.set(b.x, 0.5 + b.len / 2 - 0.06, b.z);
    blade.rotation.z = b.lean;
    blade.rotation.y = b.turn;
    blade.castShadow = true;
    plant.add(blade);
  }

  shelfGroup.add(plant);
}

function buildVase() {
  // small matte vase on the right for balance
  const points = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const r = 0.16 + Math.sin(t * Math.PI) * 0.1 - t * 0.06;
    points.push(new THREE.Vector2(Math.max(0.05, r), t * 0.62));
  }
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(points, 32),
    new THREE.MeshStandardMaterial({ color: 0xd8cbb2, roughness: 0.95 })
  );
  vase.position.set(2.75, SHELF_TOP, 0);
  vase.castShadow = true;
  shelfGroup.add(vase);
}

function makeTexture(canvasEl) {
  const tex = new THREE.CanvasTexture(canvasEl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function buildBooks() {
  const paper = new THREE.MeshStandardMaterial({
    color: 0xece2cb,
    roughness: 0.9,
  });

  const totalWidth =
    PROJECTS.reduce((s, p) => s + p.dims.thickness, 0) +
    BOOK_GAP * (PROJECTS.length - 1);
  let x = -0.55 - totalWidth / 2; // books sit centre-right of the plant

  for (const project of PROJECTS) {
    const { height: h, depth: d, thickness: t } = project.dims;

    const front = new THREE.MeshStandardMaterial({
      map: makeTexture(drawCover(project)),
      roughness: 0.62,
    });
    const back = new THREE.MeshStandardMaterial({
      map: makeTexture(drawBackCover(project)),
      roughness: 0.62,
    });
    const spine = new THREE.MeshStandardMaterial({
      map: makeTexture(drawSpine(project)),
      roughness: 0.62,
    });

    const book = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), [
      front, // +x  front cover
      back, // -x  back cover
      paper, // +y  page top
      paper, // -y  base
      spine, // +z  spine faces the room
      paper, // -z  page block
    ]);

    x += t / 2;
    book.position.set(x, SHELF_TOP + h / 2, 0);
    x += t / 2 + BOOK_GAP;

    book.castShadow = true;
    book.receiveShadow = true;
    book.userData = {
      project,
      state: "shelf",
      home: book.position.clone(),
      hoverT: 0,
    };
    shelfGroup.add(book);
    books.push(book);
  }
}

/* ---------- focus placement for the open book ---------- */

function computeFocus(book) {
  const narrow = window.innerWidth < 900;
  const zTarget = 3.0;
  const dist = camera.position.z - zTarget;
  const vFov = (camera.fov * Math.PI) / 180;
  const visH = 2 * Math.tan(vFov / 2) * dist;
  const visW = visH * camera.aspect;

  const ndcX = narrow ? 0 : -0.5;
  const x = ndcX * (visW / 2);
  const y = camera.position.y + (narrow ? 0.1 : 0) * (visH / 2);

  const h = book.geometry.parameters.height;
  const d = book.geometry.parameters.depth;
  let scale = (visH * 0.62) / h;
  const regionW = (visW / 2) * (narrow ? 1.7 : 0.82);
  scale = Math.min(scale, regionW / d);
  scale = THREE.MathUtils.clamp(scale, 0.7, 1.5);

  // turn the cover partway toward the off-centre camera so it reads
  // face-on without going flat
  const yaw = Math.atan2(camera.position.x - x, camera.position.z - zTarget) * 0.6;

  return { pos: new THREE.Vector3(x, y, zTarget), scale, yaw };
}

/* ---------- open / close ---------- */

function openBook(book) {
  if (openState) return;
  const project = book.userData.project;
  openState = { book, project, focus: null, t: 0 };
  setHovered(null);
  header.classList.add("hidden");
  hint.classList.add("hidden");
  canvas.style.cursor = "default";

  book.userData.state = "opening";
  book.castShadow = false; // no stray wall shadow while it floats
  scene.attach(book); // keep world transform, leave the shelf group

  const startPos = book.position.clone();

  // phase 1 — the book slides free of the shelf
  tween(
    300,
    easeOutCubic,
    (e) => {
      book.position.z = startPos.z + 1.1 * e;
    },
    () => {
      const p1 = book.position.clone();
      const s0 = book.scale.x;
      const focus = computeFocus(book);
      openState.focus = focus;

      // the shelf takes its leave
      tween(700, easeInCubic, (e) => {
        shelfGroup.position.y = -5.6 * e;
      });

      // phase 2 — fly to the reading position with a full spin
      tween(
        1000,
        easeInOutCubic,
        (e) => {
          book.position.lerpVectors(p1, focus.pos, e);
          book.position.y += Math.sin(e * Math.PI) * 0.35;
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
      }, 380);
    }
  );
}

function closeBook() {
  if (!openState || openState.book.userData.state !== "open") return;
  const book = openState.book;
  book.userData.state = "closing";

  panel.classList.remove("visible");
  panel.setAttribute("aria-hidden", "true");

  // shelf returns
  tween(750, easeOutCubic, (e) => {
    shelfGroup.position.y = -5.6 * (1 - e);
  });

  const startPos = book.position.clone();
  const startRotY = book.rotation.y;
  const startRotX = book.rotation.x;
  const startScale = book.scale.x;
  const home = book.userData.home.clone().multiplyScalar(groupScale);

  tween(
    950,
    easeInOutCubic,
    (e) => {
      book.position.lerpVectors(startPos, home, e);
      book.position.y += Math.sin(e * Math.PI) * 0.3;
      book.rotation.y = startRotY * (1 - e);
      book.rotation.x = startRotX * (1 - e);
      book.scale.setScalar(startScale + (groupScale - startScale) * e);
    },
    () => {
      shelfGroup.attach(book);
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

function updatePointer(e) {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
}

window.addEventListener("pointermove", (e) => {
  updatePointer(e);
  if (openState) return;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(books, false);
  const hit = hits.length ? hits[0].object : null;
  setHovered(hit && hit.userData.state === "shelf" ? hit : null);
});

canvas.addEventListener("click", () => {
  if (openState) {
    closeBook(); // clicking the empty stage sends the book home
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

  // shrink the whole shelf composition on narrow windows
  const vFov = (camera.fov * Math.PI) / 180;
  const visW = 2 * Math.tan(vFov / 2) * (camera.position.z - 0.9) * camera.aspect;
  groupScale = Math.min(1, visW / SHELF_SPAN);
  shelfGroup.scale.setScalar(groupScale);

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

  stepTweens(now);

  pointerSmooth.x += (pointer.x - pointerSmooth.x) * Math.min(1, dt * 6);
  pointerSmooth.y += (pointer.y - pointerSmooth.y) * Math.min(1, dt * 6);

  // hover slide, only for books resting on the shelf
  const k = 1 - Math.exp(-dt * 11);
  for (const book of books) {
    if (book.userData.state !== "shelf") continue;
    const target = book === hovered ? 1 : 0;
    book.userData.hoverT += (target - book.userData.hoverT) * k;
    const t = book.userData.hoverT;
    book.position.z = book.userData.home.z + 0.55 * t;
    book.position.y = book.userData.home.y + 0.05 * t;
  }

  // idle float + pointer parallax for the open book
  if (openState && openState.book.userData.state === "open" && openState.focus) {
    openState.t += dt;
    const b = openState.book;
    const f = openState.focus;
    b.rotation.y =
      -Math.PI / 2 - Math.PI * 2 + f.yaw +
      Math.sin(openState.t * 0.8) * 0.05 +
      pointerSmooth.x * 0.22;
    b.rotation.x = Math.sin(openState.t * 0.55) * 0.02 - pointerSmooth.y * 0.08;
    b.position.set(f.pos.x, f.pos.y + Math.sin(openState.t * 1.1) * 0.035, f.pos.z);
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
  buildShelf();
  buildPlant();
  buildVase();
  await waitForFonts();
  buildBooks();
  onResize();

  // entrance: the shelf rises into place
  shelfGroup.position.y = -5.6;
  tween(1000, easeOutCubic, (e) => {
    shelfGroup.position.y = -5.6 * (1 - e);
  });

  requestAnimationFrame(loop);
}

main();
