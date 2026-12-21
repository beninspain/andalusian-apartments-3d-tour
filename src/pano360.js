import * as THREE from 'three';

/**
 * True Three.js 360° Equirectangular Spherical Viewer.
 * - Inside-out SphereGeometry with non-mirrored UV orientation
 * - Smooth damped drag-to-look, wheel/pinch FOV zoom, keyboard controls, fullscreen
 * - Clickable 3D in-sphere hotspots (Matterport-style directional beacons)
 * - Auto-pauses WebGL loop when off-screen via contentvisibilityautostatechange + IntersectionObserver fallback
 */
export function initPano360Viewer({ container, canvas, hotspotsLayer, compassNeedle, statusLabel }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 200);
  camera.position.set(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  // Inside-out sphere: scale(-1, 1, 1) keeps image orientation non-mirrored from inside
  const geometry = new THREE.SphereGeometry(50, 72, 48);
  geometry.scale(-1, 1, 1);

  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff
  });
  const sphere = new THREE.Mesh(geometry, material);
  scene.add(sphere);

  const loader = new THREE.TextureLoader();
  const textureCache = new Map();
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // Camera look angles (yawDeg: 0 = center of equirectangular u=0.5, + = right, - = left)
  let yaw = 0;
  let pitch = -4;
  let targetYaw = 0;
  let targetPitch = -4;
  let fov = 54;
  let targetFov = 54;

  let active = false;
  let isOffscreen = false;
  let autoRotate = false;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let currentUrl = null;
  let currentHotspots = [];
  let hotspotNodes = [];
  let rafId = null;

  const MIN_PITCH = -46;
  const MAX_PITCH = 46;
  const MIN_FOV = 34;
  const MAX_FOV = 66;

  function yawPitchToVec3(yawDeg, pitchDeg, radius = 42) {
    const yawRad = THREE.MathUtils.degToRad(yawDeg);
    const pitchRad = THREE.MathUtils.degToRad(pitchDeg);
    const cosP = Math.cos(pitchRad);
    return new THREE.Vector3(
      -radius * cosP * Math.cos(yawRad),
      radius * Math.sin(pitchRad),
      -radius * cosP * Math.sin(yawRad)
    );
  }

  function shortestAngleDelta(fromDeg, toDeg) {
    let diff = ((toDeg - fromDeg + 180) % 360 + 360) % 360 - 180;
    return diff;
  }

  function lookAt(yawDeg, pitchDeg = -4, fovDeg = null) {
    targetYaw = yaw + shortestAngleDelta(yaw, yawDeg);
    targetPitch = THREE.MathUtils.clamp(pitchDeg, MIN_PITCH, MAX_PITCH);
    if (fovDeg !== null) {
      targetFov = THREE.MathUtils.clamp(fovDeg, MIN_FOV, MAX_FOV);
    }
  }

  function renderHotspotDOM() {
    hotspotsLayer.innerHTML = '';
    hotspotNodes = currentHotspots.map((hs) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pano-hotspot ${hs.kind === 'floor' ? 'pano-hotspot-floor' : ''}`;
      btn.innerHTML = `<span class="pano-ring" aria-hidden="true"></span><span class="pano-label">${hs.label}</span>`;
      btn.setAttribute('aria-label', hs.label);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        autoRotate = false;
        container.dispatchEvent(new CustomEvent('pano-autorotate-change', { detail: { autoRotate } }));
        if (typeof hs.onClick === 'function') {
          hs.onClick();
        } else if (hs.lookTo) {
          lookAt(hs.lookTo.yaw, hs.lookTo.pitch ?? -4, hs.lookTo.fov ?? 66);
        }
      });
      hotspotsLayer.appendChild(btn);
      return {
        el: btn,
        pos: yawPitchToVec3(hs.yaw, hs.pitch, 40)
      };
    });
  }

  function resize() {
    if (!active) return;
    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(container);

  function loadPanorama(config) {
    const { url, initialYaw = 0, initialPitch = -4, initialFov = 54, hotspots = [] } = config;
    currentHotspots = hotspots;
    renderHotspotDOM();

    // Jump immediately if changing panorama, smoothly glide if already loaded
    if (currentUrl !== url) {
      yaw = initialYaw;
      targetYaw = initialYaw;
      pitch = initialPitch;
      targetPitch = initialPitch;
      fov = initialFov;
      targetFov = initialFov;
      currentUrl = url;

      if (textureCache.has(url)) {
        material.map = textureCache.get(url);
        material.needsUpdate = true;
        if (statusLabel) statusLabel.textContent = 'Live 360° Sphere · Drag to look around';
      } else {
        if (statusLabel) statusLabel.textContent = 'Loading 360° panorama…';
        loader.load(url, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          tex.anisotropy = maxAnisotropy;
          textureCache.set(url, tex);
          if (currentUrl === url) {
            material.map = tex;
            material.needsUpdate = true;
            if (statusLabel) statusLabel.textContent = 'Live 360° Sphere · Drag to look around';
          }
        });
      }
    } else {
      lookAt(initialYaw, initialPitch, initialFov);
    }
  }

  // Pointer drag interaction
  canvas.addEventListener('pointerdown', (e) => {
    if (!active) return;
    isDragging = true;
    autoRotate = false;
    container.dispatchEvent(new CustomEvent('pano-autorotate-change', { detail: { autoRotate } }));
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!active || !isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const sensitivity = (fov / 75) * 0.16;
    targetYaw -= dx * sensitivity;
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy * sensitivity, MIN_PITCH, MAX_PITCH);
  });

  const endDrag = () => {
    isDragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Wheel FOV zoom
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!active) return;
      e.preventDefault();
      targetFov = THREE.MathUtils.clamp(targetFov + e.deltaY * 0.04, MIN_FOV, MAX_FOV);
    },
    { passive: false }
  );

  // Double-click to reset view
  canvas.addEventListener('dblclick', () => {
    if (!active) return;
    lookAt(0, -4, 54);
  });

  // Keyboard accessibility when viewer is focused
  canvas.addEventListener('keydown', (e) => {
    if (!active) return;
    const step = 12;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      autoRotate = false;
      targetYaw -= step;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      autoRotate = false;
      targetYaw += step;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      targetPitch = THREE.MathUtils.clamp(targetPitch + 8, MIN_PITCH, MAX_PITCH);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      targetPitch = THREE.MathUtils.clamp(targetPitch - 8, MIN_PITCH, MAX_PITCH);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      targetFov = THREE.MathUtils.clamp(targetFov - 6, MIN_FOV, MAX_FOV);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      targetFov = THREE.MathUtils.clamp(targetFov + 6, MIN_FOV, MAX_FOV);
    } else if (e.key.toLowerCase() === 'r') {
      lookAt(0, -4, 54);
    }
  });

  // Pause rendering when off-screen (content-visibility + IntersectionObserver fallback)
  container.addEventListener('contentvisibilityautostatechange', (event) => {
    isOffscreen = Boolean(event.skipped);
    if (!isOffscreen && active) startLoop();
  });

  if (!('contentVisibility' in document.documentElement.style)) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isOffscreen = !entry.isIntersecting;
          if (!isOffscreen && active) startLoop();
        });
      },
      { rootMargin: '200px' }
    );
    io.observe(container);
  }

  const tmpVec = new THREE.Vector3();

  function tick() {
    if (!active || isOffscreen) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(tick);

    if (autoRotate && !isDragging) {
      targetYaw += 0.12;
    }

    yaw += (targetYaw - yaw) * 0.12;
    pitch += (targetPitch - pitch) * 0.12;
    fov += (targetFov - fov) * 0.12;

    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    const lookTarget = yawPitchToVec3(yaw, pitch, 10);
    camera.lookAt(lookTarget);

    if (compassNeedle) {
      compassNeedle.style.transform = `rotate(${yaw}deg)`;
    }

    renderer.render(scene, camera);

    // Project 3D hotspots into screen space
    const w = container.clientWidth;
    const h = container.clientHeight;
    for (const node of hotspotNodes) {
      tmpVec.copy(node.pos).project(camera);
      const visible = tmpVec.z < 1 && tmpVec.x >= -1.05 && tmpVec.x <= 1.05 && tmpVec.y >= -1.05 && tmpVec.y <= 1.05;
      if (!visible) {
        node.el.style.opacity = '0';
        node.el.style.pointerEvents = 'none';
      } else {
        const sx = (tmpVec.x * 0.5 + 0.5) * w;
        const sy = (-tmpVec.y * 0.5 + 0.5) * h;
        node.el.style.transform = `translate(-50%, -50%) translate3d(${sx}px, ${sy}px, 0)`;
        node.el.style.opacity = '1';
        node.el.style.pointerEvents = 'auto';
      }
    }
  }

  function startLoop() {
    if (rafId !== null || !active || isOffscreen) return;
    rafId = requestAnimationFrame(tick);
  }

  function setActive(isActive) {
    active = isActive;
    if (active) {
      resize();
      startLoop();
    } else if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function setAutoRotate(enabled) {
    autoRotate = Boolean(enabled);
  }

  function zoomBy(delta) {
    targetFov = THREE.MathUtils.clamp(targetFov + delta, MIN_FOV, MAX_FOV);
  }

  function resetView(yawDeg = 0, pitchDeg = -4, fovDeg = 54) {
    autoRotate = false;
    lookAt(yawDeg, pitchDeg, fovDeg);
  }

  return {
    loadPanorama,
    setActive,
    setAutoRotate,
    lookAt,
    zoomBy,
    resetView,
    resize,
    getState: () => ({ yaw, pitch, fov, autoRotate })
  };
}
