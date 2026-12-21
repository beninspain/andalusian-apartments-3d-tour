import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Interactive 3D Architectural Explorer ("Dollhouse / Bird's-Eye") for Andalusian Residences.
 * Geometrically modeled to match the real asymmetric tapered footprint along MA-112:
 * - Wide West (downhill) wing with garage, paired arched balconies & huge South-West wrap-around terrace
 * - Tapered chamfered East (uphill) street corner with ochre-hooded windows & dual front doors
 * - Sloped hillside terrain on the North-West rear and rising road along the South front
 * - Removable asymmetric hipped terracotta roof with ochre cornice, light-well & twin chimneys
 */
export function init3DExplorer({ container, canvas, hotspotsLayer, rooms, onSelectRoom }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x171512);
  scene.fog = new THREE.FogExp2(0x171512, 0.015);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 160);
  camera.position.set(-10.5, 13.5, 15.5);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minDistance = 6.5;
  controls.maxDistance = 36;
  controls.target.set(-0.4, 5.8, 0.2);

  // Mediterranean Golden Sunlight + Sky Fill
  const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3b352e, 0.95);
  scene.add(hemiLight);

  const sun = new THREE.DirectionalLight(0xfff1d6, 2.25);
  sun.position.set(16, 26, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 70;
  sun.shadow.camera.left = -20;
  sun.shadow.camera.right = 20;
  sun.shadow.camera.top = 20;
  sun.shadow.camera.bottom = -20;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rimLight = new THREE.DirectionalLight(0x9bc4ff, 0.55);
  rimLight.position.set(-16, 12, -16);
  scene.add(rimLight);

  // Materials
  const stuccoMat = new THREE.MeshStandardMaterial({ color: 0xf6f2ec, roughness: 0.78 });
  const stuccoDimMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd6, roughness: 0.84 });
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xd99b2e, roughness: 0.62 });
  // Procedural Andalusian terracotta barrel-tile texture for the pitched roof
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = 256;
  tileCanvas.height = 256;
  const tctx = tileCanvas.getContext('2d');
  tctx.fillStyle = '#9c5c3b';
  tctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    for (let col = 0; col < 16; col++) {
      const x = col * 16;
      const shade = ((row * 7 + col * 13) % 5) * 4 - 8;
      const grad = tctx.createLinearGradient(x, y, x + 16, y);
      grad.addColorStop(0, `rgb(${128 + shade}, ${74 + shade}, ${48 + shade})`);
      grad.addColorStop(0.45, `rgb(${182 + shade}, ${112 + shade}, ${74 + shade})`);
      grad.addColorStop(1, `rgb(${112 + shade}, ${62 + shade}, ${38 + shade})`);
      tctx.fillStyle = grad;
      tctx.fillRect(x, y, 16, 15);
    }
    // Subtle horizontal course shadow line
    tctx.fillStyle = 'rgba(42, 22, 12, 0.42)';
    tctx.fillRect(0, y + 14, 256, 2);
  }
  const roofTileTex = new THREE.CanvasTexture(tileCanvas);
  roofTileTex.colorSpace = THREE.SRGBColorSpace;
  roofTileTex.wrapS = THREE.RepeatWrapping;
  roofTileTex.wrapT = THREE.RepeatWrapping;
  roofTileTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const roofTileMat = new THREE.MeshStandardMaterial({
    map: roofTileTex,
    roughness: 0.76,
    side: THREE.DoubleSide
  });

  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb96840, roughness: 0.72 });
  const basementRedMat = new THREE.MeshStandardMaterial({ color: 0x8d3e31, roughness: 0.82 });
  const terraceTileMat = new THREE.MeshStandardMaterial({ color: 0xc88a62, roughness: 0.66 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xb0a392, roughness: 0.88 });
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x3d3b38, roughness: 0.94 });
  const hillGrassMat = new THREE.MeshStandardMaterial({ color: 0x56643c, roughness: 0.95 });
  const cypressMat = new THREE.MeshStandardMaterial({ color: 0x3a4d2c, roughness: 0.9 });
  const floorTileMat = new THREE.MeshStandardMaterial({ color: 0xd8d1c7, roughness: 0.44 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x22303a,
    roughness: 0.12,
    metalness: 0.12,
    transmission: 0.35,
    transparent: true,
    opacity: 0.78
  });
  const anthraciteMat = new THREE.MeshStandardMaterial({ color: 0x242424, roughness: 0.42, metalness: 0.3 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.38, metalness: 0.65 });
  const graniteMat = new THREE.MeshStandardMaterial({ color: 0x1b1a19, roughness: 0.34, metalness: 0.15 });
  const whiteGlossMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.14, metalness: 0.05 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xc29b6c, roughness: 0.58 });
  const linenMat = new THREE.MeshStandardMaterial({ color: 0xe9dfd2, roughness: 0.9 });
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x5c6e4c, roughness: 0.85 });

  // ---------- GEOMETRY HELPERS ----------
  // Convert top-down [x, z] footprint points (counter-clockwise in XZ? We map (x, -z) then rotateX(-PI/2))
  function makePlanShape(ptsXZ, holesXZ = []) {
    const shape = new THREE.Shape();
    ptsXZ.forEach(([x, z], i) => {
      if (i === 0) shape.moveTo(x, -z);
      else shape.lineTo(x, -z);
    });
    shape.closePath();
    holesXZ.forEach((hPts) => {
      const hole = new THREE.Path();
      hPts.forEach(([x, z], i) => {
        if (i === 0) hole.moveTo(x, -z);
        else hole.lineTo(x, -z);
      });
      hole.closePath();
      shape.holes.push(hole);
    });
    return shape;
  }

  function addExtruded(parent, ptsXZ, yBottom, height, mat, bevel = false, holesXZ = []) {
    const shape = makePlanShape(ptsXZ, holesXZ);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: bevel,
      bevelThickness: bevel ? 0.04 : 0,
      bevelSize: bevel ? 0.04 : 0,
      bevelSegments: 2
    });
    geom.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addBox(parent, w, h, d, x, y, z, mat, rotY = 0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Place a thin wall segment from p1=[x1,z1] to p2=[x2,z2]
  function addWallSegment(parent, p1, p2, yBottom, height, thickness, mat) {
    const dx = p2[0] - p1[0];
    const dz = p2[1] - p1[1];
    const len = Math.hypot(dx, dz);
    const midX = (p1[0] + p2[0]) / 2;
    const midZ = (p1[1] + p2[1]) / 2;
    const angle = -Math.atan2(dz, dx);
    return addBox(parent, len, height, thickness, midX, yBottom + height / 2, midZ, mat, angle);
  }

  // Place a decorative balustrade with white top/bottom rails and spaced vertical balusters
  function addBalustrade(parent, p1, p2, yBase, height = 0.78) {
    const dx = p2[0] - p1[0];
    const dz = p2[1] - p1[1];
    const len = Math.hypot(dx, dz);
    const angle = -Math.atan2(dz, dx);
    const group = new THREE.Group();
    group.position.set(p1[0], yBase, p1[1]);
    group.rotation.y = angle;

    // Bottom plinth & top coping rail
    addBox(group, len, 0.12, 0.18, len / 2, 0.06, 0, stuccoMat);
    addBox(group, len, 0.1, 0.2, len / 2, height - 0.05, 0, stuccoMat);

    // Spaced balusters
    const count = Math.max(2, Math.floor(len / 0.34));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const bx = t * len;
      const isCorner = i === 0 || i === count;
      if (isCorner) {
        addBox(group, 0.24, height + 0.08, 0.24, bx, (height + 0.08) / 2, 0, stuccoMat);
        // Andalusian corner finial
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 8), stuccoMat);
        finial.position.set(bx, height + 0.2, 0);
        group.add(finial);
      } else {
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, height - 0.18, 8), stuccoDimMat);
        bal.position.set(bx, height / 2, 0);
        bal.castShadow = true;
        group.add(bal);
      }
    }
    parent.add(group);
  }

  // Place a window with optional ochre Andalusian hood trim along a wall segment
  function addWallWindow(parent, p1, p2, t, yCenter, w, h, { ochreHood = false, grille = false, offset = 0.08 } = {}) {
    const dx = p2[0] - p1[0];
    const dz = p2[1] - p1[1];
    const len = Math.hypot(dx, dz);
    const nx = dz / len; // outward normal for CCW vs CW handled by offset sign
    const nz = -dx / len;
    const wx = p1[0] + dx * t + nx * offset;
    const wz = p1[1] + dz * t + nz * offset;
    const angle = -Math.atan2(dz, dx);

    const g = new THREE.Group();
    g.position.set(wx, yCenter, wz);
    g.rotation.y = angle;

    addBox(g, w + 0.12, h + 0.12, 0.1, 0, 0, 0, anthraciteMat);
    addBox(g, w, h, 0.12, 0, 0, 0.01, glassMat);

    if (ochreHood) {
      // Sculpted Andalusian ochre hood + stepped corbel sill
      addBox(g, w + 0.36, 0.14, 0.24, 0, h / 2 + 0.12, 0.08, ochreMat);
      addBox(g, w + 0.24, 0.1, 0.2, 0, h / 2 + 0.22, 0.05, ochreMat);
      addBox(g, w + 0.36, 0.12, 0.26, 0, -h / 2 - 0.1, 0.1, ochreMat);
      addBox(g, w + 0.18, 0.18, 0.18, 0, -h / 2 - 0.23, 0.06, ochreMat);
    }
    if (grille) {
      // Delicate open silver-grey Andalusian iron window grille (vertical bars + horizontal crossbars)
      const bars = Math.max(4, Math.round(w / 0.17));
      for (let i = 0; i <= bars; i++) {
        const gx = -w / 2 + (i / bars) * w;
        addBox(g, 0.024, h + 0.02, 0.024, gx, 0, 0.12, ironMat);
      }
      addBox(g, w + 0.06, 0.03, 0.03, 0, h / 2 - 0.02, 0.12, ironMat);
      addBox(g, w + 0.06, 0.03, 0.03, 0, -h / 2 + 0.16, 0.12, ironMat);
      addBox(g, w + 0.06, 0.03, 0.03, 0, -h / 2 + 0.02, 0.12, ironMat);
    }
    parent.add(g);
  }

  // ---------- REAL-WORLD ASYMMETRIC FOOTPRINT POLYGON (Matched to Google Earth + Cam. de Archez) ----------
  // -X = West (downhill/hillside), +X = East (uphill front-door corner)
  // -Z = North (rear wall angled ~15 deg), +Z = South (straight horizontal MA-112 street facade!)
  const NW = [-6.8, -4.1];
  const NE = [7.1, -0.4];
  const SE = [5.4, 3.6];
  const SW = [-7.8, 3.6];

  const BUILDING_FOOTPRINT = [SW, SE, NE, NW];

  // Interpolate cleanly along the straight South road facade (SW -> SE) and West hillside wall (SW -> NW)
  const southPt = (t) => [SW[0] + (SE[0] - SW[0]) * t, SW[1] + (SE[1] - SW[1]) * t];
  const westPt = (t) => [SW[0] + (NW[0] - SW[0]) * t, SW[1] + (NW[1] - SW[1]) * t];

  // Floors 1 & 2 indoor footprint: notched inward at the South-West corner to create the TRUE open wrap-around arched corner loggia!
  const LOGGIA_S_END = southPt(0.34);     // Right end of the 2 South arches
  const LOGGIA_W_END = westPt(0.32);      // North end of the 1 West wrap-around arch
  const LOGGIA_INNER = [-3.65, 1.32];     // Recessed inner corner inside the open loggia!
  const FLOOR12_INDOOR = [LOGGIA_W_END, LOGGIA_INNER, LOGGIA_S_END, SE, NE, NW];

  // Penthouse (Floor 3) indoor footprint matched directly to Google Earth overhead:
  // North rear wall & main roof ridge run parallel at ~15 deg; South roof eave runs parallel to the ridge,
  // creating the deep SW terrace wedge that narrows cleanly moving East toward MA-112!
  const P_SW_WEST = [-7.3, -0.25];
  const P_MID = [-3.55, 0.72];       // Left setback corner (exact step-out seen on Google Earth)
  const P_STEP_IN = [-3.2, 1.52];    // Step forward onto main straight South roof plane
  const P_SOUTH_FLUSH = southPt(0.70); // Meets flush South street wall just East of 1st street window
  const PENTHOUSE_INDOOR = [P_SW_WEST, P_MID, P_STEP_IN, P_SOUTH_FLUSH, SE, NE, NW];

  // Exact main roof ridge (strictly parallel to North wall NW -> NE at ~14.9 deg!)
  const eaveY = 9.09;
  const ridgeY = 10.42;
  const northDx = NE[0] - NW[0];
  const northDz = NE[1] - NW[1];
  const northLen = Math.hypot(northDx, northDz);
  // Unit vectors: uDir along North wall (West -> East), vDir strictly 90° perpendicular uphill toward ridge
  const uDir = [northDx / northLen, northDz / northLen];
  const vDir = [-uDir[1], uDir[0]]; // Since uDir ≈ (+0.966, +0.258), vDir ≈ (-0.258, +0.966) points South-uphill!
  const ridgeDist = 2.95; // Constant perpendicular plan depth of the North roof slope
  const northPlanePt = (s, t, yOffset = 0) => [
    NW[0] + uDir[0] * s + vDir[0] * t,
    eaveY + (ridgeY - eaveY) * (t / ridgeDist) + yOffset,
    NW[1] + uDir[1] * s + vDir[1] * t
  ];

  // Ridge endpoints strictly on the North roof plane at t = ridgeDist
  const rW3 = northPlanePt(2.85, ridgeDist);
  const rE3 = northPlanePt(11.35, ridgeDist);
  const rW = [rW3[0], rW3[2]];
  const rE = [rE3[0], rE3[2]];

  // 100% PERFECT 90°-CORNERED RECTANGLE light well pushed FLUSH against the North back wall (only narrow roof eave overhang behind it!)
  const lwS0 = 4.65;
  const lwS1 = 6.55;  // Exact 1.90m width
  const lwT0 = 0.16;  // Flush against the North back wall (0.14m wall thickness + 0.02m clearance)
  const lwT1 = 2.08;  // Exact 1.92m depth into the floorplate
  const lwBL3 = northPlanePt(lwS0, lwT0, 0.08);
  const lwBR3 = northPlanePt(lwS1, lwT0, 0.08);
  const lwTR3 = northPlanePt(lwS1, lwT1, 0.08);
  const lwTL3 = northPlanePt(lwS0, lwT1, 0.08);
  // Helper: convert clean building-local (s=meters East along North wall, t=meters South perpendicular from North wall) to world [x, z]
  const localXZ = (s, t) => [
    NW[0] + uDir[0] * s + vDir[0] * t,
    NW[1] + uDir[1] * s + vDir[1] * t
  ];
  const buildingYaw = -Math.atan2(uDir[1], uDir[0]); // Align boxes cleanly parallel to North wall (~ -14.9 deg)

  // Communal Stairwell Core in the North-East corner directly behind the far-right East entrance door (SE->NE t=0.78)!
  const stS0 = 11.45;
  const stS1 = 13.75;
  const stT0 = 0.18;
  const stT1 = 2.15;
  const STAIRWELL_HOLE = [
    localXZ(stS0, stT0),
    localXZ(stS0, stT1),
    localXZ(stS1, stT1),
    localXZ(stS1, stT0)
  ];

  // 2D XZ footprint of the perfectly rectangular vertical light-well shaft intersecting Floors 3, 2 & 1 top to bottom!
  const LIGHT_WELL_HOLE = [
    [lwBL3[0], lwBL3[2]],
    [lwTL3[0], lwTL3[2]],
    [lwTR3[0], lwTR3[2]],
    [lwBR3[0], lwBR3[2]]
  ];

  // ---------- SITE: SLOPED MA-112 ROAD, BASE PLAZA & WEST HILLSIDE ----------
  const siteGroup = new THREE.Group();
  scene.add(siteGroup);

  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(22, 23, 0.6, 56),
    new THREE.MeshStandardMaterial({ color: 0x201e1b, roughness: 0.94 })
  );
  ground.position.y = -0.35;
  ground.receiveShadow = true;
  siteGroup.add(ground);

  const gridHelper = new THREE.GridHelper(38, 38, 0x342f29, 0x23201c);
  gridHelper.position.y = -0.02;
  siteGroup.add(gridHelper);

  // Sloped street MA-112 rising gently from West (-X, lower) to East (+X, higher)
  const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 4.6), roadMat);
  roadMesh.position.set(0.2, 0.35, 6.2);
  roadMesh.rotation.z = 0.085; // Uphill toward East (+X) matching Cam. de Archez slope
  roadMesh.rotation.y = 0.04;
  roadMesh.receiveShadow = true;
  siteGroup.add(roadMesh);

  // Elevated East front-door entry platform (sits at Level 1 height y=2.15 with retaining wall down to sloped street!)
  addBox(siteGroup, 4.2, 2.15, 5.2, 7.6, 1.075, 1.85, stoneMat, -0.36);
  // Retaining wall cap along street edge of entry patio
  addBox(siteGroup, 4.3, 0.14, 0.24, 7.0, 2.18, 4.15, stuccoDimMat, -0.36);

  // Grassy Andalusian hillside rising along the West & North-West rear side
  const hillGeom = new THREE.ConeGeometry(8.2, 5.2, 7);
  const hill = new THREE.Mesh(hillGeom, hillGrassMat);
  hill.scale.set(1.15, 0.9, 1.3);
  hill.position.set(-11.2, 2.1, -2.8);
  hill.receiveShadow = true;
  siteGroup.add(hill);

  // Rear hillside embankment behind North wall
  const rearHill = new THREE.Mesh(new THREE.BoxGeometry(16, 3.0, 5.5), hillGrassMat);
  rearHill.position.set(-0.5, 1.3, -6.5);
  rearHill.rotation.y = -0.24;
  rearHill.rotation.x = 0.18;
  rearHill.receiveShadow = true;
  siteGroup.add(rearHill);

  // Mediterranean cypress trees on the West hillside (visible in rear/side photo)
  [
    [-9.6, 3.4, -3.8, 3.2],
    [-10.6, 3.6, -2.5, 3.6],
    [-9.2, 3.1, -5.0, 2.8]
  ].forEach(([tx, ty, tz, th]) => {
    const tree = new THREE.Mesh(new THREE.ConeGeometry(0.62, th, 9), cypressMat);
    tree.position.set(tx, ty, tz);
    tree.castShadow = true;
    siteGroup.add(tree);
  });

  // ---------- BUILDING ROOT ----------
  const building = new THREE.Group();
  scene.add(building);

  // Helper: Build an arched wall panel (with N semi-circular arch cutouts) + open white balustrade + stepped ochre corbel
  function buildArchedSpan(parent, pStart, pEnd, yBase, archCount, { hasTopEave = false, eaveExtraRight = 0 } = {}) {
    const dx = pEnd[0] - pStart[0];
    const dz = pEnd[1] - pStart[1];
    const spanLen = Math.hypot(dx, dz);
    const angle = -Math.atan2(dz, dx);
    const archH = 2.08;

    const g = new THREE.Group();
    g.position.set(pStart[0], yBase, pStart[1]);
    g.rotation.y = angle;

    // Extruded stucco wall with true semi-circular arch openings
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(spanLen, 0);
    shape.lineTo(spanLen, archH);
    shape.lineTo(0, archH);
    shape.closePath();

    const bayW = spanLen / archCount;
    for (let i = 0; i < archCount; i++) {
      const cx = (i + 0.5) * bayW;
      const r = Math.min(bayW * 0.41, 0.92);
      const springY = 1.05;
      const hole = new THREE.Path();
      hole.moveTo(cx - r, 0.02);
      hole.lineTo(cx + r, 0.02);
      hole.lineTo(cx + r, springY);
      hole.absarc(cx, springY, r, 0, Math.PI, false);
      hole.lineTo(cx - r, 0.02);
      shape.holes.push(hole);
    }

    const wallGeom = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
    const wallMesh = new THREE.Mesh(wallGeom, stuccoMat);
    wallMesh.position.set(0, 0.14, -0.12);
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    g.add(wallMesh);

    // Stepped ochre molded corbel ledge wrapping cleanly along the outer face
    addBox(g, spanLen + 0.24, 0.14, 0.48, spanLen / 2, 0.07, 0.12, ochreMat);
    addBox(g, spanLen + 0.14, 0.12, 0.36, spanLen / 2, -0.05, 0.08, ochreMat);

    // Open white balustrade (top/bottom rails + individual balusters + corner/mid piers with finials)
    addBox(g, spanLen + 0.06, 0.08, 0.16, spanLen / 2, 0.78, 0.14, stuccoMat);
    addBox(g, spanLen + 0.06, 0.1, 0.16, spanLen / 2, 0.2, 0.14, stuccoMat);
    for (let i = 0; i < archCount; i++) {
      const x0 = i * bayW + 0.24;
      const x1 = (i + 1) * bayW - 0.24;
      for (let bx = x0; bx <= x1; bx += 0.22) {
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.5, 8), stuccoDimMat);
        bal.position.set(bx, 0.49, 0.14);
        bal.castShadow = true;
        g.add(bal);
      }
    }
    for (let i = 0; i <= archCount; i++) {
      const px = i * bayW;
      addBox(g, 0.24, 0.78, 0.24, px, 0.52, 0.14, stuccoMat);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.2, 8), stuccoMat);
      finial.position.set(px, 1.0, 0.14);
      g.add(finial);
    }

    if (hasTopEave) {
      const eaveLen = spanLen + eaveExtraRight + 0.28;
      const eaveCenter = (spanLen + eaveExtraRight) / 2;
      addBox(g, eaveLen, 0.18, 0.52, eaveCenter, archH + 0.18, 0.14, ochreMat);
      addBox(g, eaveLen + 0.08, 0.1, 0.58, eaveCenter, archH + 0.3, 0.18, terracottaMat);
    }

    parent.add(g);
  }

  // Helper: True wrap-around corner loggia (1 West arch + 2 South arches wrapping SW corner) + adjacent Juliet balcony!
  function addArchedBalconySuite(parent, yBase, hasTopTerracottaEave = false) {
    // Loggia floor slab (terracotta) filling the carved-out SW corner
    addExtruded(parent, [SW, LOGGIA_S_END, LOGGIA_INNER, LOGGIA_W_END], yBase - 0.02, 0.16, terraceTileMat);
    // Loggia ceiling soffit slab directly above the corner loggia
    addExtruded(parent, [SW, LOGGIA_S_END, LOGGIA_INNER, LOGGIA_W_END], yBase + 2.08, 0.16, stuccoMat);

    // Wrap-around West arch (LOGGIA_W_END -> SW) + 2 South arches (SW -> LOGGIA_S_END)
    buildArchedSpan(parent, LOGGIA_W_END, SW, yBase, 1, { hasTopEave: hasTopTerracottaEave, eaveExtraRight: 0 });
    buildArchedSpan(parent, SW, LOGGIA_S_END, yBase, 2, {
      hasTopEave: hasTopTerracottaEave,
      eaveExtraRight: hasTopTerracottaEave ? 4.4 : 0
    });

    // Adjacent Juliet balcony on South wall immediately right of LOGGIA_S_END
    const sAngle = -Math.atan2(SE[1] - SW[1], SE[0] - SW[0]);
    const g = new THREE.Group();
    g.position.set(LOGGIA_S_END[0], yBase, LOGGIA_S_END[1]);
    g.rotation.y = sAngle;

    const jx = 1.05;
    const jw = 1.05;
    addBox(g, jw - 0.08, 1.66, 0.12, jx, 1.04, 0.04, glassMat);
    addBox(g, jw, 1.72, 0.08, jx, 1.04, 0.01, anthraciteMat);
    addBox(g, jw + 0.26, 0.14, 0.44, jx, 0.15, 0.22, ochreMat);
    addBox(g, jw + 0.12, 0.14, 0.32, jx, 0.03, 0.16, ochreMat);
    // Open silver-grey metallic iron railing
    addBox(g, jw + 0.16, 0.032, 0.032, jx, 0.98, 0.38, ironMat);
    addBox(g, jw + 0.16, 0.032, 0.032, jx, 0.36, 0.38, ironMat);
    addBox(g, jw + 0.16, 0.032, 0.032, jx, 0.24, 0.38, ironMat);
    for (let i = 0; i <= 7; i++) {
      const bx = jx - (jw + 0.12) / 2 + (i / 7) * (jw + 0.12);
      addBox(g, 0.024, 0.74, 0.024, bx, 0.61, 0.38, ironMat);
    }
    [-1, 1].forEach((side) => {
      const sx = jx + side * ((jw + 0.12) / 2);
      addBox(g, 0.03, 0.03, 0.34, sx, 0.98, 0.21, ironMat);
      addBox(g, 0.03, 0.03, 0.34, sx, 0.24, 0.21, ironMat);
    });
    parent.add(g);
  }

  // 1. LEVEL 0 — LOWER BASEMENT: PARKING GARAGE & STORAGE (y: 0.0 -> 2.15)
  const garageGroup = new THREE.Group();
  addExtruded(garageGroup, BUILDING_FOOTPRINT, 0.0, 0.52, terracottaMat); // Warm brick/stone lower plinth
  addExtruded(garageGroup, BUILDING_FOOTPRINT, 0.52, 1.63, stuccoDimMat);

  // Signature terracotta-red waterproof retaining finish on the South-West half of the West basement wall
  addWallSegment(garageGroup, westPt(0.45), SW, 0.0, 2.15, 0.16, basementRedMat);
  addWallSegment(garageGroup, NW, westPt(0.45), 0.0, 2.15, 0.16, stoneMat);

  // Tall grey garage entrance door on far West downhill side of straight South street wall
  addWallWindow(garageGroup, SW, SE, 0.07, 1.08, 1.68, 1.85, { offset: -0.06 });
  // 3 wide horizontal barred basement windows stepping smoothly uphill along Cam. de Archez
  addWallWindow(garageGroup, SW, SE, 0.23, 1.24, 1.28, 0.72, { grille: true, offset: -0.05 });
  addWallWindow(garageGroup, SW, SE, 0.41, 1.12, 1.32, 0.72, { grille: true, offset: -0.05 });
  addWallWindow(garageGroup, SW, SE, 0.72, 0.95, 1.42, 0.68, { grille: true, offset: -0.05 });
  building.add(garageGroup);

  // 2. LEVEL 1 — APARTMENT 1 (y: 2.15 -> 4.4, open SW wrap-around arched loggia + light well + NE stairwell cutout)
  const floor1Group = new THREE.Group();
  addExtruded(floor1Group, FLOOR12_INDOOR, 2.15, 2.25, stuccoMat, false, [LIGHT_WELL_HOLE, STAIRWELL_HOLE]);
  addArchedBalconySuite(floor1Group, 2.18, false);
  // West wall Floor 1: 1 wide barred window (rear-left) + 1 smaller barred square window (mid-right) matching West elevation photo!
  addWallWindow(floor1Group, NW, SW, 0.34, 3.25, 1.32, 0.92, { grille: true, offset: -0.06 });
  addWallWindow(floor1Group, NW, SW, 0.62, 3.25, 0.72, 0.78, { grille: true, offset: -0.06 });

  // 3 iconic evenly spaced ochre-hooded iron-grille windows along the straight South street facade
  [0.57, 0.72, 0.87].forEach((t) =>
    addWallWindow(floor1Group, SW, SE, t, 3.25, 0.88, 1.12, { ochreHood: true, grille: true, offset: -0.06 })
  );

  // East entry facade (SE -> NE, sitting on elevated patio y=2.15!): 1 ochre window + 2 front entrance doors
  addWallWindow(floor1Group, SE, NE, 0.22, 3.22, 0.88, 1.12, { ochreHood: true, grille: true, offset: -0.06 });
  addWallWindow(floor1Group, SE, NE, 0.54, 3.12, 0.84, 1.92, { offset: -0.06 }); // Entrance Door 1
  addWallWindow(floor1Group, SE, NE, 0.78, 3.12, 0.84, 1.92, { offset: -0.06 }); // Entrance Door 2
  // Terracotta flower pots on the elevated East patio beside entrance doors
  [
    [6.35, 3.1],
    [7.2, 1.0],
    [7.6, -0.1]
  ].forEach(([px, pz]) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.42, 10), terracottaMat);
    pot.position.set(px, 2.36, pz);
    floor1Group.add(pot);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), oliveMat);
    bush.position.set(px, 2.8, pz);
    floor1Group.add(bush);
  });
  building.add(floor1Group);

  // 3. LEVEL 2 — APARTMENT 2 (y: 4.4 -> 6.65, open SW wrap-around arched loggia + light well + NE stairwell cutout)
  const floor2Group = new THREE.Group();
  addExtruded(floor2Group, FLOOR12_INDOOR, 4.4, 2.25, stuccoMat, false, [LIGHT_WELL_HOLE, STAIRWELL_HOLE]);
  addArchedBalconySuite(floor2Group, 4.42, true);
  // Continuous terracotta & ochre eave running along the West terrace overhang + projecting slightly past the setback
  const westEaveStart = westPt(0.56);
  addWallSegment(floor2Group, westEaveStart, LOGGIA_W_END, 6.56, 0.18, 0.46, ochreMat);
  addWallSegment(floor2Group, westEaveStart, LOGGIA_W_END, 6.68, 0.1, 0.56, terracottaMat);

  // 3 evenly spaced dark windows aligned directly above Floor 1's 3 ochre windows on straight South facade
  [0.57, 0.72, 0.87].forEach((t) =>
    addWallWindow(floor2Group, SW, SE, t, 5.5, 0.84, 1.05, { offset: -0.06 })
  );

  // East facade Floor 2: 2 dark windows on left + 1 ochre-hooded iron-grille window on right
  addWallWindow(floor2Group, SE, NE, 0.22, 5.52, 0.82, 1.05, { offset: -0.06 });
  addWallWindow(floor2Group, SE, NE, 0.48, 5.52, 0.82, 1.05, { offset: -0.06 });
  addWallWindow(floor2Group, SE, NE, 0.76, 5.52, 0.88, 1.12, { ochreHood: true, grille: true, offset: -0.06 });
  // West wall Floor 2: 1 wide rectangular window (rear-left) + 1 narrow window (mid-right under terrace eave)
  addWallWindow(floor2Group, NW, SW, 0.34, 5.45, 1.32, 0.92, { offset: -0.06 });
  addWallWindow(floor2Group, NW, SW, 0.62, 5.45, 0.66, 0.82, { offset: -0.06 });
  building.add(floor2Group);

  // 4. FLOOR 3: APARTMENT 3 PENTHOUSE — TRUE ASYMMETRIC L-SHAPED DOLLHOUSE + WRAP-AROUND SW TERRACE
  const penthouseGroup = new THREE.Group();
  building.add(penthouseGroup);

  // Terracotta rooftop terrace slab ONLY over the open South-West wrap-around terrace (zero terracotta stripe on North or East walls!)
  const TERRACE_SLAB_POLY = [SW, P_SOUTH_FLUSH, P_STEP_IN, P_MID, P_SW_WEST];
  addExtruded(penthouseGroup, TERRACE_SLAB_POLY, 6.65, 0.2, terraceTileMat);

  // Clean seamless white plaster backing on Floor 3 base under indoor polygon (punched for light well + NE stairwell!)
  addExtruded(penthouseGroup, PENTHOUSE_INDOOR, 6.65, 0.27, stuccoMat, false, [LIGHT_WELL_HOLE, STAIRWELL_HOLE]);

  // Clean unbroken white rear (North) facade cladding from bottom to roof eave (no ochre or terracotta strip on back!)
  addWallSegment(building, NW, NE, 0.0, 9.09, 0.14, stuccoMat);

  // Subtle terracotta eave trim around West terrace edge
  addWallSegment(penthouseGroup, P_SW_WEST, SW, 6.56, 0.14, 0.3, terracottaMat);

  // White Andalusian balustrades with finials wrapping the open South-West terrace along straight SW -> P_SOUTH_FLUSH!
  addBalustrade(penthouseGroup, P_SW_WEST, SW, 6.84, 0.82);        // West wrap-around edge
  addBalustrade(penthouseGroup, SW, P_SOUTH_FLUSH, 6.84, 0.82);    // Continuous straight South sea-view edge

  // Penthouse Interior Porcelain Floor (punched cleanly for BOTH the vertical light well AND the NE stairwell!)
  addExtruded(penthouseGroup, PENTHOUSE_INDOOR, 6.84, 0.08, floorTileMat, false, [LIGHT_WELL_HOLE, STAIRWELL_HOLE]);

  // Full-height Spanish patio-de-luces light well intersecting Floors 3, 2 & 1 top-to-bottom (visible in Cutaway AND Exterior!)
  const lwCutawayH = 1.65;
  addWallSegment(penthouseGroup, [lwBL3[0], lwBL3[2]], [lwBR3[0], lwBR3[2]], 6.92, lwCutawayH, 0.12, stuccoMat);
  addWallSegment(penthouseGroup, [lwBR3[0], lwBR3[2]], [lwTR3[0], lwTR3[2]], 6.92, lwCutawayH, 0.12, stuccoMat);
  addWallSegment(penthouseGroup, [lwTR3[0], lwTR3[2]], [lwTL3[0], lwTL3[2]], 6.92, lwCutawayH, 0.12, stuccoMat);
  addWallSegment(penthouseGroup, [lwTL3[0], lwTL3[2]], [lwBL3[0], lwBL3[2]], 6.92, lwCutawayH, 0.12, stuccoMat);

  // Stacked interior light-well windows on Floors 1, 2 & 3 facing into the vertical shaft
  [3.35, 5.55, 7.75].forEach((wy) => {
    addWallWindow(building, [lwTR3[0], lwTR3[2]], [lwTL3[0], lwTL3[2]], 0.5, wy, 0.72, 0.78, { offset: -0.05 });
    addWallWindow(building, [lwTL3[0], lwTL3[2]], [lwBL3[0], lwBL3[2]], 0.5, wy, 0.62, 0.72, { offset: -0.05 });
    addWallWindow(building, [lwBR3[0], lwBR3[2]], [lwTR3[0], lwTR3[2]], 0.5, wy, 0.62, 0.72, { offset: -0.05 });
  });
  // Light-well bottom patio floor at Level 1 base (y = 2.2)
  addExtruded(building, LIGHT_WELL_HOLE, 2.15, 0.1, floorTileMat);

  // ---------- COMMUNAL STAIRWELL FROM FAR-RIGHT ENTRANCE DOOR -> FLOOR 2 -> PENTHOUSE ----------
  // Build real U-shaped dog-leg staircases climbing inside the NE stairwell core (y: 2.15 -> 4.40 -> 6.92)!
  const stairGroup = new THREE.Group();
  building.add(stairGroup);

  // Helper to place a box in building-local (s, t, y) coordinates
  function addLocalBox(parent, s, t, y, wS, hY, dT, mat, extraRotY = 0) {
    const [wx, wz] = localXZ(s, t);
    return addBox(parent, wS, hY, dT, wx, y, wz, mat, buildingYaw + extraRotY);
  }

  // Entry floor landing inside Door 2 at Level 1 (y = 2.15)
  addExtruded(stairGroup, STAIRWELL_HOLE, 2.15, 0.12, floorTileMat);

  // Two full storey U-shaped flights: Level 1 -> Level 2 (2.25m rise), Level 2 -> Penthouse (2.52m rise)
  [
    { yStart: 2.22, yEnd: 4.45 },
    { yStart: 4.45, yEnd: 6.92 }
  ].forEach(({ yStart, yEnd }) => {
    const midY = (yStart + yEnd) / 2;
    const stepsPerFlight = 7;
    const rise = (yEnd - yStart) / (stepsPerFlight * 2);

    // Lower flight (along North side t=0.60, climbing West from s=13.2 -> s=11.9)
    for (let i = 0; i < stepsPerFlight; i++) {
      const s = 13.15 - (i / (stepsPerFlight - 1)) * 1.1;
      const y = yStart + (i + 0.5) * rise;
      addLocalBox(stairGroup, s, 0.64, y, 0.24, rise + 0.06, 0.82, stoneMat);
    }
    // Mid-landing platform at West end of stairwell (s=11.68)
    addLocalBox(stairGroup, 11.66, 1.16, midY, 0.46, 0.14, 1.9, floorTileMat);
    // Upper flight (along South side t=1.66, climbing East from s=11.9 -> s=13.2 to upper landing!)
    for (let i = 0; i < stepsPerFlight; i++) {
      const s = 12.0 + (i / (stepsPerFlight - 1)) * 1.12;
      const y = midY + (i + 0.5) * rise;
      addLocalBox(stairGroup, s, 1.66, y, 0.24, rise + 0.06, 0.82, stoneMat);
    }
    // Upper arrival landing platform at East end (s=13.45, connecting right into Penthouse foyer!)
    addLocalBox(stairGroup, 13.44, 1.66, yEnd - 0.04, 0.56, 0.14, 0.92, floorTileMat);
  });

  // Warm oak stair balustrade handrail along top Penthouse stair opening + central spine divider
  addLocalBox(stairGroup, 12.6, 1.16, 7.36, 1.6, 0.72, 0.08, stuccoDimMat);
  addLocalBox(stairGroup, 12.6, 1.16, 7.75, 1.66, 0.06, 0.11, oakMat);
  // Stairwell enclosure cutaway walls on Penthouse level (West & South walls with open doorway into Penthouse!)
  addWallSegment(penthouseGroup, localXZ(stS0, stT0), localXZ(stS0, stT1), 6.92, 1.45, 0.12, stuccoDimMat);
  addWallSegment(penthouseGroup, localXZ(stS0, stT1), localXZ(12.25, stT1), 6.92, 1.45, 0.12, stuccoDimMat); // South wall left of entry door
  addWallSegment(penthouseGroup, localXZ(13.15, stT1), localXZ(stS1, stT1), 6.92, 1.45, 0.12, stuccoDimMat); // South wall right of entry door
  // Penthouse front entry door leaf slightly ajar into the living/hallway!
  addLocalBox(penthouseGroup, 12.42, 2.38, 7.62, 0.07, 1.4, 0.72, oakMat, 0.65);

  // Penthouse Exterior Cutaway Walls (y: 6.92 -> 8.85)
  const wallH = 1.93;
  const wallBase = 6.92;
  // North rear wall (flush)
  addWallSegment(penthouseGroup, NW, NE, wallBase, wallH, 0.2, stuccoMat);
  // East street-corner gable wall (flush — 3 dark windows just like exterior-street.jpg!)
  addWallSegment(penthouseGroup, NE, SE, wallBase, wallH, 0.2, stuccoMat);
  addWallWindow(penthouseGroup, SE, NE, 0.24, 7.85, 0.76, 0.92, { offset: -0.09 });
  addWallWindow(penthouseGroup, SE, NE, 0.54, 7.85, 0.76, 0.92, { offset: -0.09 });
  addWallWindow(penthouseGroup, SE, NE, 0.82, 7.85, 0.76, 0.92, { offset: -0.09 });
  // South-East flush wall
  addWallSegment(penthouseGroup, SE, P_SOUTH_FLUSH, wallBase, wallH, 0.2, stuccoMat);
  addWallWindow(penthouseGroup, P_SOUTH_FLUSH, SE, 0.5, 7.85, 0.82, 0.95, { offset: -0.09 });
  // West flush half-wall (NW -> P_SW_WEST) with small high window
  addWallSegment(penthouseGroup, NW, P_SW_WEST, wallBase, wallH, 0.2, stuccoMat);
  addWallWindow(penthouseGroup, NW, P_SW_WEST, 0.28, 7.95, 0.78, 0.8, { offset: -0.09 });

  // Terrace-facing indoor walls with sliding anthracite glass doors
  // 1) Master Suite / West terrace wall (P_SW_WEST -> P_MID)
  addWallSegment(penthouseGroup, P_SW_WEST, [-6.0, 0.08], wallBase, wallH, 0.18, stuccoMat);
  addWallSegment(penthouseGroup, [-6.0, 0.08], [-4.4, 0.5], wallBase, wallH - 0.1, 0.1, glassMat);
  addWallSegment(penthouseGroup, [-4.4, 0.5], P_MID, wallBase, wallH, 0.18, stuccoMat);

  // 2) Small step-out jog (P_MID -> P_STEP_IN)
  addWallSegment(penthouseGroup, P_MID, P_STEP_IN, wallBase, wallH, 0.18, stuccoMat);

  // 3) Main Open-Plan Living / Dining terrace sliding doors wall (P_STEP_IN -> P_SOUTH_FLUSH)
  const livDoorA = [P_STEP_IN[0] + (P_SOUTH_FLUSH[0] - P_STEP_IN[0]) * 0.16, P_STEP_IN[1] + (P_SOUTH_FLUSH[1] - P_STEP_IN[1]) * 0.16];
  const livDoorB = [P_STEP_IN[0] + (P_SOUTH_FLUSH[0] - P_STEP_IN[0]) * 0.62, P_STEP_IN[1] + (P_SOUTH_FLUSH[1] - P_STEP_IN[1]) * 0.62];
  addWallSegment(penthouseGroup, P_STEP_IN, livDoorA, wallBase, wallH, 0.18, stuccoMat);
  addWallSegment(penthouseGroup, livDoorA, livDoorB, wallBase, wallH - 0.1, 0.1, glassMat);
  addWallSegment(penthouseGroup, livDoorB, P_SOUTH_FLUSH, wallBase, wallH, 0.18, stuccoMat);

  // ---------- CLEAN INTERNAL PARTITION WALLS (Kitchen Alcove formed by Light Well wall, compact West Master/En-Suite!) ----------
  const partH = 1.32;
  // Compact West Wing divider (s = 2.85 — separates Master Suite & En-Suite from the Kitchen Alcove & Open-Plan Living!)
  addWallSegment(penthouseGroup, localXZ(2.85, 0.1), localXZ(2.85, 3.65), wallBase, partH, 0.12, stuccoDimMat);
  // Master Suite / Master En-Suite divider (t = 1.68 across compact West wing s = 0.1..2.85)
  addWallSegment(penthouseGroup, localXZ(0.15, 1.68), localXZ(2.15, 1.68), wallBase, partH, 0.12, stuccoDimMat);

  // Kitchen Alcove (s = 2.85..4.65, t = 0.1..2.08): bounded on the West by Master/En-Suite wall and on the East by the Light Well wall!
  // (No South wall — open wide straight into the Open-Plan Dining & Lounge!)

  // North Service Spine (East of Light Well s = 6.55..11.45, t = 0.1..2.12 — flush with front of light well & stairwell!): Family Bath + Utility!
  addWallSegment(penthouseGroup, localXZ(6.55, 2.12), localXZ(8.4, 2.12), wallBase, partH, 0.12, stuccoDimMat);  // Family Bath corridor wall
  addWallSegment(penthouseGroup, localXZ(9.2, 2.12), localXZ(10.6, 2.12), wallBase, partH, 0.12, stuccoDimMat);  // Utility corridor wall
  addWallSegment(penthouseGroup, localXZ(9.05, 0.1), localXZ(9.05, 2.12), wallBase, partH, 0.12, stuccoDimMat);  // Family Bath / Utility divider

  // South-East Guest Bedroom 2 enclosure (s = 11.35..13.7, t = 2.65..4.85, inside SE tapered corner!)
  addWallSegment(penthouseGroup, localXZ(11.35, 2.65), localXZ(11.35, 4.85), wallBase, partH, 0.12, stuccoDimMat); // Living / Bed 2 divider
  addWallSegment(penthouseGroup, localXZ(11.35, 2.65), localXZ(12.15, 2.65), wallBase, partH, 0.12, stuccoDimMat); // Bed 2 hallway wall (door gap at 12.15..12.95)
  addWallSegment(penthouseGroup, localXZ(12.95, 2.65), localXZ(13.75, 2.65), wallBase, partH, 0.12, stuccoDimMat);

  // ---------- FURNISHED DOLLHOUSE INTERIORS (Zero collisions, aligned to real room zones!) ----------
  // 1) Compact Master En-Suite (NW corner: s = 0.15..2.85, t = 0.15..1.65)
  addLocalBox(penthouseGroup, 0.95, 0.55, 7.22, 0.95, 0.56, 0.46, whiteGlossMat); // Floating vanity
  addLocalBox(penthouseGroup, 2.25, 0.85, 6.96, 0.92, 0.08, 1.25, stoneMat);      // Walk-in rain shower tray

  // 2) Compact Master Suite (SW indoor wing: s = 0.15..2.85, t = 1.75..3.5, private sliding glass door to wide SW terrace!)
  addLocalBox(penthouseGroup, 1.25, 2.58, 7.12, 1.72, 0.4, 1.42, linenMat);     // King bed against West wall
  addLocalBox(penthouseGroup, 0.6, 1.92, 7.16, 0.4, 0.46, 0.36, oakMat);        // Nightstand 1
  addLocalBox(penthouseGroup, 0.6, 3.24, 7.16, 0.4, 0.46, 0.36, oakMat);        // Nightstand 2

  // 3) Fitted Penthouse Large L-Shaped Kitchen Alcove (rotated 90° CCW top-down: West wall run + North wall run, opening South-East toward Dining & Lounge!)
  // West sink/prep run along the Master/En-Suite divider wall (s = 3.16, t = 0.28..1.98)
  addLocalBox(penthouseGroup, 3.16, 1.15, 7.23, 0.54, 0.62, 1.72, whiteGlossMat);
  addLocalBox(penthouseGroup, 3.16, 1.15, 7.56, 0.56, 0.06, 1.74, graniteMat);
  // North cooking return along the North back wall toward the Light Well (t = 0.48, s = 3.42..4.54)
  addLocalBox(penthouseGroup, 3.98, 0.48, 7.23, 1.16, 0.62, 0.54, whiteGlossMat);
  addLocalBox(penthouseGroup, 3.98, 0.48, 7.56, 1.18, 0.06, 0.56, graniteMat);
  // Tall fridge tower at South end of West run + tall oven/microwave tower on East side against Light Well wall
  addLocalBox(penthouseGroup, 3.16, 1.92, 7.66, 0.54, 1.48, 0.52, whiteGlossMat);
  addLocalBox(penthouseGroup, 4.32, 0.48, 7.66, 0.52, 1.48, 0.54, whiteGlossMat);

  // 4) Family Spa Bathroom (North-center right beside East wall of Light Well: s = 6.6..9.0, t = 0.15..2.08)
  const [tubX, tubZ] = localXZ(7.85, 0.85);
  const tub = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.72, 6, 14), whiteGlossMat);
  tub.rotation.z = Math.PI / 2;
  tub.rotation.y = buildingYaw;
  tub.position.set(tubX, 7.2, tubZ);
  penthouseGroup.add(tub);
  addLocalBox(penthouseGroup, 7.75, 1.78, 7.24, 1.32, 0.56, 0.44, oakMat); // Twin stone vessel vanity

  // 5) Kitted-Out Utility Room (North-East of Family Bath, West of Stairwell: s = 9.1..11.4, t = 0.15..2.08)
  addLocalBox(penthouseGroup, 10.25, 0.58, 7.24, 1.85, 0.62, 0.54, oakMat);       // Full-length oak worktop
  addLocalBox(penthouseGroup, 9.8, 0.62, 7.18, 0.5, 0.54, 0.52, anthraciteMat);   // Front-load washer
  addLocalBox(penthouseGroup, 10.45, 0.62, 7.18, 0.5, 0.54, 0.52, anthraciteMat); // Heat-pump dryer
  const [boilX, boilZ] = localXZ(11.05, 0.52);
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.82, 12), whiteGlossMat);
  boiler.position.set(boilX, 7.82, boilZ);
  penthouseGroup.add(boiler);

  // 6) Signature Central Round Column in Open-Plan Living / Dining (s = 6.4, t = 3.25)
  const [colX, colZ] = localXZ(6.4, 3.25);
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.0, 20), stuccoDimMat);
  column.position.set(colX, 7.9, colZ);
  column.castShadow = true;
  penthouseGroup.add(column);

  // 7) Dining Zone right outside the Kitchen Alcove & Column (s = 4.6..6.8, t = 2.65..3.95)
  addLocalBox(penthouseGroup, 5.15, 3.2, 7.16, 1.65, 0.48, 0.86, oakMat); // 6-seat oak dining table

  // 8) Expansive Open-Plan Lounge (South-Center to South-East: s = 7.4..11.0, t = 2.55..4.75, facing terrace doors!)
  addLocalBox(penthouseGroup, 9.15, 2.85, 7.13, 2.15, 0.42, 0.8, linenMat);    // Beige linen 3-seater sofa
  addLocalBox(penthouseGroup, 9.85, 4.15, 7.1, 0.72, 0.36, 0.68, linenMat, -0.5); // Bouclé accent chair
  const [ctX, ctZ] = localXZ(8.95, 3.85);
  const coffeeTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.26, 18), oakMat);
  coffeeTbl.position.set(ctX, 7.05, ctZ);
  penthouseGroup.add(coffeeTbl);
  // Corner freestanding pellet burner + flue right by terrace doors
  const [pelX, pelZ] = localXZ(7.45, 4.35);
  const pellet = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.9, 14), anthraciteMat);
  pellet.position.set(pelX, 7.37, pelZ);
  penthouseGroup.add(pellet);
  const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 10), anthraciteMat);
  flue.position.set(pelX, 8.2, pelZ);
  penthouseGroup.add(flue);

  // 9) Guest Bedroom 2 (South-East corner: s = 11.45..13.7, t = 2.7..4.3, enjoying corner East & South windows!)
  addLocalBox(penthouseGroup, 12.6, 3.55, 7.12, 1.65, 0.4, 1.35, linenMat);

  // ---------- WRAP-AROUND SOUTH-WEST TERRACE FURNITURE (Clean clearance inside SW wedge!) ----------
  // Wide South-West Outdoor Teak Lounge (matches penthouse-terrace-1.jpg)
  addBox(penthouseGroup, 1.85, 0.36, 0.72, -5.3, 7.06, 1.25, linenMat, buildingYaw);
  addBox(penthouseGroup, 0.9, 0.26, 0.58, -5.45, 7.0, 2.15, oakMat, buildingYaw);
  addBox(penthouseGroup, 0.7, 0.36, 0.65, -6.55, 7.06, 2.25, linenMat, 0.25);
  addBox(penthouseGroup, 0.7, 0.36, 0.65, -4.55, 7.06, 2.65, linenMat, -0.65);

  // South Terrace Al-Fresco 6-Seat Dining Table nestled cleanly inside the South wedge walkway
  addBox(penthouseGroup, 1.65, 0.48, 0.8, -1.9, 7.12, 2.78, oakMat, buildingYaw * 0.5);

  // Potted Olive & Rosemary Planters along terrace wall & balustrades
  [
    [-7.1, 2.9],
    [-6.95, 0.75],
    [-3.65, 1.85],
    [-0.1, 3.0]
  ].forEach(([px, pz]) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.4, 10), terracottaMat);
    pot.position.set(px, 7.04, pz);
    penthouseGroup.add(pot);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), oliveMat);
    crown.position.set(px, 7.56, pz);
    penthouseGroup.add(crown);
  });

  // ---------- REMOVABLE ASYMMETRIC HIPPED TERRACOTTA ROOF (Visible in Exterior / Bird's-Eye) ----------
  const roofGroup = new THREE.Group();

  // Ochre Andalusian roofline cornice along West, South, and East eaves ONLY (North back wall stays pure clean white!)
  [
    [NW, P_SW_WEST],
    [P_SW_WEST, P_MID],
    [P_MID, P_STEP_IN],
    [P_STEP_IN, P_SOUTH_FLUSH],
    [P_SOUTH_FLUSH, SE],
    [SE, NE]
  ].forEach(([a, b]) => addWallSegment(roofGroup, a, b, 8.85, 0.24, 0.26, ochreMat));
  // Subtle white fascia cap on North eave (clean white gutter, zero ochre on North back wall)
  addWallSegment(roofGroup, NW, NE, 8.95, 0.16, 0.24, stuccoMat);

  // Build true custom hipped polygonal roof mesh over PENTHOUSE_INDOOR
  const roofPositions = [];
  const roofUVs = [];
  const pushTri = (a, b, c) => {
    roofPositions.push(...a, ...b, ...c);
    // Planar world-space UVs so terracotta barrel-tile courses align cleanly across every slope!
    [a, b, c].forEach(([px, py, pz]) => {
      roofUVs.push((px + pz * 0.24) * 0.45, (pz - px * 0.24 + py * 0.35) * 0.45);
    });
  };
  const pushQuad = (a, b, c, d) => {
    pushTri(a, b, c);
    pushTri(a, c, d);
  };
  const v3 = (pt, y) => [pt[0], y, pt[1]];

  // North slope built from 4 exact terracotta quads surrounding the 100% rectangular light-well hole
  pushQuad(northPlanePt(0, 0), rW3, northPlanePt(lwS0, ridgeDist), northPlanePt(lwS0, 0));           // West section
  pushQuad(northPlanePt(lwS1, 0), northPlanePt(lwS1, ridgeDist), rE3, northPlanePt(northLen, 0));    // East section
  pushQuad(northPlanePt(lwS0, 0), northPlanePt(lwS0, lwT0), northPlanePt(lwS1, lwT0), northPlanePt(lwS1, 0)); // Eave strip
  pushQuad(northPlanePt(lwS0, lwT1), northPlanePt(lwS0, ridgeDist), northPlanePt(lwS1, ridgeDist), northPlanePt(lwS1, lwT1)); // Ridge strip

  // West hip (NW -> P_SW_WEST -> rW)
  pushTri(v3(P_SW_WEST, eaveY), v3(rW, ridgeY), v3(NW, eaveY));
  // South-West small hip bay (P_SW_WEST -> P_MID -> rW) + crisp valley jog (P_MID -> P_STEP_IN -> rW)
  pushTri(v3(P_SW_WEST, eaveY), v3(P_MID, eaveY), v3(rW, ridgeY));
  pushTri(v3(P_MID, eaveY), v3(P_STEP_IN, eaveY), v3(rW, ridgeY));
  // Main straight South roof slope parallel to ridge (P_STEP_IN -> P_SOUTH_FLUSH -> rE -> rW)
  pushQuad(v3(P_STEP_IN, eaveY), v3(P_SOUTH_FLUSH, eaveY), v3(rE, ridgeY), v3(rW, ridgeY));
  // South-East & East hip slopes tapering to East corner (P_SOUTH_FLUSH -> SE -> NE -> rE)
  pushTri(v3(P_SOUTH_FLUSH, eaveY), v3(SE, eaveY), v3(rE, ridgeY));
  pushTri(v3(SE, eaveY), v3(NE, eaveY), v3(rE, ridgeY));

  const roofGeom = new THREE.BufferGeometry();
  roofGeom.setAttribute('position', new THREE.Float32BufferAttribute(roofPositions, 3));
  roofGeom.setAttribute('uv', new THREE.Float32BufferAttribute(roofUVs, 2));
  roofGeom.computeVertexNormals();
  const roofMesh = new THREE.Mesh(roofGeom, roofTileMat);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  roofGroup.add(roofMesh);

  // Upper collar of the vertical light-well shaft connecting Penthouse cutaway top (y=8.55) up to the exact sloped roof opening!
  const hBL = lwBL3;
  const hBR = lwBR3;
  const hTR = lwTR3;
  const hTL = lwTL3;
  const dropToCutaway = (pt) => [pt[0], 8.55, pt[2]];

  const shaftPositions = [];
  const pushShaftQuad = (a, b, c, d) => {
    shaftPositions.push(...a, ...b, ...c, ...a, ...c, ...d);
  };
  pushShaftQuad(hBL, hBR, dropToCutaway(hBR), dropToCutaway(hBL)); // North wall
  pushShaftQuad(hBR, hTR, dropToCutaway(hTR), dropToCutaway(hBR)); // East wall
  pushShaftQuad(hTR, hTL, dropToCutaway(hTL), dropToCutaway(hTR)); // South wall
  pushShaftQuad(hTL, hBL, dropToCutaway(hBL), dropToCutaway(hTL)); // West wall

  const shaftGeom = new THREE.BufferGeometry();
  shaftGeom.setAttribute('position', new THREE.Float32BufferAttribute(shaftPositions, 3));
  shaftGeom.computeVertexNormals();
  const shaftMesh = new THREE.Mesh(shaftGeom, new THREE.MeshStandardMaterial({
    color: 0xf4efe8,
    roughness: 0.85,
    side: THREE.DoubleSide
  }));
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  roofGroup.add(shaftMesh);

  // Slim white plastered coping curbs framing the exact 4 sloped edges of the light-well cutout
  function addSlopedCurb(p1, p2, thickness = 0.14, height = 0.13) {
    const a = new THREE.Vector3(...p1);
    const b = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, len + thickness), stuccoMat);
    mesh.position.copy(mid);
    mesh.lookAt(b);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    roofGroup.add(mesh);
  }
  addSlopedCurb(hBL, hTL); // West sloped curb
  addSlopedCurb(hBR, hTR); // East sloped curb
  addSlopedCurb(hBL, hBR); // Lower eave curb
  addSlopedCurb(hTL, hTR); // Upper ridge curb
  // White plastered hip-ridge tiles along all real roof ridges & hips (matched to Google Earth overhead!)
  addSlopedCurb(v3(NW, eaveY + 0.04), v3(rW, ridgeY + 0.04), 0.16, 0.12);
  addSlopedCurb(v3(P_SW_WEST, eaveY + 0.04), v3(rW, ridgeY + 0.04), 0.15, 0.11);
  addSlopedCurb(v3(P_STEP_IN, eaveY + 0.04), v3(rW, ridgeY + 0.04), 0.15, 0.11);
  addSlopedCurb(v3(rW, ridgeY + 0.04), v3(rE, ridgeY + 0.04), 0.18, 0.13);
  addSlopedCurb(v3(P_SOUTH_FLUSH, eaveY + 0.04), v3(rE, ridgeY + 0.04), 0.15, 0.11);
  addSlopedCurb(v3(SE, eaveY + 0.04), v3(rE, ridgeY + 0.04), 0.16, 0.12);
  addSlopedCurb(v3(NE, eaveY + 0.04), v3(rE, ridgeY + 0.04), 0.16, 0.12);

  // Twin side-by-side white Andalusian chimneys with domed cowls mounted cleanly just East of the light well
  [
    northPlanePt(7.65, 1.65, 0.36),
    northPlanePt(8.35, 1.65, 0.34)
  ].forEach(([cx, cy, cz]) => {
    const chGroup = new THREE.Group();
    chGroup.position.set(cx, cy, cz);
    chGroup.rotation.y = -0.24;
    // Plastered shaft extending cleanly down into the roof slope
    addBox(chGroup, 0.42, 1.15, 0.42, 0, -0.05, 0, stuccoMat);
    // Mid collar ledge
    addBox(chGroup, 0.52, 0.08, 0.52, 0, 0.42, 0, stuccoMat);
    // 4 corner posts supporting domed cowl
    [
      [-0.16, -0.16],
      [0.16, -0.16],
      [-0.16, 0.16],
      [0.16, 0.16]
    ].forEach(([px, pz]) => addBox(chGroup, 0.085, 0.24, 0.085, px, 0.58, pz, stuccoMat));
    // Domed white Andalusian chimney cap
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), stuccoMat);
    cap.position.set(0, 0.68, 0);
    chGroup.add(cap);
    roofGroup.add(chGroup);
  });

  roofGroup.visible = false; // Default: Penthouse Cutaway open!
  penthouseGroup.add(roofGroup);

  // ---------- 3D HOTSPOT PINS ----------
  const pins = rooms.map((room) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot-pin';
    btn.textContent = room.shortName;
    btn.dataset.roomId = room.id;
    btn.addEventListener('click', () => {
      stopDrone();
      flyTo(room.camera3D.pos, room.camera3D.target);
      setActivePin(room.id);
      onSelectRoom(room.id);
    });
    hotspotsLayer.appendChild(btn);
    return {
      room,
      el: btn,
      pos3D: new THREE.Vector3(room.hotspot3D.x, room.hotspot3D.y, room.hotspot3D.z)
    };
  });

  function setActivePin(roomId) {
    pins.forEach((p) => p.el.classList.toggle('active', p.room.id === roomId));
  }

  // Smooth Camera Flight State
  let flight = null;
  function flyTo(posArr, targetArr, duration = 1100) {
    flight = {
      startTime: performance.now(),
      duration,
      fromPos: camera.position.clone(),
      toPos: new THREE.Vector3(...posArr),
      fromTarget: controls.target.clone(),
      toTarget: new THREE.Vector3(...targetArr)
    };
  }

  // Drone Fly-Through Spline Path around the real asymmetric building
  const droneCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(14.5, 6.2, 13.5),
      new THREE.Vector3(9.5, 11.8, 12.5),
      new THREE.Vector3(-12.5, 11.2, 11.0),
      new THREE.Vector3(-11.5, 10.5, -7.5),
      new THREE.Vector3(6.5, 12.2, -9.2),
      new THREE.Vector3(13.8, 10.2, 4.5)
    ],
    true
  );
  let droneActive = false;
  let droneProgress = 0;

  function startDrone() {
    flight = null;
    roofGroup.visible = false;
    droneActive = true;
  }

  function stopDrone() {
    droneActive = false;
  }

  controls.addEventListener('start', () => {
    flight = null;
    droneActive = false;
  });

  function setMode(mode) {
    if (mode === 'drone') {
      startDrone();
      return;
    }
    stopDrone();
    if (mode === 'exterior') {
      roofGroup.visible = true;
      flyTo([14.2, 9.2, 15.8], [-0.2, 4.8, 0.2]);
    } else if (mode === 'overhead') {
      roofGroup.visible = true;
      flyTo([-0.4, 24.5, 4.2], [-0.4, 5.5, 0.0]);
    } else {
      roofGroup.visible = false;
      flyTo([-10.5, 13.5, 15.5], [-0.4, 6.4, 0.2]);
    }
  }

  function focusFloor(floorNum) {
    stopDrone();
    if (floorNum === 3) {
      roofGroup.visible = false;
      flyTo([-10.5, 13.5, 15.5], [-0.4, 6.6, 0.2]);
    } else if (floorNum === 2) {
      roofGroup.visible = true;
      flyTo([11.8, 7.2, 14.5], [-0.4, 5.4, 1.5]);
    } else if (floorNum === 1) {
      roofGroup.visible = true;
      flyTo([12.2, 4.8, 13.8], [0.8, 3.2, 1.5]);
    } else {
      // Floor 0: Lower Basement (Parking Garage & Storage entered from downhill West street)
      roofGroup.visible = true;
      flyTo([-11.5, 3.4, 13.2], [-3.8, 1.4, 2.8]);
    }
  }

  // Resize Handling
  function resize() {
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 520;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // Efficient Background Processing: Pause WebGL loop when off-screen
  let rafId = null;
  let isPaused = false;
  const projVec = new THREE.Vector3();

  function tick(now) {
    if (isPaused) return;
    rafId = requestAnimationFrame(tick);

    if (droneActive) {
      droneProgress = (droneProgress + 0.00085) % 1;
      const pt = droneCurve.getPointAt(droneProgress);
      camera.position.lerp(pt, 0.08);
      controls.target.lerp(new THREE.Vector3(-0.4, 6.5, 0.2), 0.08);
    } else if (flight) {
      const t = Math.min((now - flight.startTime) / flight.duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(flight.fromPos, flight.toPos, ease);
      controls.target.lerpVectors(flight.fromTarget, flight.toTarget, ease);
      if (t >= 1) flight = null;
    }

    controls.update();
    renderer.render(scene, camera);

    // Update 2D hotspot projections
    const w = container.clientWidth;
    const h = container.clientHeight;
    for (const p of pins) {
      projVec.copy(p.pos3D).project(camera);
      const visible = projVec.z < 1 && (!roofGroup.visible || p.room.id === 'exterior');
      if (!visible) {
        p.el.style.display = 'none';
      } else {
        p.el.style.display = 'inline-flex';
        p.el.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
        p.el.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
      }
    }
  }

  function startLoop() {
    if (!isPaused && rafId !== null) return;
    isPaused = false;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    isPaused = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  if ('contentVisibility' in document.documentElement.style) {
    container.addEventListener('contentvisibilityautostatechange', (event) => {
      if (event.skipped) stopLoop();
      else startLoop();
    });
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) startLoop();
          else stopLoop();
        });
      },
      { rootMargin: '200px' }
    );
    io.observe(container);
  }

  startLoop();

  return {
    setMode,
    focusFloor,
    setActivePin,
    flyToRoom(id) {
      const r = rooms.find((item) => item.id === id);
      if (r) {
        stopDrone();
        roofGroup.visible = r.id === 'exterior';
        flyTo(r.camera3D.pos, r.camera3D.target);
        setActivePin(id);
      }
    }
  };
}
