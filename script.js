// script.js
// Entry point: Three.js fluid-trail hero + idle auto-cursor.

import * as THREE from 'three';
import { vertexShader, fluidFragmentShader, displayFragmentShader } from './shaders.js';

const CONFIG = {
  // Simulation render-target size (square, ping-pong)
  simSize: 500,
  // Trail mask falloff
  decay: 0.97,
  lineWidth: 0.09,
  perFrameIntensity: 0.3,
  // Reveal threshold (display shader)
  revealThreshold: 0.02,
  edgeWidthBase: 0.004, // divided by uDpr in shader
  // Soft gray halo overlay (display shader)
  haloUpperMul: 2.0, // halo upper bound = revealThreshold * this
  haloMixStrength: 0.35,
  haloGray: [0.12, 0.12, 0.12],
  // Idle auto-trail
  idleThresholdMs: 2500,
  idleEaseInMs: 1500,
  autoLerp: 0.05,
  // Mouse stop detection
  stopAfterMs: 50,
  // Max texture size
  maxTextureSize: 4096,
  // Ambient drift — an always-on cycle between the human and synthetic
  // state that runs whether or not the cursor is present.
  ambientSpeed: 0.045, // cycles per second (~22s per full sweep)
  ambientScale: 1.0, // number of wave fronts across the frame's diagonal
  ambientEdge: 0.32, // softness of the drifting transition band
};

// Cheap feature check: does this device/browser give us a real WebGL
// context at all? (No WebGL, context-creation disabled by the browser,
// or a software/blocklisted GPU all show up as a null context here.)
function isWebGLAvailable() {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    return !!gl;
  } catch (e) {
    return false;
  }
}

// Rough, best-effort "is this a low-power device" heuristic. Neither
// signal is universally supported, so this only ever adds caution —
// it never overrides a capable device into the fallback by mistake.
function isLikelyLowPower() {
  const mem = navigator.deviceMemory; // Chrome/Edge/Android only
  const cores = navigator.hardwareConcurrency;
  return (typeof mem === 'number' && mem <= 1) || (typeof cores === 'number' && cores <= 2);
}

function initHero() {
  const hero = document.querySelector('.hero');
  const canvas = hero ? hero.querySelector('canvas') : null;
  if (!canvas) return;

  if (!isWebGLAvailable() || isLikelyLowPower()) {
    // Graceful fallback: a static portrait + gradient (see .hero.no-webgl
    // in styles.css) instead of a blank/broken canvas or a janky,
    // battery-draining simulation on weak hardware.
    hero.classList.add('no-webgl');
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, precision: 'highp' });
  } catch (e) {
    hero.classList.add('no-webgl');
    return;
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const simScene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // Two ping-pong render targets.
  const rtOptions = {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.FloatType,
  };
  const pingPong = [
    new THREE.WebGLRenderTarget(CONFIG.simSize, CONFIG.simSize, rtOptions),
    new THREE.WebGLRenderTarget(CONFIG.simSize, CONFIG.simSize, rtOptions),
  ];
  let currentTarget = 0;

  // Clear both once at startup.
  for (const target of pingPong) {
    renderer.setRenderTarget(target);
    renderer.clear();
  }
  renderer.setRenderTarget(null);

  // Mouse state, normalized [0,1] canvas coordinates.
  const mouse = new THREE.Vector2(0.5, 0.5);
  const prevMouse = new THREE.Vector2(0.5, 0.5);
  let isMoving = false;
  let lastMoveTime = 0;

  // Idle auto-trail state.
  const autoMouse = new THREE.Vector2(0.5, 0.5);
  const prevAutoMouse = new THREE.Vector2(0.5, 0.5);

  // Clock for the ambient drift — runs continuously, independent of input.
  const clockStart = performance.now();

  // Placeholder textures so the shaders always have something to sample
  // before the real portrait images load.
  function makeSolidTexture(hex) {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 4, 4);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  const topTexture = makeSolidTexture('#0000ff');
  const bottomTexture = makeSolidTexture('#ff0000');
  const topTextureSize = new THREE.Vector2(1, 1);
  const bottomTextureSize = new THREE.Vector2(1, 1);

  // Simulation (trail) material.
  const trailsMaterial = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: fluidFragmentShader,
    uniforms: {
      uPrevTrails: { value: pingPong[0].texture },
      uMouse: { value: mouse },
      uPrevMouse: { value: prevMouse },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uDecay: { value: CONFIG.decay },
      uIsMoving: { value: false },
    },
  });

  // Display (composite) material.
  const displayMaterial = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: displayFragmentShader,
    uniforms: {
      uFluid: { value: pingPong[0].texture },
      uTopTexture: { value: topTexture },
      uBottomTexture: { value: bottomTexture },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uTopTextureSize: { value: topTextureSize },
      uBottomTextureSize: { value: bottomTextureSize },
      uDpr: { value: Math.min(window.devicePixelRatio, 2) },
      uTime: { value: 0 },
      uAmbientSpeed: { value: CONFIG.ambientSpeed },
      uAmbientScale: { value: CONFIG.ambientScale },
      uAmbientEdge: { value: CONFIG.ambientEdge },
    },
  });

  const quadGeometry = new THREE.PlaneGeometry(2, 2);
  const displayMesh = new THREE.Mesh(quadGeometry, displayMaterial);
  scene.add(displayMesh);

  const simMesh = new THREE.Mesh(quadGeometry, trailsMaterial);
  simScene.add(simMesh);

  // Load the real portrait images, downscaling if they exceed the max
  // texture size, and swap them into the uniforms once ready.
  function loadPortrait(src, uniformRef, sizeUniform) {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      let { width, height } = img;
      let source = img;

      if (width > CONFIG.maxTextureSize || height > CONFIG.maxTextureSize) {
        const scale = CONFIG.maxTextureSize / Math.max(width, height);
        const w = Math.round(width * scale);
        const h = Math.round(height * scale);
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        off.getContext('2d').drawImage(img, 0, 0, w, h);
        source = off;
        width = w;
        height = h;
      }

      const tex = new THREE.CanvasTexture(source);
      tex.needsUpdate = true;
      tex.colorSpace = THREE.SRGBColorSpace;
      sizeUniform.set(width, height);
      uniformRef.value.dispose?.();
      uniformRef.value = tex;
      console.log(`[hero] loaded ${src} (${width}x${height})`);
    };
    img.onerror = (err) => {
      console.error(`[hero] failed to load ${src}`, err);
    };
    img.src = src;
  }

  loadPortrait('/portrait_top.png', displayMaterial.uniforms.uTopTexture, topTextureSize);
  loadPortrait('/portrait_bottom.png', displayMaterial.uniforms.uBottomTexture, bottomTextureSize);

  // --- Input -----------------------------------------------------------

  function setMouseFromClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const inside =
      clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;

    if (inside) {
      prevMouse.copy(mouse);
      const x = (clientX - rect.left) / rect.width;
      const y = 1 - (clientY - rect.top) / rect.height;
      mouse.set(x, y);
      isMoving = true;
      lastMoveTime = performance.now();
    } else {
      isMoving = false;
      // NEVER update lastMoveTime when outside the rect — this is what
      // lets the auto trail keep running while the cursor is elsewhere
      // on the page.
    }
  }

  window.addEventListener('mousemove', (e) => {
    setMouseFromClient(e.clientX, e.clientY);
  });

  // Passive: we only read the touch position to drive the fluid-trail
  // effect, we never block the page's native scroll (a previous
  // preventDefault() here was swallowing every swipe that started over
  // the hero canvas, which covers most of the first mobile screen).
  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        const t = e.touches[0];
        setMouseFromClient(t.clientX, t.clientY);
      }
    },
    { passive: true }
  );

  // --- Resize ------------------------------------------------------------

  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    displayMaterial.uniforms.uResolution.value.set(w, h);
    trailsMaterial.uniforms.uResolution.value.set(w, h);
    displayMaterial.uniforms.uDpr.value = dpr;
  }
  window.addEventListener('resize', onResize);

  // --- Render loop ---------------------------------------------------------

  function animate() {
    requestAnimationFrame(animate);

    const now = performance.now();
    if (isMoving && now - lastMoveTime > CONFIG.stopAfterMs) isMoving = false;

    const idleTime = now - lastMoveTime;
    const autoActive = idleTime > CONFIG.idleThresholdMs;

    // Swap ping-pong.
    const prevTarget = pingPong[currentTarget];
    currentTarget = (currentTarget + 1) % 2;
    const writeTarget = pingPong[currentTarget];
    trailsMaterial.uniforms.uPrevTrails.value = prevTarget.texture;

    if (autoActive) {
      // Idle auto-trail: a synthetic cursor drifts on layered,
      // incommensurate sine/cosine frequencies so the path is organic,
      // never repeats, and never spikes off-canvas.
      const easeIn = Math.min(1, (idleTime - CONFIG.idleThresholdMs) / CONFIG.idleEaseInMs);
      const t = now * 0.001;

      const targetX = 0.5 + 0.3 * Math.sin(t * 0.41) * 0.12 * Math.sin(t * 0.93 + 1.3);
      const targetY = 0.5 + 0.28 * Math.cos(t * 0.37 + 0.5) * 0.1 * Math.cos(t * 1.11 + 2.7);

      prevAutoMouse.copy(autoMouse);
      autoMouse.x += (targetX - autoMouse.x) * CONFIG.autoLerp * easeIn;
      autoMouse.y += (targetY - autoMouse.y) * CONFIG.autoLerp * easeIn;

      trailsMaterial.uniforms.uMouse.value.copy(autoMouse);
      trailsMaterial.uniforms.uPrevMouse.value.copy(prevAutoMouse);
      trailsMaterial.uniforms.uIsMoving.value = true;

      // Mirror onto mouse/prevMouse so the next real move continues from
      // where auto left off — no stale long segment on the handoff frame.
      mouse.copy(autoMouse);
      prevMouse.copy(prevAutoMouse);
    } else {
      trailsMaterial.uniforms.uMouse.value.copy(mouse);
      trailsMaterial.uniforms.uPrevMouse.value.copy(prevMouse);
      trailsMaterial.uniforms.uIsMoving.value = isMoving;
      // Mirror so the next idle cycle starts from the user's last position.
      autoMouse.copy(mouse);
      prevAutoMouse.copy(mouse);
    }

    renderer.setRenderTarget(writeTarget);
    renderer.render(simScene, camera);

    displayMaterial.uniforms.uFluid.value = writeTarget.texture;
    // Ambient drift keeps advancing every frame, with or without input.
    displayMaterial.uniforms.uTime.value = (now - clockStart) * 0.001;

    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }

  animate();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHero);
} else {
  initHero();
}
