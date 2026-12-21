// Inline renderer for Telegram Web K shaders. See public/spoiler/LICENSE.txt.
const count = 98;
const width = 86;
const height = 35;
const step = 0.03125;

function surface() {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function fallback() {
  const canvas = surface();
  const ctx = canvas.getContext("2d")!;
  const dots = Array.from({ length: count }, () => ({
    x: Math.random() * width, y: Math.random() * height,
    phase: Math.random() * 6.28, speed: 5 + Math.random() * 12,
  }));
  let t = 0;
  function draw() {
    t += step;
    ctx.fillStyle = "white";
    ctx.clearRect(0, 0, width, height);
    for (const p of dots) {
      const angle = p.phase + Math.sin(t * 2 + p.phase);
      p.x = (p.x + step * p.speed * Math.cos(angle) + width) % width;
      p.y = (p.y + step * p.speed * Math.sin(angle) + height) % height;
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 4 + p.phase);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return { canvas, draw, dispose: () => {} };
}

async function shader(name: string) {
  const response = await fetch("/spoiler/" + name + ".glsl.txt");
  if (!response.ok) throw Error("Shader unavailable");
  return response.text();
}

async function renderer() {
  const [vertex, fragment] = await Promise.all([shader("vertex"), shader("fragment")]);
  const canvas = surface();
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: false });
  if (!gl) return fallback();
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const part = gl.createShader(type)!;
    gl.shaderSource(part, source);
    gl.compileShader(part);
    gl.attachShader(program, part);
    gl.deleteShader(part);
  }
  gl.transformFeedbackVaryings(program, ["outPosition", "outVelocity", "outTime", "outDuration"], gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return fallback();
  }
  gl.useProgram(program);
  const uniform = (key: string) => gl.getUniformLocation(program, key);
  gl.uniform2f(uniform("size"), width, height);
  gl.uniform3f(uniform("color"), 1, 1, 1);
  const config = {
    seed: Math.random() * 100, r: 3.3, deltaTime: step, noiseScale: 6,
    noiseSpeed: 0.6, noiseMovement: 4, dampingMult: 0.997, forceMult: 6,
    velocityMult: 1, longevity: 1.4, maxVelocity: 48,
  };
  for (const [key, value] of Object.entries(config)) gl.uniform1f(uniform(key), value);
  const reset = uniform("reset");
  const time = uniform("time");
  const buffers = [gl.createBuffer(), gl.createBuffer()];
  for (const buffer of buffers) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, count * 24, gl.DYNAMIC_COPY);
  }
  let frame = 0;
  const draw = () => {
    gl.uniform1f(reset, frame ? 0 : 1);
    gl.uniform1f(time, frame * step);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[frame % 2]);
    [0, 8, 16, 20].forEach((offset, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, i < 2 ? 2 : 1, gl.FLOAT, false, 24, offset);
    });
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, buffers[(frame + 1) % 2]);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.beginTransformFeedback(gl.POINTS);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.endTransformFeedback();
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
    frame++;
  };
  return { canvas, draw, dispose() {
    buffers.forEach(buffer => gl.deleteBuffer(buffer));
    gl.deleteProgram(program);
  }};
}

export function mountDust(node: HTMLElement) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let disposed = false;
  let pending = false;
  let effect: ReturnType<typeof fallback> | undefined;
  let request = 0;
  let last = -Infinity;
  function tick(now: number) {
    if (now - last >= 32) {
      effect?.draw();
      last = now;
    }
    request = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(request);
    if (disposed || !visible || document.hidden || motion.matches) {
      if (motion.matches) node.replaceChildren();
      return;
    }
    if (effect) {
      node.replaceChildren(effect.canvas);
      request = requestAnimationFrame(tick);
    } else if (!pending) {
      pending = true;
      renderer().catch(fallback).then(result => {
        if (disposed) return result.dispose();
        effect = result;
        update();
      });
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  observer.observe(node);
  motion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    disposed = true;
    observer.disconnect();
    motion.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
    cancelAnimationFrame(request);
    effect?.dispose();
    node.replaceChildren();
  };
}
