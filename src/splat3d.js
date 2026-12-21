import * as THREE from 'three';

/**
 * True 3D Gaussian Splatting Walk-Around Viewer (powered by Three.js + World Labs SparkJS).
 * - Renders .spz, .ply, .splat, .ksplat, and .sog 3D worlds with zero wall curvature
 * - Drag to look 360°, WASD / Arrow keys to walk inside the room, Scroll to dolly/zoom
 * - Supports both hosted files (./media/splats/*.spz) and instant local drag-and-drop / file picker
 * - Auto-pauses WebGL loop when off-screen via contentvisibilityautostatechange + IntersectionObserver fallback
 */
export function initSplat3DViewer({ container, canvas, statusLabel, emptyStateEl }) {
  let sparkModulePromise = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let sparkRenderer = null;
  let currentSplat = null;
  let currentSourceKey = null;

  let active = false;
  let isOffscreen = false;
  let rafId = null;
  let flippedY = false;

  // First-person walk-around camera state (natural 54° vertical FOV — zero fisheye)
  const position = new THREE.Vector3(0, 0, 0);
  const targetPosition = new THREE.Vector3(0, 0, 0);
  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let fov = 54;
  let targetFov = 54;

  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  const keysDown = new Set();

  const MIN_PITCH = -78;
  const MAX_PITCH = 78;
  const MIN_FOV = 34;
  const MAX_FOV = 72;
  const WALK_SPEED = 0.045;

  async function ensureEngine() {
    if (renderer) return;

    if (!sparkModulePromise) {
      sparkModulePromise = import('@sparkjsdev/spark');
    }
    const { SparkRenderer } = await sparkModulePromise;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141311);

    camera = new THREE.PerspectiveCamera(fov, 16 / 9, 0.02, 500);
    camera.position.copy(position);

    // SparkJS recommends antialias: false for best Gaussian Splatting throughput
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    sparkRenderer = new SparkRenderer({ renderer });
    scene.add(sparkRenderer);
    resize();
  }

  function resize() {
    if (!renderer || !camera) return;
    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  const resizeObserver = new ResizeObserver(() => {
    if (active) resize();
  });
  resizeObserver.observe(container);

  function disposeCurrentSplat() {
    if (!currentSplat || !scene) return;
    scene.remove(currentSplat);
    if (typeof currentSplat.dispose === 'function') {
      currentSplat.dispose();
    }
    currentSplat = null;
  }

  function applySplatOrientation() {
    if (!currentSplat) return;
    // Many World Labs / OpenCV splat exports are Y-down; toggleable with 1 click
    currentSplat.rotation.set(flippedY ? Math.PI : 0, 0, 0);
  }

  function resetCamera(initial = {}) {
    const pos = initial.position || [0, 0, 0];
    position.set(pos[0], pos[1], pos[2]);
    targetPosition.set(pos[0], pos[1], pos[2]);
    yaw = initial.yaw ?? 0;
    targetYaw = yaw;
    pitch = initial.pitch ?? 0;
    targetPitch = pitch;
    fov = initial.fov ?? 54;
    targetFov = fov;
  }

  async function loadFromUrl(url, options = {}) {
    const sourceKey = `url:${url}`;
    if (currentSourceKey === sourceKey && currentSplat) {
      if (emptyStateEl) emptyStateEl.hidden = true;
      return true;
    }

    if (statusLabel) statusLabel.textContent = 'Checking 3D Gaussian Splat…';
    try {
      const head = await fetch(url, { method: 'HEAD' });
      const contentType = (head.headers.get('content-type') || '').toLowerCase();
      // Vite/SPA servers return 200 text/html for missing files — guard against HTML fallback
      if (!head.ok || contentType.includes('text/html')) {
        disposeCurrentSplat();
        currentSourceKey = null;
        if (emptyStateEl) emptyStateEl.hidden = false;
        if (statusLabel) statusLabel.textContent = 'Drop a .spz or .ply world to explore in true 3D';
        return false;
      }
    } catch {
      disposeCurrentSplat();
      currentSourceKey = null;
      if (emptyStateEl) emptyStateEl.hidden = false;
      if (statusLabel) statusLabel.textContent = 'Drop a .spz or .ply world to explore in true 3D';
      return false;
    }

    if (emptyStateEl) emptyStateEl.hidden = true;
    if (statusLabel) statusLabel.textContent = 'Loading 3D Gaussian Splat (.spz)…';
    await ensureEngine();
    const { SplatMesh } = await sparkModulePromise;

    disposeCurrentSplat();
    flippedY = Boolean(options.flipY);
    resetCamera(options);

    currentSplat = new SplatMesh({
      url,
      onLoad: () => {
        if (statusLabel) {
          statusLabel.textContent = 'Live 3D Splat · Drag to look · WASD / Arrows to walk';
        }
      }
    });
    currentSplat.initialized?.catch(() => {
      disposeCurrentSplat();
      currentSourceKey = null;
      if (emptyStateEl) emptyStateEl.hidden = false;
      if (statusLabel) statusLabel.textContent = 'Could not decode splat — drop a valid .spz or .ply file';
    });
    applySplatOrientation();
    scene.add(currentSplat);
    currentSourceKey = sourceKey;
    startLoop();
    return true;
  }

  async function loadFromFile(file) {
    if (!file) return false;
    const valid = /\.(spz|ply|splat|ksplat|sog)$/i.test(file.name);
    if (!valid) {
      if (statusLabel) statusLabel.textContent = 'Unsupported file — please load .spz, .ply, .splat, .ksplat, or .sog';
      return false;
    }

    if (emptyStateEl) emptyStateEl.hidden = true;
    if (statusLabel) statusLabel.textContent = `Loading ${file.name}…`;

    const bytes = new Uint8Array(await file.arrayBuffer());
    await ensureEngine();
    const { SplatMesh } = await sparkModulePromise;

    disposeCurrentSplat();
    flippedY = false;
    resetCamera();

    currentSplat = new SplatMesh({
      fileBytes: bytes,
      fileName: file.name,
      onLoad: () => {
        if (statusLabel) {
          statusLabel.textContent = `Live 3D Splat (${file.name}) · Drag to look · WASD to walk`;
        }
      }
    });
    applySplatOrientation();
    scene.add(currentSplat);
    currentSourceKey = `file:${file.name}:${file.size}`;
    startLoop();
    return true;
  }

  // Pointer drag look-around
  canvas.addEventListener('pointerdown', (e) => {
    if (!active) return;
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.focus({ preventScroll: true });
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!active || !isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const sensitivity = (fov / 70) * 0.18;
    targetYaw -= dx * sensitivity;
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy * sensitivity, MIN_PITCH, MAX_PITCH);
  });

  const endDrag = () => {
    isDragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Wheel dolly / FOV zoom (Shift+scroll = FOV zoom, regular scroll = gentle forward/back step)
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!active || !currentSplat) return;
      e.preventDefault();
      if (e.shiftKey) {
        targetFov = THREE.MathUtils.clamp(targetFov + e.deltaY * 0.03, MIN_FOV, MAX_FOV);
      } else {
        const yawRad = THREE.MathUtils.degToRad(yaw);
        const forward = new THREE.Vector3(-Math.sin(yawRad), 0, -Math.cos(yawRad));
        const step = -Math.sign(e.deltaY) * 0.22;
        targetPosition.addScaledVector(forward, step);
        targetPosition.clampLength(0, 6);
      }
    },
    { passive: false }
  );

  // Keyboard walk-around (WASD / Arrow keys / Q-E elevation / R reset)
  canvas.addEventListener('keydown', (e) => {
    if (!active) return;
    const key = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
      keysDown.add(key);
    } else if (key === 'r') {
      resetCamera();
    }
  });

  canvas.addEventListener('keyup', (e) => {
    keysDown.delete(e.key.toLowerCase());
  });

  canvas.addEventListener('blur', () => keysDown.clear());

  // Off-screen rendering pause (content-visibility + IntersectionObserver fallback)
  container.addEventListener('contentvisibilityautostatechange', (event) => {
    isOffscreen = Boolean(event.skipped);
    if (!isOffscreen && active && currentSplat) startLoop();
  });

  if (!('contentVisibility' in document.documentElement.style)) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isOffscreen = !entry.isIntersecting;
          if (!isOffscreen && active && currentSplat) startLoop();
        });
      },
      { rootMargin: '200px' }
    );
    io.observe(container);
  }

  const forwardVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();

  function tick() {
    if (!active || isOffscreen || !renderer || !scene || !camera) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(tick);

    // Apply WASD / Arrow walking
    if (keysDown.size > 0 && currentSplat) {
      const yawRad = THREE.MathUtils.degToRad(yaw);
      forwardVec.set(-Math.sin(yawRad), 0, -Math.cos(yawRad));
      rightVec.set(Math.cos(yawRad), 0, -Math.sin(yawRad));

      if (keysDown.has('w') || keysDown.has('arrowup')) targetPosition.addScaledVector(forwardVec, WALK_SPEED);
      if (keysDown.has('s') || keysDown.has('arrowdown')) targetPosition.addScaledVector(forwardVec, -WALK_SPEED);
      if (keysDown.has('d') || keysDown.has('arrowright')) targetPosition.addScaledVector(rightVec, WALK_SPEED);
      if (keysDown.has('a') || keysDown.has('arrowleft')) targetPosition.addScaledVector(rightVec, -WALK_SPEED);
      if (keysDown.has('e')) targetPosition.y = Math.min(1.6, targetPosition.y + WALK_SPEED * 0.7);
      if (keysDown.has('q')) targetPosition.y = Math.max(-1.2, targetPosition.y - WALK_SPEED * 0.7);
      targetPosition.clampLength(0, 6);
    }

    position.lerp(targetPosition, 0.14);
    yaw += (targetYaw - yaw) * 0.14;
    pitch += (targetPitch - pitch) * 0.14;
    fov += (targetFov - fov) * 0.14;

    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    camera.position.copy(position);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = THREE.MathUtils.degToRad(yaw);
    camera.rotation.x = THREE.MathUtils.degToRad(pitch);

    renderer.render(scene, camera);
  }

  function startLoop() {
    if (rafId !== null || !active || isOffscreen || !renderer) return;
    rafId = requestAnimationFrame(tick);
  }

  function setActive(isActive) {
    active = isActive;
    if (active) {
      resize();
      if (currentSplat) startLoop();
    } else if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      keysDown.clear();
    }
  }

  function toggleFlip() {
    flippedY = !flippedY;
    applySplatOrientation();
    return flippedY;
  }

  function zoomBy(delta) {
    targetFov = THREE.MathUtils.clamp(targetFov + delta, MIN_FOV, MAX_FOV);
  }

  return {
    loadFromUrl,
    loadFromFile,
    setActive,
    resetCamera,
    toggleFlip,
    zoomBy,
    resize,
    hasLoadedSplat: () => Boolean(currentSplat)
  };
}
