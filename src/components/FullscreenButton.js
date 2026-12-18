'use client';

import { Maximize2, Minimize2 } from 'lucide-react';

export default function FullscreenButton({ isFullscreen, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="aura-icon-btn"
      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
      title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen (F)'}
    >
      {isFullscreen ? (
        <Minimize2 size={16} strokeWidth={1.75} />
      ) : (
        <Maximize2 size={16} strokeWidth={1.75} />
      )}
    </button>
  );
}
