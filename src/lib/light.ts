import fragment from "./light.frag?raw";
import { Ripples } from "./ripples";

export function illuminate(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
  });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [
      gl.VERTEX_SHADER,
      "attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}",
    ],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader));
      return;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(program, "time");
  const pointer = gl.getUniformLocation(program, "pointer");
  const resolution = gl.getUniformLocation(program, "resolution");
  const progress = gl.getUniformLocation(program, "progress");
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  let waves: Ripples;
  let travel = 0,
    goal = 0;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    phase = 0,
    last = 0,
    frame = 0,
    visible = true;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const paused = () =>
    reduced.matches || document.documentElement.hasAttribute("data-paused");
  function draw() {
    gl!.uniform1f(progress, travel);
    gl!.uniform2f(pointer, x, y);
    gl!.uniform1f(time, phase);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - last < 15) return;
    const dt = Math.min(65, now - last);
    if (waves.advance(dt)) {
      gl!.texSubImage2D(
        gl!.TEXTURE_2D,
        0,
        0,
        0,
        waves.width,
        waves.height,
        gl!.LUMINANCE_ALPHA,
        gl!.UNSIGNED_BYTE,
        waves.pixels,
      );
    }
    phase += dt * 0.00019;
    last = now;
    const follow = 1 - Math.exp(-dt / 275);
    x += (tx - x) * follow;
    y += (ty - y) * follow;
    travel += (goal - travel) * (1 - Math.exp(-dt / 90));
    draw();
  }
  function update() {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      x = y = travel = 0;
      size();
    }
    if (visible && !paused() && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, Math.sqrt(1900000 / (w * h)));
    waves = new Ripples(w / h);
    gl!.texImage2D(
      gl!.TEXTURE_2D,
      0,
      gl!.LUMINANCE_ALPHA,
      waves.width,
      waves.height,
      0,
      gl!.LUMINANCE_ALPHA,
      gl!.UNSIGNED_BYTE,
      waves.pixels,
    );
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(resolution, canvas.width, canvas.height);
    draw();
  }
  size();
  canvas.style.opacity = "1";
  const hero = canvas.parentElement!;
  new ResizeObserver(size).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    update();
  }).observe(canvas);
  let lastInput = 0;
  function interact(e: PointerEvent) {
    if (!visible || paused() || (e.target as Element).closest("button,a"))
      return;
    const u = e.clientX / canvas.clientWidth;
    const v = (e.clientY + scrollY) / canvas.clientHeight;
    const distance = Math.hypot(u - 0.5 - tx, v - 0.5 - ty);
    tx = u - 0.5;
    ty = v - 0.5;
    if (e.type === "pointerdown") waves.touch(u, v, 1.45, 6);
    else if (e.timeStamp - lastInput > 22 && distance > 0.001) {
      waves.touch(u, v, Math.min(0.55, 0.18 + distance * 9), 4.5);
      lastInput = e.timeStamp;
    }
  }
  hero.addEventListener("pointermove", interact);
  hero.addEventListener("pointerdown", interact);
  hero.addEventListener("pointerleave", () => {
    tx = ty = 0;
  });
  canvas.addEventListener("webglcontextlost", () => {
    canvas.style.opacity = "0";
    cancelAnimationFrame(frame);
  });
  document.addEventListener("visibilitychange", update);
  document.addEventListener("motionchange", update);
  reduced.addEventListener("change", update);
  return (value: number) => {
    goal = value;
  };
}
