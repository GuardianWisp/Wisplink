import type * as Three from "three";

/**
 * The interactive glass star on the home page. Plain three.js: the word
 * "Wisplink" is drawn inside the scene so the glass can refract it.
 * Returns a cleanup function.
 */
export function mountGlassStar(THREE: typeof Three, stage: HTMLElement, label: string, onLost: () => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phone = window.matchMedia("(max-width: 760px)").matches;
  const BG = "#F5F5F5";
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1.5 : 1.75));
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", label);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.z = 12;

  /* studio for reflections: white softboxes and black flags, so glass reads on a light page */
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#9b9b9b');
  const panel = (w: number, h: number, color: string, k: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  };
  panel(9, 5, '#ffffff', 3.2, 0, 9, 2);
  panel(2, 9, '#ffffff', 2.4, -8, 1, 4);
  panel(1.2, 10, '#ffffff', 2.0, 8, 0, -1);
  panel(2.2, 12, '#050505', 1, 7, 0, 5);
  panel(1.4, 12, '#050505', 1, -7, -1, -4);
  panel(14, 3, '#151515', 1, 0, -7, 2);
  panel(5, 2.5, '#dfe9ff', 1.6, -4, -3, 8);
  panel(3, 1.2, '#B8E23A', 1.3, 6, -4, -6);
  panel(4, 4, '#ffffff', 1.4, 3, 3, 10);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.02);
  scene.environment = environment.texture;

  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(-4, 6, 8);
  scene.add(key);

  const wordCanvas = document.createElement("canvas");
  const wordTex = new THREE.CanvasTexture(wordCanvas);
  wordTex.colorSpace = THREE.SRGBColorSpace;
  wordTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const word = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: wordTex }));
  word.position.z = -2.6;
  scene.add(word);

  const view = { w: 1, h: 1, W: 1, H: 1 };
  function drawWord() {
    const dpr = Math.min(window.devicePixelRatio, 2);
    const cw = Math.min(4096, Math.round(view.W * dpr));
    const ch = Math.round((cw * view.H) / view.W);
    wordCanvas.width = cw;
    wordCanvas.height = ch;
    const g = wordCanvas.getContext("2d");
    if (!g) return;
    g.fillStyle = BG;
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = "#000";
    g.textBaseline = "alphabetic";
    g.font = "500 200px 'WL Golos', system-ui, sans-serif";
    if ("letterSpacing" in g) g.letterSpacing = "-9px";
    const m = g.measureText("Wisplink");
    const left = m.actualBoundingBoxLeft;
    const width = left + m.actualBoundingBoxRight;
    const k = (cw * 0.945) / width;
    g.setTransform(k, 0, 0, k, (cw - width * k) / 2 + left * k, ch / 2 + (m.actualBoundingBoxAscent * 0.74 * k) / 2);
    g.fillText("Wisplink", 0, 0);
    wordTex.dispose();
    wordTex.needsUpdate = true;
  }

  const glass = new THREE.MeshPhysicalMaterial({ color: "#ffffff", metalness: 0, roughness: 0.015, transmission: 1, ior: 1.46, thickness: 0.75, dispersion: phone ? 2 : 4, envMapIntensity: 1.25, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, attenuationColor: new THREE.Color("#e9f2f4"), attenuationDistance: 3.5 });

  /* smooth four-point surface with exact normals */
  const star = new THREE.Group();
  {
    const P = 0.66, C = 0.36, E = 0.0025;
    const F = (x: number, y: number, z: number) => Math.pow(Math.pow(x * x + E, P / 2) + Math.pow(y * y + E, P / 2) - 2 * Math.pow(E, P / 2), 2 / P) + (z / C) ** 2;
    const geometry = new THREE.SphereGeometry(1, 256, 192);
    geometry.rotateX(Math.PI / 2);
    const pos = geometry.getAttribute("position") as Three.BufferAttribute, nor = geometry.getAttribute("normal") as Three.BufferAttribute, n = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      n.fromBufferAttribute(pos, i).normalize();
      let lo = 0, hi = 2;
      for (let k = 0; k < 26; k++) { const r = (lo + hi) / 2; if (F(n.x * r, n.y * r, n.z * r) > 1) hi = r; else lo = r; }
      const x = n.x * lo, y = n.y * lo, z = n.z * lo, d = 1e-4;
      pos.setXYZ(i, x * 1.68, y * 1.68, z * 1.68);
      n.set(F(x + d, y, z) - F(x - d, y, z), F(x, y + d, z) - F(x, y - d, z), F(x, y, z + d) - F(x, y, z - d)).normalize();
      nor.setXYZ(i, n.x, n.y, n.z);
    }
    star.add(new THREE.Mesh(geometry, glass));
  }
  scene.add(star);

  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 24), new THREE.MeshStandardMaterial({ color: "#B8E23A", emissive: "#6f9112", emissiveIntensity: 0.35, roughness: 0.35 }));
  scene.add(bead);

  const t0 = performance.now();
  const clock = () => (performance.now() - t0) / 1000;
  let baseScale = 1;
  let grow = calm.matches ? 1 : 0;
  const rot = { x: -0.12, y: -0.45, vx: 0, vy: 0 };
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let kick = -99;
  let down: { x: number; y: number; moved: number } | null = null;
  let visible = true;
  let alive = true;
  let raf = 0;
  let prev = 0;

  function frame() {
    raf = 0;
    const now = clock();
    const dt = Math.min(0.05, now - prev);
    prev = now;
    const f = dt * 60;
    grow = Math.min(1, grow + dt * 1.8);
    if (!down) {
      rot.y += rot.vy * f;
      rot.x += rot.vx * f;
      rot.vy *= Math.pow(0.94, f);
      rot.vx *= Math.pow(0.9, f);
    }
    look.x += (look.tx - look.x) * Math.min(1, dt * 5);
    look.y += (look.ty - look.y) * Math.min(1, dt * 5);
    const still = calm.matches;
    const age = now - kick;
    const wob = still ? 0 : Math.exp(-age * 3.2) * Math.sin(age * 15) * 0.16;
    const s = baseScale * (0.72 + 0.28 * (1 - Math.pow(1 - grow, 3)));
    const float = still ? 0 : Math.sin(now * 0.9) * 0.07;
    const sway = still ? 0 : Math.sin(now * 0.55) * 0.34;
    star.rotation.set(rot.x - look.y * 0.5, rot.y + look.x * 0.8 + sway, still ? 0 : Math.sin(now * 0.4) * 0.09);
    star.scale.set(s * (1 + wob), s * (1 - wob), s * (1 + wob * 0.5));
    star.position.set(look.x * 0.5, float + look.y * 0.3, 0);
    const a = still ? 0.9 : now * 0.8;
    bead.position.set(Math.cos(a) * 2.25 * baseScale, Math.sin(a * 0.9) * 0.9 * baseScale + float, Math.sin(a) * 1.6);
    bead.scale.setScalar(baseScale);
    renderer.render(scene, camera);
    /* with reduced motion, render only while the pointer or inertia changes something */
    const settling = Math.abs(rot.vx) + Math.abs(rot.vy) + Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.002;
    if (!still || settling) wake();
  }
  function wake() {
    if (alive && visible && !document.hidden && !raf) raf = requestAnimationFrame(frame);
  }

  function resize() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    if (!W || !H) return;
    view.W = W;
    view.H = H;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    view.h = 2 * 12 * Math.tan(THREE.MathUtils.degToRad(15));
    view.w = view.h * camera.aspect;
    const far = (12 - word.position.z) / 12;
    word.scale.set(view.w * far, view.h * far, 1);
    baseScale = Math.min(view.h / 4.5, view.w / (camera.aspect < 0.9 ? 5.3 : 4.1));
    drawWord();
    wake();
  }

  const spin = () => {
    kick = clock();
    if (!calm.matches) rot.vy += 0.16;
    wake();
  };
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY, moved: 0 };
    canvas.classList.add("is-drag");
    canvas.setPointerCapture(e.pointerId);
    wake();
  };
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    look.tx = (e.clientX - r.left) / r.width - 0.5;
    look.ty = 0.5 - (e.clientY - r.top) / r.height;
    if (down) {
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      down.moved += Math.abs(dx) + Math.abs(dy);
      down.x = e.clientX;
      down.y = e.clientY;
      rot.y += dx * 0.007;
      rot.x += dy * 0.005;
      rot.vy = calm.matches ? 0 : dx * 0.007;
      rot.vx = calm.matches ? 0 : dy * 0.005;
    }
    wake();
  };
  const release = () => {
    down = null;
    canvas.classList.remove("is-drag");
    wake();
  };
  const onUp = () => {
    if (down && down.moved < 8) spin();
    release();
  };
  const onLeave = () => {
    look.tx = look.ty = 0;
    wake();
  };
  const onKey = (e: KeyboardEvent) => {
    const turns: Record<string, [number, number] | undefined> = { ArrowLeft: [0, -0.25], ArrowRight: [0, 0.25], ArrowUp: [-0.2, 0], ArrowDown: [0.2, 0] };
    const turn = turns[e.key];
    if (turn) {
      rot.x += turn[0];
      rot.y += turn[1];
      e.preventDefault();
      wake();
    }
    if (e.key === "Enter" || e.key === " ") {
      spin();
      e.preventDefault();
    }
  };
  const lost = () => onLost();
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("keydown", onKey);
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", wake);

  const sizes = new ResizeObserver(resize);
  const seen = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    wake();
  });

  stage.appendChild(canvas);
  sizes.observe(stage);
  seen.observe(stage);
  resize();
  frame();

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    sizes.disconnect();
    seen.disconnect();
    document.removeEventListener("visibilitychange", wake);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.remove();
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as Three.Material).dispose();
      }
    });
    studio.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as Three.Material).dispose();
      }
    });
    wordTex.dispose();
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
