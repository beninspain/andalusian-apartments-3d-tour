import { APARTMENTS, PENTHOUSE_ROOMS, KITCHEN_OPTIONS } from './data/apartments.js';
import { init3DExplorer } from './scene3d.js';
import { initPano360Viewer } from './pano360.js';
import { initSplat3DViewer } from './splat3d.js';

// ---------- 1. ROOM STUDIO (BEFORE/AFTER + TRUE 360° SPHERE) ----------
let currentRoomIdx = 0;
const roomViewport = document.getElementById('roomViewport');
const roomStagedImg = document.getElementById('roomStagedImg');
const roomRawImg = document.getElementById('roomRawImg');
const beforeWrap = document.getElementById('beforeWrap');
const compareDivider = document.getElementById('compareDivider');
const compareRange = document.getElementById('compareRange');
const roomTag = document.getElementById('roomTag');
const roomTitle = document.getElementById('roomTitle');
const roomDesc = document.getElementById('roomDesc');
const roomCounter = document.getElementById('roomCounter');
const roomThumbs = document.getElementById('roomThumbs');
const panHint = document.getElementById('panHint');

// True 360° Spherical Viewer elements
const pano360Stage = document.getElementById('pano360Stage');
const pano360Canvas = document.getElementById('pano360Canvas');
const pano360Hotspots = document.getElementById('pano360Hotspots');
const pano360CompassNeedle = document.getElementById('pano360CompassNeedle');
const pano360Status = document.getElementById('pano360Status');
const panoAutoSpinBtn = document.getElementById('panoAutoSpinBtn');
const panoZoomInBtn = document.getElementById('panoZoomInBtn');
const panoZoomOutBtn = document.getElementById('panoZoomOutBtn');
const panoResetBtn = document.getElementById('panoResetBtn');
const panoFullscreenBtn = document.getElementById('panoFullscreenBtn');

const pano360Viewer = initPano360Viewer({
  container: pano360Stage,
  canvas: pano360Canvas,
  hotspotsLayer: pano360Hotspots,
  compassNeedle: pano360CompassNeedle,
  statusLabel: pano360Status
});

panoAutoSpinBtn.addEventListener('click', () => {
  const next = !pano360Viewer.getState().autoRotate;
  pano360Viewer.setAutoRotate(next);
  panoAutoSpinBtn.classList.toggle('active', next);
  panoAutoSpinBtn.setAttribute('aria-pressed', String(next));
});

pano360Stage.addEventListener('pano-autorotate-change', (e) => {
  const activeSpin = Boolean(e.detail?.autoRotate);
  panoAutoSpinBtn.classList.toggle('active', activeSpin);
  panoAutoSpinBtn.setAttribute('aria-pressed', String(activeSpin));
});

panoZoomInBtn.addEventListener('click', () => pano360Viewer.zoomBy(-10));
panoZoomOutBtn.addEventListener('click', () => pano360Viewer.zoomBy(10));
panoResetBtn.addEventListener('click', () => {
  const room = PENTHOUSE_ROOMS[currentRoomIdx];
  const cfg = room?.pano360;
  pano360Viewer.resetView(cfg?.initialYaw ?? 0, cfg?.initialPitch ?? -4, cfg?.initialFov ?? 74);
  panoAutoSpinBtn.classList.remove('active');
  panoAutoSpinBtn.setAttribute('aria-pressed', 'false');
});

panoFullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    roomViewport.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

// True 3D Gaussian Splat Viewer elements (SparkJS)
const splat3dStage = document.getElementById('splat3dStage');
const splat3dCanvas = document.getElementById('splat3dCanvas');
const splat3dStatus = document.getElementById('splat3dStatus');
const splatEmptyState = document.getElementById('splatEmptyState');
const splatDropCard = document.getElementById('splatDropCard');
const splatExpectedPath = document.getElementById('splatExpectedPath');
const splatFileInput = document.getElementById('splatFileInput');
const splatPickFileBtn = document.getElementById('splatPickFileBtn');
const splatLoadBtn = document.getElementById('splatLoadBtn');
const splatFlipBtn = document.getElementById('splatFlipBtn');
const splatZoomInBtn = document.getElementById('splatZoomInBtn');
const splatZoomOutBtn = document.getElementById('splatZoomOutBtn');
const splatResetBtn = document.getElementById('splatResetBtn');
const splatFullscreenBtn = document.getElementById('splatFullscreenBtn');

const splat3dViewer = initSplat3DViewer({
  container: splat3dStage,
  canvas: splat3dCanvas,
  statusLabel: splat3dStatus,
  emptyStateEl: splatEmptyState
});

const triggerSplatPicker = () => splatFileInput.click();
splatPickFileBtn.addEventListener('click', triggerSplatPicker);
splatLoadBtn.addEventListener('click', triggerSplatPicker);

splatFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) {
    splat3dViewer.loadFromFile(file);
    splatFileInput.value = '';
  }
});

// Drag-and-drop .spz / .ply directly onto the 3D Splat viewport
['dragenter', 'dragover'].forEach((evt) => {
  splat3dStage.addEventListener(evt, (e) => {
    e.preventDefault();
    splatDropCard.classList.add('is-dragover');
  });
});

['dragleave', 'drop'].forEach((evt) => {
  splat3dStage.addEventListener(evt, (e) => {
    e.preventDefault();
    splatDropCard.classList.remove('is-dragover');
  });
});

splat3dStage.addEventListener('drop', (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file) {
    splat3dViewer.loadFromFile(file);
  }
});

splatFlipBtn.addEventListener('click', () => {
  const flipped = splat3dViewer.toggleFlip();
  splatFlipBtn.classList.toggle('active', flipped);
});
splatZoomInBtn.addEventListener('click', () => splat3dViewer.zoomBy(-8));
splatZoomOutBtn.addEventListener('click', () => splat3dViewer.zoomBy(8));
splatResetBtn.addEventListener('click', () => splat3dViewer.resetCamera());
splatFullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    roomViewport.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? '✕ Exit Fullscreen' : '⛶ Fullscreen';
  panoFullscreenBtn.textContent = label;
  splatFullscreenBtn.textContent = label;
  requestAnimationFrame(() => {
    pano360Viewer.resize();
    splat3dViewer.resize();
  });
});

function updateCompareSlider(val) {
  const pct = Math.max(0, Math.min(100, Number(val)));
  beforeWrap.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
  compareDivider.style.left = `${pct}%`;
}

compareRange.addEventListener('input', (e) => updateCompareSlider(e.target.value));
updateCompareSlider(compareRange.value);

// 2D Fallback Pan State (for rooms without a 360° sphere yet)
let activeViewerMode = 'compare';
let panMode = false;
let panDragging = false;
let panX = 0;
let panY = 0;
let startX = 0;
let startY = 0;

function hasActiveSphere() {
  return panMode && Boolean(PENTHOUSE_ROOMS[currentRoomIdx]?.pano360);
}

function syncPano360Display() {
  const room = PENTHOUSE_ROOMS[currentRoomIdx];
  const useSphere = activeViewerMode === 'pan360' && Boolean(room?.pano360);
  const useSplat = activeViewerMode === 'splat3d';

  roomViewport.classList.toggle('has-live-sphere', useSphere);
  roomViewport.classList.toggle('has-live-splat', useSplat);

  pano360Stage.hidden = !useSphere;
  pano360Viewer.setActive(useSphere);

  splat3dStage.hidden = !useSplat;
  splat3dViewer.setActive(useSplat);

  if (useSphere) {
    pano360Viewer.loadPanorama(room.pano360);
  } else if (activeViewerMode === 'pan360' && panHint) {
    panHint.textContent = '2D Pan Preview · True 360° Sphere is live in Lounge & Dining';
  }

  if (useSplat) {
    const splatCfg = room?.splat3d;
    splatExpectedPath.textContent = splatCfg?.expectedPath || `public/media/splats/${room.id}.spz`;
    if (splatCfg?.url) {
      splat3dViewer.loadFromUrl(splatCfg.url, splatCfg);
    } else if (!splat3dViewer.hasLoadedSplat()) {
      splatEmptyState.hidden = false;
      splat3dStatus.textContent = 'Drop a .spz or .ply world to explore in true 3D';
    }
  }
}

function applyPanTransform() {
  if (!panMode || hasActiveSphere()) {
    roomStagedImg.style.transform = '';
    return;
  }
  roomStagedImg.style.transform = `scale(1.32) translate(${panX}px, ${panY}px)`;
}

roomViewport.addEventListener('pointerdown', (e) => {
  if (!panMode || hasActiveSphere()) return;
  panDragging = true;
  startX = e.clientX - panX;
  startY = e.clientY - panY;
  roomViewport.setPointerCapture(e.pointerId);
});

roomViewport.addEventListener('pointermove', (e) => {
  if (!panMode || hasActiveSphere() || !panDragging) return;
  const maxX = roomViewport.clientWidth * 0.14;
  const maxY = roomViewport.clientHeight * 0.12;
  panX = Math.max(-maxX, Math.min(maxX, e.clientX - startX));
  panY = Math.max(-maxY, Math.min(maxY, e.clientY - startY));
  applyPanTransform();
});

roomViewport.addEventListener('pointerup', () => {
  panDragging = false;
});

roomViewport.addEventListener('dblclick', () => {
  if (!panMode || hasActiveSphere()) return;
  panX = 0;
  panY = 0;
  applyPanTransform();
});

function setViewerMode(mode) {
  activeViewerMode = mode;
  document.querySelectorAll('[data-viewer-mode]').forEach((b) => {
    b.classList.toggle('active', b.dataset.viewerMode === mode);
  });
  roomViewport.classList.remove('mode-staged', 'mode-pan360', 'mode-splat3d');
  panMode = mode === 'pan360';
  if (mode === 'staged') roomViewport.classList.add('mode-staged');
  if (mode === 'pan360') {
    roomViewport.classList.add('mode-pan360');
    panX = 0;
    panY = 0;
  }
  if (mode === 'splat3d') {
    roomViewport.classList.add('mode-splat3d');
  }
  syncPano360Display();
  applyPanTransform();
}

// Viewer mode toggle pills
document.querySelectorAll('[data-viewer-mode]').forEach((btn) => {
  btn.addEventListener('click', () => setViewerMode(btn.dataset.viewerMode));
});

function renderRoomThumbs() {
  roomThumbs.innerHTML = '';
  PENTHOUSE_ROOMS.forEach((room, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `thumb-btn ${idx === currentRoomIdx ? 'active' : ''}`;
    const badge360 = room.pano360 ? '<em class="thumb-360-tag">360°</em>' : '';
    btn.innerHTML = `<img src="${room.staged}" alt="${room.name}" loading="lazy" width="240" height="150" />${badge360}<span>${room.shortName}</span>`;
    btn.addEventListener('click', () => selectRoom(idx, true));
    roomThumbs.appendChild(btn);
  });
}

let explorer3D = null;

function selectRoom(index, sync3D = false) {
  currentRoomIdx = (index + PENTHOUSE_ROOMS.length) % PENTHOUSE_ROOMS.length;
  const room = PENTHOUSE_ROOMS[currentRoomIdx];
  roomViewport.classList.toggle('is-portrait', room.id === 'exterior');
  roomStagedImg.src = room.staged;
  roomStagedImg.alt = `${room.name} — finished staged render`;
  roomRawImg.src = room.raw;
  roomRawImg.alt = `${room.name} — original unfinished photo`;
  roomTag.textContent = room.tag;
  roomTitle.textContent = room.name;
  roomDesc.textContent = room.description;
  roomCounter.textContent = `${String(currentRoomIdx + 1).padStart(2, '0')} / ${String(PENTHOUSE_ROOMS.length).padStart(2, '0')}`;
  panX = 0;
  panY = 0;
  syncPano360Display();
  applyPanTransform();

  roomThumbs.querySelectorAll('.thumb-btn').forEach((el, idx) => {
    el.classList.toggle('active', idx === currentRoomIdx);
  });
  if (sync3D && explorer3D) {
    explorer3D.flyToRoom(room.id);
  }
}

document.getElementById('prevRoomBtn').addEventListener('click', () => selectRoom(currentRoomIdx - 1, true));
document.getElementById('nextRoomBtn').addEventListener('click', () => selectRoom(currentRoomIdx + 1, true));

renderRoomThumbs();
selectRoom(0, false);

// Direct link helper: ?mode=360 or ?mode=splat launches straight into the viewer
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('mode') === '360') {
  selectRoom(1, false); // Start facing Dining & Kitchen in Living/Dining panorama
  setViewerMode('pan360');
  requestAnimationFrame(() => {
    document.getElementById('room-studio')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
} else if (urlParams.get('mode') === 'splat') {
  selectRoom(1, false);
  setViewerMode('splat3d');
  requestAnimationFrame(() => {
    document.getElementById('room-studio')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
}

// ---------- 2. INTERACTIVE 3D EXPLORER ----------
explorer3D = init3DExplorer({
  container: document.getElementById('stage3dContainer'),
  canvas: document.getElementById('scene3dCanvas'),
  hotspotsLayer: document.getElementById('hotspotsLayer'),
  rooms: PENTHOUSE_ROOMS,
  onSelectRoom(roomId) {
    const idx = PENTHOUSE_ROOMS.findIndex((r) => r.id === roomId);
    if (idx !== -1) {
      selectRoom(idx, false);
      document.getElementById('room-studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
});
explorer3D.setActivePin(PENTHOUSE_ROOMS[0].id);

document.querySelectorAll('[data-3d-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-3d-mode]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    explorer3D.setMode(btn.dataset['3dMode']);
  });
});

document.querySelectorAll('[data-floor]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-floor]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    explorer3D.focusFloor(Number(btn.dataset.floor));
  });
});

document.getElementById('heroPlayDrone').addEventListener('click', () => {
  document.getElementById('explorer-3d').scrollIntoView({ behavior: 'smooth' });
  document.querySelectorAll('[data-3d-mode]').forEach((b) => b.classList.toggle('active', b.dataset['3dMode'] === 'drone'));
  explorer3D.setMode('drone');
});

// ---------- 3. CHOOSE YOUR OWN KITCHEN ----------
const kitchenHeroImg = document.getElementById('kitchenHeroImg');
const kitchenAngleLabel = document.getElementById('kitchenAngleLabel');
const kitchenAngles = document.getElementById('kitchenAngles');
const kitchenDims = document.getElementById('kitchenDims');
const kitchenName = document.getElementById('kitchenName');
const kitchenSummary = document.getElementById('kitchenSummary');
const kitchenFeatures = document.getElementById('kitchenFeatures');

function renderKitchen(key) {
  const k = KITCHEN_OPTIONS[key];
  kitchenDims.textContent = k.dimensions;
  kitchenName.textContent = k.name;
  kitchenSummary.textContent = k.summary;
  kitchenFeatures.innerHTML = k.features.map((f) => `<li>${f}</li>`).join('');
  kitchenHeroImg.src = k.views[0].src;
  kitchenAngleLabel.textContent = k.views[0].label;

  kitchenAngles.innerHTML = '';
  k.views.forEach((v, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `kitchen-angle-btn ${idx === 0 ? 'active' : ''}`;
    btn.title = v.label;
    btn.innerHTML = `<img src="${v.src}" alt="${k.name} — ${v.label}" loading="lazy" width="320" height="213" />`;
    btn.addEventListener('click', () => {
      kitchenHeroImg.src = v.src;
      kitchenAngleLabel.textContent = v.label;
      kitchenAngles.querySelectorAll('.kitchen-angle-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
    });
    kitchenAngles.appendChild(btn);
  });
}

document.querySelectorAll('[data-kitchen]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-kitchen]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderKitchen(btn.dataset.kitchen);
  });
});

renderKitchen('large');

// ---------- 4. CINEMA VIDEO MODAL DIALOG (closedby="any" + Safari fallback) ----------
const videoDialog = document.getElementById('videoDialog');
const dialogVideoPlayer = document.getElementById('dialogVideoPlayer');
const videoDialogTitle = document.getElementById('videoDialogTitle');
const videoDialogTag = document.getElementById('videoDialogTag');

const VIDEO_CATALOG = {
  walkaround: {
    tag: 'Full Interior Tour · 10 Staged Spaces',
    title: 'Penthouse 360° Walk-Around Tour',
    src: './media/videos/penthouse-walkaround-360.mp4'
  },
  drone: {
    tag: 'Aerial Showcase · Exterior to Penthouse',
    title: 'Drone-Style Exterior & Terrace Fly-Through',
    src: './media/videos/penthouse-drone-flythrough.mp4'
  }
};

function openVideoModal(key) {
  const item = VIDEO_CATALOG[key];
  if (!item) return;
  videoDialogTag.textContent = item.tag;
  videoDialogTitle.textContent = item.title;
  dialogVideoPlayer.src = item.src;
  videoDialog.showModal();
  dialogVideoPlayer.play().catch(() => {});
}

document.querySelectorAll('[data-open-video]').forEach((btn) => {
  btn.addEventListener('click', () => openVideoModal(btn.dataset.openVideo));
});

document.getElementById('openWalkaroundBtn').addEventListener('click', () => openVideoModal('walkaround'));

videoDialog.addEventListener('close', () => {
  dialogVideoPlayer.pause();
  dialogVideoPlayer.currentTime = 0;
});

// Mandatory light-dismiss fallback for browsers without closedBy support (e.g. Safari)
if (!('closedBy' in HTMLDialogElement.prototype)) {
  videoDialog.addEventListener('click', (event) => {
    if (event.target !== videoDialog) return;
    const rect = videoDialog.getBoundingClientRect();
    const isDialogContent =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (isDialogContent) return;
    videoDialog.close();
  });
}

// Hover preview on video cards
document.querySelectorAll('.video-poster').forEach((poster) => {
  const vid = poster.querySelector('video');
  poster.addEventListener('mouseenter', () => vid.play().catch(() => {}));
  poster.addEventListener('mouseleave', () => {
    vid.pause();
    vid.currentTime = 0;
  });
});

// ---------- 5. ALL 3 APARTMENTS SPEC CARDS ----------
const apartmentsGrid = document.getElementById('apartmentsGrid');
apartmentsGrid.innerHTML = APARTMENTS.map(
  (apt) => `
  <article class="apt-card ${apt.status === 'live' ? 'featured' : ''}">
    <span class="apt-badge">${apt.badge}</span>
    <h3>${apt.title}</h3>
    <p class="apt-subtitle">${apt.subtitle}</p>
    <div class="apt-highlights">
      ${apt.highlights.map((h) => `<div><small>${h.label}</small><strong>${h.value}</strong></div>`).join('')}
    </div>
    <ul class="apt-specs">
      ${apt.specs.map((s) => `<li>${s}</li>`).join('')}
    </ul>
  </article>
`
).join('');
