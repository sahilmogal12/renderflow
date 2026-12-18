'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import PresetCard from './PresetCard';

export default function GradientLibrary({
  isOpen,
  presets,
  activePresetId,
  theme,
  onSelectPreset,
  onClose,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          className="aura-library-drawer"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Colour Palettes"
        >
          <div className="aura-panel-header">
            <span className="aura-panel-title">Colour Palettes</span>
            <button
              type="button"
              onClick={onClose}
              className="aura-mini-close"
              aria-label="Close colour palettes"
            >
              <X size={14} />
            </button>
          </div>
          <div className="aura-library-grid">
            {presets.map((preset) => (
              <PresetCard
                key={preset.id}
                preset={preset}
                isActive={preset.id === activePresetId}
                theme={theme}
                onSelect={onSelectPreset}
              />
            ))}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
