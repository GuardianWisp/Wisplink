import { vertexShader, fragmentShader } from "./shaders";

/**
 * Огонёк на главной: WebGL-шейдер плюс, если браузер умеет, HTML-in-Canvas.
 * Движок не трогает DOM-структуру: где лежит «линза» (внутри canvas или
 * рядом с ним), решает React.
 */
export type WispParams = { turb: number; glow: number; speed: number; warp: number };

type DrawableCanvas = HTMLCanvasElement & {
  onpaint: (() => void) | null;
  requestPaint: () => void;
  getElementImageDefaultSize?: (el: Element) => { width: number; height: number };
  captureElementImage?: (el: Element) => { width: number; height: number; close?: () => void };
  updateElementGeometry?: (el: Element, options: { canvasTransform: DOMMatrix }) => void;
};

type DrawableGL = WebGL2RenderingContext & {
  texElementSubImage2D?: (
    target: number, level: number, x: number, y: number, el: Element
  ) => void;
};

export function supportsHtmlInCanvas(): boolean {
  return (
    typeof window !== "undefined" &&
    "requestPaint" in HTMLCanvasElement.prototype &&
    "WebGL2RenderingContext" in window &&
    "texElementSubImage2D" in WebGL2RenderingContext.prototype
  );
}

export function createWisp(
  canvasElement: HTMLCanvasElement,
  stage: HTMLElement,
  params: { current: WispParams },
  onLensError: () => void
) {
  const canvas = canvasElement as DrawableCanvas;
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    premultipliedAlpha: false,
  }) as DrawableGL | null;
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  const vs = compile(gl.VERTEX_SHADER, vertexShader);
  const fs = compile(gl.FRAGMENT_SHADER, fragmentShader);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const U = {
    res: uniform("res"), pos: uniform("pos"), vel: uniform("vel"), click: uniform("click"),
    t: uniform("t"), turb: uniform("turb"), glow: uniform("glow"), age: uniform("age"),
    warp: uniform("warp"), useDom: uniform("useDom"), dom: uniform("dom"),
  };

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    pos: [0.76, 0.67] as [number, number],
    aim: [0.76, 0.67] as [number, number],
    vel: [0, 0] as [number, number],
    click: [0.5, 0.5] as [number, number],
    hit: -9,
  };
  let lens: HTMLElement | null = null;
  let ready = false;
  let failures = 0;
  let texWidth = 0;
  let texHeight = 0;
  let time = 3;
  let last = 0;
  let raf = 0;
  let timeout = 0;
  let visible = true;
  let hovering = false;

  function draw() {
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.useProgram(program);
    gl!.uniform2f(U.res, canvas.width, canvas.height);
    gl!.uniform2f(U.pos, ...state.pos);
    gl!.uniform2f(U.vel, ...state.vel);
    gl!.uniform2f(U.click, ...state.click);
    gl!.uniform1f(U.t, time);
    gl!.uniform1f(U.turb, params.current.turb / 100);
    gl!.uniform1f(U.glow, params.current.glow / 100);
    gl!.uniform1f(U.warp, params.current.warp / 50);
    gl!.uniform1f(U.age, still ? 9 : performance.now() / 1000 - state.hit);
    gl!.uniform1f(U.useDom, lens && ready ? 1 : 0);
    gl!.uniform1i(U.dom, 0);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  function upload() {
    if (!lens) return;
    try {
      const size = canvas.getElementImageDefaultSize
        ? canvas.getElementImageDefaultSize(lens)
        : canvas.captureElementImage!(lens);
      const width = Math.ceil(size.width);
      const height = Math.ceil(size.height);
      (size as { close?: () => void }).close?.();
      if (!width || !height) throw new Error("no element size");

      gl!.bindTexture(gl!.TEXTURE_2D, texture);
      if (width !== texWidth || height !== texHeight) {
        texWidth = width;
        texHeight = height;
        gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, width, height, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
      }
      // шейдер смешивает как premultiplied alpha, иначе края букв получаются рваными
      gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl!.texElementSubImage2D!(gl!.TEXTURE_2D, 0, 0, 0, lens);
      const error = gl!.getError();
      if (error) throw new Error(`GL ${error}`);
      canvas.updateElementGeometry?.(lens, { canvasTransform: new DOMMatrix() });
      ready = true;
      draw();
    } catch {
      if (++failures > 3) onLensError();
    }
  }

  function fit() {
    const ratio = Math.min(window.devicePixelRatio || 1, lens ? 2 : 1.35);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (width && (canvas.width !== width || canvas.height !== height)) {
      canvas.width = width;
      canvas.height = height;
      ready = false;
    }
    if (lens) {
      // внутри canvas линза не растягивает сцену сама, поэтому высоту ведём вручную
      lens.style.minHeight = "0";
      lens.style.height = "auto";
      const needed = lens.offsetHeight;
      if (needed > stage.clientHeight + 1) stage.style.minHeight = `${needed}px`;
      lens.style.height = `${canvas.clientHeight}px`;
      canvas.requestPaint();
    }
    draw();
  }

  function setLens(element: HTMLElement | null) {
    window.clearTimeout(timeout);
    lens = element;
    ready = false;
    failures = 0;
    if (element) {
      canvas.setAttribute("content", "drawable");
      element.setAttribute("drawable", "");
      canvas.onpaint = upload;
      // если кадр так и не пришёл, возвращаемся к обычному HTML
      timeout = window.setTimeout(() => !ready && onLensError(), 2500);
    } else if (canvas.hasAttribute("content")) {
      canvas.onpaint = null;
      canvas.removeAttribute("content");
      stage.style.minHeight = "";
    }
    fit();
  }

  function frame(ms: number) {
    const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
    last = ms;
    if (visible && !document.hidden) {
      time += dt * (0.25 + (params.current.speed / 100) * 1.8);
      if (!hovering) {
        const wide = canvas.clientWidth > 520;
        state.aim = [
          (wide ? 0.76 : 0.82) + Math.sin(ms / 2600) * 0.05,
          (wide ? 0.67 : 0.37) + Math.cos(ms / 3400) * 0.05,
        ];
      }
      const [ox, oy] = state.pos;
      const k = 1 - Math.pow(0.02, dt);
      state.pos = [ox + (state.aim[0] - ox) * k, oy + (state.aim[1] - oy) * k];
      state.vel = [
        state.vel[0] * 0.9 + (state.pos[0] - ox) * 0.9,
        state.vel[1] * 0.9 + (state.pos[1] - oy) * 0.4,
      ];
      draw();
    }
    raf = requestAnimationFrame(frame);
  }

  const point = (e: PointerEvent): [number, number] => {
    const r = stage.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  const onMove = (e: PointerEvent) => { hovering = true; state.aim = point(e); };
  const onLeave = () => { hovering = false; };
  const onDown = (e: PointerEvent) => { state.click = point(e); state.hit = performance.now() / 1000; };
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("pointerdown", onDown);

  const intersection = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; });
  intersection.observe(stage);
  const resize = new ResizeObserver(fit);
  resize.observe(stage);
  document.fonts.ready.then(() => lens && canvas.requestPaint());

  fit();
  if (!still) raf = requestAnimationFrame(frame);

  return {
    setLens,
    redraw: draw,
    destroy() {
      cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
      canvas.onpaint = null;
      intersection.disconnect();
      resize.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("pointerdown", onDown);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

export type Wisp = NonNullable<ReturnType<typeof createWisp>>;
