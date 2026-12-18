'use client';

import { motion } from 'framer-motion';

export default function PresetCard({ preset, isActive, theme, onSelect }) {
  const colors = theme === 'light' ? preset.lightColors : preset.darkColors;
  const bgBase = theme === 'light' ? '#ffffff' : '#000000';

  const previewStyle = {
    '--p-c1': colors[0],
    '--p-c2': colors[1],
    '--p-c3': colors[2],
    '--p-c4': colors[3],
    '--p-bg': bgBase,
  };

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(preset)}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className={`aura-preset-card ${isActive ? 'is-active' : ''}`}
      aria-pressed={isActive}
    >
      <span className="aura-preset-thumb" style={previewStyle} />
      <span className="aura-preset-meta">
        <span className="aura-preset-name">{preset.name}</span>
        <span className="aura-preset-swatches" aria-hidden="true">
          {colors.map((c, idx) => (
            <span
              key={idx}
              className="aura-swatch-dot"
              style={{ backgroundColor: c }}
            />
          ))}
        </span>
      </span>
    </motion.button>
  );
}
