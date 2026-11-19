import React, { useEffect, useRef, useState } from 'react';
import { compileShaderProgram } from './kinetic-shader';

interface UniformRefs {
  time: WebGLUniformLocation | null;
  resolution: WebGLUniformLocation | null;
  pointer: WebGLUniformLocation | null;
  velocity: WebGLUniformLocation | null;
  scroll: WebGLUniformLocation | null;
}

function setupQuadGeometry(gl: WebGLRenderingContext, program: WebGLProgram): WebGLBuffer | null {
  const buffer = gl.createBuffer();
  if (!buffer) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
  return buffer;
}

function readUniforms(gl: WebGLRenderingContext, program: WebGLProgram): UniformRefs {
  return {
    time: gl.getUniformLocation(program, 'u_time'),
    resolution: gl.getUniformLocation(program, 'u_resolution'),
    pointer: gl.getUniformLocation(program, 'u_pointer'),
    velocity: gl.getUniformLocation(program, 'u_velocity'),
    scroll: gl.getUniformLocation(program, 'u_scroll'),
  };
}

/**
 * Continuous real-time 3D WebGL sculpture reacting to pointer movement and scroll,
 * with graceful studio gradient fallback if WebGL context creation fails.
 */
export default function KineticFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const program = compileShaderProgram(gl);
    if (!program) {
      setWebglFailed(true);
      return;
    }

    gl.useProgram(program);
    const buffer = setupQuadGeometry(gl, program);
    const uniforms = readUniforms(gl, program);

    const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, vel: 0 };
    let elapsedTime = 1.4;
    let lastStamp = performance.now();
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const drawFrame = (timeSec: number) => {
      gl.uniform1f(uniforms.time, timeSec);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl.uniform1f(uniforms.velocity, pointer.vel);
      gl.uniform1f(uniforms.scroll, Math.min(window.scrollY / 900, 1.5));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const handlePointer = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      const delta = Math.hypot(nx - pointer.targetX, ny - pointer.targetY);
      pointer.vel = Math.min(1.5, pointer.vel + delta * 12);
      pointer.targetX = nx;
      pointer.targetY = ny;
    };

    resize();
    drawFrame(elapsedTime);

    const tick = (now: number) => {
      const dt = Math.min((now - lastStamp) / 1000, 0.05);
      lastStamp = now;

      elapsedTime += dt;
      pointer.x += (pointer.targetX - pointer.x) * 0.08;
      pointer.y += (pointer.targetY - pointer.y) * 0.08;
      pointer.vel *= 0.92;
      drawFrame(elapsedTime);

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointer, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointer);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[#F5F4F0]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 55% at 72% 48%, rgba(10, 10, 13, 0.08), rgba(245, 244, 240, 0.98) 72%)',
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none block"
    />
  );
}
