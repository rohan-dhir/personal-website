'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import { Renderer, Camera, Geometry, Program, Mesh } from 'ogl';

interface ParticlesProps {
  particleCount?: number;
  particleSize?: number;
  particleColor?: [number, number, number];
  speedFactor?: number;
  className?: string;
  isPortrait?: boolean;
}

const DEFAULT_COLOR: [number, number, number] = [1, 1, 1];

interface ParticleState {
  renderer: Renderer;
  geometry: Geometry;
  program: Program;
  particles: Mesh;
  camera: Camera;
  animationId: number;
  elapsed: number;
  lastTime: number;
  handleResize: () => void;
}

const Particles: React.FC<ParticlesProps> = ({
  particleCount = 800,
  particleSize = 1.5,
  particleColor,
  speedFactor = 1,
  className = '',
  isPortrait = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<ParticleState | null>(null);

  const color = useMemo(
    () => particleColor ?? DEFAULT_COLOR,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [particleColor?.[0], particleColor?.[1], particleColor?.[2]]
  );

  const destroyState = () => {
    const s = stateRef.current;
    if (!s) return;

    cancelAnimationFrame(s.animationId);
    window.removeEventListener('resize', s.handleResize);

    const gl = s.renderer.gl;
    if (gl.canvas.parentNode) {
      gl.canvas.parentNode.removeChild(gl.canvas);
    }

    try { s.geometry.remove(); } catch (_) {}
    try { s.program.remove(); } catch (_) {}

    stateRef.current = null;
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // If state already exists from a previous mount (React strict mode),
    // just re-attach the canvas and restart the animation loop
    if (stateRef.current) {
      const s = stateRef.current;
      const gl = s.renderer.gl;

      if (!gl.canvas.parentNode) {
        container.appendChild(gl.canvas);
      }

      // Restart animation
      const animate = () => {
        s.animationId = requestAnimationFrame(animate);

        const now = performance.now();
        const delta = (now - s.lastTime) / 1000;
        s.lastTime = now;
        s.elapsed += delta;

        s.program.uniforms.uTime.value = s.elapsed;
        s.renderer.render({ scene: s.particles, camera: s.camera });
      };

      window.addEventListener('resize', s.handleResize);
      s.lastTime = performance.now();
      animate();

      return () => {
        cancelAnimationFrame(s.animationId);
        window.removeEventListener('resize', s.handleResize);
      };
    }

    // Remove any orphaned canvases
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    // Fresh initialization
    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio, 2),
      });
    } catch (e) {
      console.warn('Particles: failed to create renderer', e);
      return;
    }

    const gl = renderer.gl;
    if (!gl) return;

    container.appendChild(gl.canvas);

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    const aspect = containerWidth / containerHeight;

    const camera = new Camera(gl, { fov: 45 });
    camera.position.z = isPortrait ? 45 : 35;

    const spreadX = aspect < 1 ? 40 : 80;
    const spreadY = aspect < 1 ? 70 : 60;

    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const randoms = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * spreadX;
      positions[i3 + 1] = (Math.random() - 0.5) * spreadY;
      positions[i3 + 2] = (Math.random() - 0.5) * 30;
      sizes[i] = Math.random() * particleSize + 2;
      randoms[i] = Math.random();
    }

    let geometry: Geometry;
    let program: Program;
    let particles: Mesh;

    try {
      geometry = new Geometry(gl, {
        position: { size: 3, data: positions },
        size: { size: 1, data: sizes },
        random: { size: 1, data: randoms },
      });

      const vertex = `
        attribute vec3 position;
        attribute float size;
        attribute float random;

        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;

        varying float vAlpha;
        varying float vRandom;

        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * 0.5 + random * 6.28) * 1.0;
          pos.y += cos(uTime * 0.3 + random * 6.28) * 1.0;
          pos.z += sin(uTime * 0.4 + random * 6.28) * 0.5;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = size * (80.0 / -mvPosition.z);
          vAlpha = smoothstep(100.0, 20.0, -mvPosition.z);
          vRandom = random;
        }
      `;

      const fragment = `
        precision highp float;

        uniform vec3 uColor;
        uniform float uTime;

        varying float vAlpha;
        varying float vRandom;

        void main() {
          vec2 center = gl_PointCoord - 0.5;
          float dist = length(center);
          float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
          alpha *= vAlpha;
          float pulse = 0.85 + 0.15 * sin(uTime * 2.0 + vRandom * 6.28);
          alpha *= pulse;
          vec3 col = uColor * 1.5;
          col += 0.2 * sin(vRandom * 6.28);
          col = clamp(col, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha);
        }
      `;

      program = new Program(gl, {
        vertex,
        fragment,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: color },
        },
        transparent: true,
        depthTest: false,
      });

      particles = new Mesh(gl, { mode: gl.POINTS, geometry, program });
    } catch (e) {
      console.warn('Particles: WebGL setup failed', e);
      if (gl.canvas.parentNode) gl.canvas.parentNode.removeChild(gl.canvas);
      return;
    }

    // Build state object
    const state: ParticleState = {
      renderer,
      geometry,
      program,
      particles,
      camera,
      animationId: 0,
      elapsed: 0,
      lastTime: performance.now(),
      handleResize: () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        renderer.setSize(width, height);
        camera.perspective({ aspect: width / height });
      },
    };

    stateRef.current = state;

    const animate = () => {
      state.animationId = requestAnimationFrame(animate);

      const now = performance.now();
      const delta = (now - state.lastTime) / 1000;
      state.lastTime = now;
      state.elapsed += delta;

      program.uniforms.uTime.value = state.elapsed;
      renderer.render({ scene: particles, camera });
    };

    state.handleResize();
    window.addEventListener('resize', state.handleResize);
    animate();

    return () => {
      cancelAnimationFrame(state.animationId);
      window.removeEventListener('resize', state.handleResize);
    };
  }, [particleCount, particleSize, color, speedFactor, isPortrait]);

  // Real cleanup on unmount — destroy GPU resources
  useEffect(() => {
    return () => {
      destroyState();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className={`particles-container ${className}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
};

export default Particles;
