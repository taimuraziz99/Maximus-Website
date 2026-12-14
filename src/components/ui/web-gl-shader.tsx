import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * Brand version of the 21st.dev "web-gl-shader" (designali-in).
 * Same idea (glowing sine waves in a fragment shader), rebuilt for Arcade v1.0:
 * - colours are Lapis ground with Sky, Limestone and one Terracotta wave, not RGB neon
 * - raw WebGL instead of three.js (about 2 KB instead of about 150 KB)
 * - fills its parent instead of the whole window
 * - pauses when off screen or the tab is hidden, caps pixel ratio for phones
 * - renders a single still frame when the visitor prefers reduced motion
 */

const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragment = `
precision mediump float;
uniform vec2 resolution;
uniform float time;

float wave(vec2 p, float offset, float speed, float amp, float freq) {
  float y = sin((p.x + time * speed + offset) * freq) * amp
          + sin((p.x * 0.6 - time * speed * 0.7 + offset * 2.0) * freq * 0.5) * amp * 0.5;
  return 0.0035 / abs(p.y - y * 0.55);
}

void main() {
  float m = min(resolution.x, resolution.y);
  // x centred, y measured up from the bottom edge so the waves always sit low, below the copy
  vec2 p = vec2((gl_FragCoord.x * 2.0 - resolution.x) / m, gl_FragCoord.y * 2.0 / m - 0.32);

  vec3 lapis = vec3(0.118, 0.227, 0.561);
  vec3 shade = vec3(0.165, 0.294, 0.659);
  vec3 sky = vec3(0.663, 0.741, 0.922);
  vec3 lime = vec3(0.937, 0.906, 0.847);
  vec3 terra = vec3(0.769, 0.333, 0.184);

  // soft vertical lift so the top of the hero reads slightly lighter
  vec3 col = mix(lapis, shade, smoothstep(0.0, 2.6, p.y) * 0.35);

  col += sky * wave(p, 0.0, 0.18, 0.22, 1.4) * 0.55;
  col += lime * wave(p + vec2(0.0, 0.08), 1.7, 0.14, 0.18, 1.7) * 0.35;
  col += sky * wave(p - vec2(0.0, 0.12), 3.1, 0.11, 0.26, 1.1) * 0.35;
  col += terra * wave(p + vec2(0.0, 0.02), 4.6, 0.16, 0.20, 1.55) * 0.9;

  gl_FragColor = vec4(col, 1.0);
}
`;

export function WebGLShader({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'resolution');
    const uTime = gl.getUniformLocation(program, 'time');

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let visible = true;
    let t = 2.0;
    let last = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
    };

    const draw = () => {
      gl.uniform1f(uTime, t);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const loop = (now: number) => {
      t += Math.min(now - last, 50) / 1000;
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduce || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    draw();
    canvas.dataset.ready = 'true';

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    });
    io.observe(canvas);

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('absolute inset-0 block h-full w-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100', className)}
    />
  );
}
