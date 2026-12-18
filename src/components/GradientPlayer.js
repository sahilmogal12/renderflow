'use client';

import { useEffect, useRef } from 'react';
import { AuraRenderer } from '@/effects';

export default function GradientPlayer({
  category,
  colors,
  theme,
  speed,
  intensity,
  direction,
  isPlaying,
  onRendererReady,
}) {
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);

  // Initialize WebGL renderer once on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new AuraRenderer(canvas);
    rendererRef.current = renderer;
    if (onRendererReady) {
      onRendererReady(renderer, canvas);
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    renderer.setTarget({ reducedMotion: motionQuery.matches });

    const handleMotionChange = (e) => {
      renderer.setTarget({ reducedMotion: e.matches });
    };
    motionQuery.addEventListener('change', handleMotionChange);

    const handleResize = () => {
      renderer.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const loop = (now) => {
      renderer.render(now);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
      renderer.destroy();
      rendererRef.current = null;
    };
  }, [onRendererReady]);

  // Update target parameters smoothly without recreating the renderer
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.setTarget({
        category,
        colors,
        theme: theme === 'light' ? 1 : 0,
        speed,
        intensity,
        direction,
        isPlaying,
      });
    }

    // Sync CSS custom properties on :root
    const root = document.documentElement;
    root.style.setProperty('--aura-bg', theme === 'light' ? '#ffffff' : '#000000');
    root.style.setProperty('--aura-c1', colors[0] || '#023e8a');
    root.style.setProperty('--aura-c2', colors[1] || '#0077b6');
    root.style.setProperty('--aura-c3', colors[2] || '#00b4d8');
    root.style.setProperty('--aura-c4', colors[3] || '#03045e');
    root.style.setProperty('--aura-speed', `${speed}`);
    root.style.setProperty('--aura-intensity', `${intensity}`);
    root.style.setProperty('--aura-angle', `${direction}deg`);
  }, [category, colors, theme, speed, intensity, direction, isPlaying]);

  return (
    <div className="aura-stage" aria-hidden="true">
      <canvas ref={canvasRef} className="aura-canvas" />
    </div>
  );
}
