'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  SlidersHorizontal,
  Layers,
  Compass,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { GRADIENT_CATEGORIES } from '@/data/presets';

export default function GradientControls({
  isPlaying,
  onTogglePlay,
  onPrevPreset,
  onNextPreset,
  onRandomize,
  category,
  onSelectCategory,
  speed,
  onChangeSpeed,
  intensity,
  onChangeIntensity,
  direction,
  onChangeDirection,
  theme,
  onToggleTheme,
  isLibraryOpen,
  onToggleLibrary,
  isSettingsOpen,
  onToggleSettings,
}) {
  return (
    <div className="aura-dock-wrapper">
      {/* Settings Popover */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.section
            className="aura-settings-panel"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Animation Settings"
          >
            <div className="aura-panel-header">
              <span className="aura-panel-title">Motion & Atmosphere</span>
              <button
                type="button"
                onClick={onToggleSettings}
                className="aura-mini-close"
                aria-label="Close settings"
              >
                <X size={14} />
              </button>
            </div>

            <div className="aura-settings-body">
              <label className="aura-slider-row">
                <span className="aura-slider-head">
                  <span>Speed</span>
                  <span className="aura-slider-val">{speed.toFixed(2)}×</span>
                </span>
                <input
                  type="range"
                  min="0.1"
                  max="2.5"
                  step="0.05"
                  value={speed}
                  onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
                  className="aura-range"
                />
              </label>

              <label className="aura-slider-row">
                <span className="aura-slider-head">
                  <span>Intensity</span>
                  <span className="aura-slider-val">{Math.round(intensity * 100)}%</span>
                </span>
                <input
                  type="range"
                  min="0.25"
                  max="1.5"
                  step="0.05"
                  value={intensity}
                  onChange={(e) => onChangeIntensity(parseFloat(e.target.value))}
                  className="aura-range"
                />
              </label>

              <label className="aura-slider-row">
                <span className="aura-slider-head">
                  <span className="aura-inline-label">
                    <Compass size={13} />
                    Direction
                  </span>
                  <span className="aura-slider-val">{direction}°</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="1"
                  value={direction}
                  onChange={(e) => onChangeDirection(parseInt(e.target.value, 10))}
                  className="aura-range"
                />
              </label>

              <div className="aura-settings-actions">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="aura-pill-action"
                >
                  Canvas: {theme === 'light' ? 'White' : 'Black'}
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="aura-pill-action"
                >
                  {isPlaying ? 'Pause Motion' : 'Resume Motion'}
                </button>
              </div>

              <div className="aura-dev-row">
                <span className="aura-dev-label">Sahil Mogal</span>
                <div className="aura-dev-links">
                  <a
                    href="https://sahilmogal.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aura-dev-text-link"
                  >
                    <span>Portfolio</span>
                    <ArrowUpRight size={11} />
                  </a>
                  <a
                    href="https://github.com/sahilmogal12/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aura-dev-text-link"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={11} />
                  </a>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Main Floating Dock */}
      <motion.div
        className="aura-dock"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Playback Cluster */}
        <div className="aura-dock-group">
          <button
            type="button"
            onClick={onPrevPreset}
            className="aura-dock-btn"
            aria-label="Previous preset"
            title="Previous preset (←)"
          >
            <SkipBack size={15} />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="aura-dock-btn aura-play-btn"
            aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </button>

          <button
            type="button"
            onClick={onNextPreset}
            className="aura-dock-btn"
            aria-label="Next preset"
            title="Next preset (→)"
          >
            <SkipForward size={15} />
          </button>

          <button
            type="button"
            onClick={onRandomize}
            className="aura-dock-btn"
            aria-label="Randomize gradient"
            title="Randomize (R)"
          >
            <Shuffle size={15} />
          </button>
        </div>

        <span className="aura-dock-divider" aria-hidden="true" />

        {/* 9 Gradient Categories */}
        <div className="aura-category-strip" role="tablist" aria-label="Gradient Categories">
          {GRADIENT_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`aura-cat-pill ${active ? 'is-active' : ''}`}
              >
                {active && (
                  <motion.span
                    layoutId="auraCategoryIndicator"
                    className="aura-cat-pill-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="aura-cat-pill-label">{cat.name}</span>
              </button>
            );
          })}
        </div>

        <span className="aura-dock-divider" aria-hidden="true" />

        {/* Library & Settings Toggles */}
        <div className="aura-dock-group">
          <button
            type="button"
            onClick={onToggleLibrary}
            className={`aura-dock-btn ${isLibraryOpen ? 'is-active' : ''}`}
            aria-label="Toggle presets library"
            aria-expanded={isLibraryOpen}
            title="Presets Library"
          >
            <Layers size={15} />
          </button>

          <button
            type="button"
            onClick={onToggleSettings}
            className={`aura-dock-btn ${isSettingsOpen ? 'is-active' : ''}`}
            aria-label="Toggle animation settings"
            aria-expanded={isSettingsOpen}
            title="Animation Settings"
          >
            <SlidersHorizontal size={15} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
