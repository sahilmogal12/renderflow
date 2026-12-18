'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Copy, Check, Image as ImageIcon, Film } from 'lucide-react';

export default function ExportMenu({
  onCopyCss,
  onDownloadPng,
  onRecordVideo,
  isRecording,
  recordProgress,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleCopy = async () => {
    const ok = await onCopyCss();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div ref={wrapRef} className="aura-export-wrap">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={`aura-icon-btn ${isOpen ? 'is-active' : ''}`}
        aria-label="Export gradient"
        aria-expanded={isOpen}
        title="Export"
      >
        <Download size={16} strokeWidth={1.75} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="aura-export-menu"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.18 }}
          >
            <button type="button" onClick={handleCopy} className="aura-export-item">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'CSS Copied' : 'Copy CSS'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onDownloadPng();
                setIsOpen(false);
              }}
              className="aura-export-item"
            >
              <ImageIcon size={14} />
              <span>Download PNG</span>
            </button>

            <button
              type="button"
              disabled={isRecording}
              onClick={() => {
                onRecordVideo();
              }}
              className="aura-export-item"
            >
              <Film size={14} />
              <span>
                {isRecording ? `Recording ${recordProgress}%` : 'Export Animated WebM'}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
