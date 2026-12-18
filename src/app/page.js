'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Globe } from 'lucide-react';
import GradientPlayer from '@/components/GradientPlayer';
import GradientControls from '@/components/GradientControls';
import GradientLibrary from '@/components/GradientLibrary';
import ThemeToggle from '@/components/ThemeToggle';
import FullscreenButton from '@/components/FullscreenButton';
import ExportMenu from '@/components/ExportMenu';
import RenderflowLogo from '@/components/RenderflowLogo';
import {
  GRADIENT_PRESETS,
  GRADIENT_CATEGORIES,
  generateRandomPreset,
} from '@/data/presets';
import { ambientAudio } from '@/utils/ambientAudio';
import {
  generateCssCode,
  downloadPngFromRenderer,
  recordAnimatedWebm,
} from '@/utils/exportUtils';

export default function HomePage() {
  const [presets, setPresets] = useState(GRADIENT_PRESETS);
  const [activePreset, setActivePreset] = useState(GRADIENT_PRESETS[0]);
  const [category, setCategory] = useState('mesh');
  const [theme, setTheme] = useState('dark');
  const [speed, setSpeed] = useState(GRADIENT_PRESETS[0].speed);
  const [intensity, setIntensity] = useState(GRADIENT_PRESETS[0].intensity);
  const [direction, setDirection] = useState(GRADIENT_PRESETS[0].direction);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [statusNote, setStatusNote] = useState('');

  const rendererRef = useRef(null);
  const canvasRef = useRef(null);
  const bottomZoneRef = useRef(null);

  const activeColors =
    theme === 'light' ? activePreset.lightColors : activePreset.darkColors;

  const handleRendererReady = useCallback((renderer, canvas) => {
    rendererRef.current = renderer;
    canvasRef.current = canvas;
  }, []);

  const showStatus = useCallback((msg) => {
    setStatusNote(msg);
    setTimeout(() => {
      setStatusNote((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }, []);

  const applyPreset = useCallback(
    (preset) => {
      setActivePreset(preset);
      ambientAudio.updateTone(preset.tone || 110, intensity);
    },
    [intensity]
  );

  const handlePrevPreset = useCallback(() => {
    const idx = presets.findIndex((p) => p.id === activePreset.id);
    const prevIdx = idx <= 0 ? presets.length - 1 : idx - 1;
    applyPreset(presets[prevIdx]);
  }, [presets, activePreset.id, applyPreset]);

  const handleNextPreset = useCallback(() => {
    const idx = presets.findIndex((p) => p.id === activePreset.id);
    const nextIdx = idx < 0 || idx >= presets.length - 1 ? 0 : idx + 1;
    applyPreset(presets[nextIdx]);
  }, [presets, activePreset.id, applyPreset]);

  const handleRandomize = useCallback(() => {
    const randomPreset = generateRandomPreset();
    setPresets((prev) => {
      const filtered = prev.filter((p) => !p.id.startsWith('aura-'));
      return [...filtered, randomPreset];
    });
    applyPreset(randomPreset);
  }, [applyPreset]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleToggleSound = useCallback(() => {
    setIsSoundOn((prev) => {
      if (!prev) {
        const started = ambientAudio.start(activePreset.tone || 110);
        if (!started) {
          showStatus('Web Audio unavailable');
          return false;
        }
        return true;
      } else {
        ambientAudio.stop();
        return false;
      }
    });
  }, [activePreset.tone, showStatus]);

  useEffect(() => {
    if (isSoundOn) {
      ambientAudio.updateTone(activePreset.tone || 110, intensity);
    }
  }, [isSoundOn, activePreset.tone, intensity]);

  useEffect(() => {
    return () => {
      ambientAudio.destroy();
    };
  }, []);

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    setIsLibraryOpen(false);
    setIsSettingsOpen(false);
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fallback to UI-hidden immersive mode if browser blocks Fullscreen API
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    setIsFullscreen(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  // Close library/settings panels when clicking or tapping outside them
  useEffect(() => {
    if (!isLibraryOpen && !isSettingsOpen) return;
    const handlePointerDown = (e) => {
      if (bottomZoneRef.current && !bottomZoneRef.current.contains(e.target)) {
        setIsLibraryOpen(false);
        setIsSettingsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isLibraryOpen, isSettingsOpen]);

  // Sync browser fullscreen changes & keyboard shortcuts
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };

    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        if (isFullscreen) {
          exitFullscreen();
        } else {
          setIsLibraryOpen(false);
          setIsSettingsOpen(false);
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'f' || e.key === 'F') {
        handleToggleFullscreen();
      } else if (e.key === 'r' || e.key === 'R') {
        handleRandomize();
      } else if (e.key === 'ArrowLeft') {
        handlePrevPreset();
      } else if (e.key === 'ArrowRight') {
        handleNextPreset();
      }
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    isFullscreen,
    exitFullscreen,
    handleToggleFullscreen,
    handleRandomize,
    handlePrevPreset,
    handleNextPreset,
  ]);

  const handleCopyCss = useCallback(async () => {
    const css = generateCssCode({
      presetName: activePreset.name,
      category,
      colors: activeColors,
      theme,
      speed,
      direction,
    });
    try {
      await navigator.clipboard.writeText(css);
      showStatus('CSS copied to clipboard');
      return true;
    } catch {
      showStatus('Clipboard permission denied');
      return false;
    }
  }, [activePreset.name, category, activeColors, theme, speed, direction, showStatus]);

  const handleDownloadPng = useCallback(() => {
    const ok = downloadPngFromRenderer(rendererRef.current, activePreset.id);
    if (ok) {
      showStatus(`Saved ${activePreset.name}.png`);
    }
  }, [activePreset.id, activePreset.name, showStatus]);

  const handleRecordVideo = useCallback(async () => {
    if (isRecording) return;
    setIsRecording(true);
    setRecordProgress(0);
    showStatus('Recording 5s WebM loop…');
    try {
      await recordAnimatedWebm(canvasRef.current, activePreset.id, 5000, (pct) => {
        setRecordProgress(pct);
      });
      showStatus(`Saved ${activePreset.name}.webm`);
    } catch (err) {
      showStatus(err?.message || 'WebM export unsupported');
    } finally {
      setIsRecording(false);
      setRecordProgress(0);
    }
  }, [isRecording, activePreset.id, activePreset.name, showStatus]);

  const activeCategoryLabel =
    GRADIENT_CATEGORIES.find((c) => c.id === category)?.label || 'Gradient';

  return (
    <main className={`aura-root ${theme === 'light' ? 'theme-light' : 'theme-dark'}`}>
      {/* Full-viewport animated gradient canvas */}
      <GradientPlayer
        category={category}
        colors={activeColors}
        theme={theme}
        speed={speed}
        intensity={intensity}
        direction={direction}
        isPlaying={isPlaying}
        onRendererReady={handleRendererReady}
      />

      {/* Ambient Interface Overlay (hidden in fullscreen) */}
      <AnimatePresence>
        {!isFullscreen && (
          <motion.div
            className="aura-ui-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {/* Top Bar */}
            <header className="aura-topbar">
              <div className="aura-brand">
                <span className="aura-wordmark">
                  <RenderflowLogo />
                </span>
                <span className="aura-brand-sep" aria-hidden="true">
                  /
                </span>
                <span className="aura-active-info">
                  <span className="aura-active-name">{activePreset.name}</span>
                  <span className="aura-active-cat">{activeCategoryLabel}</span>
                </span>
              </div>

              <div className="aura-top-actions">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className={`aura-icon-btn ${isSoundOn ? 'is-active' : ''}`}
                  aria-label={isSoundOn ? 'Mute ambient sound' : 'Play ambient sound'}
                  title={isSoundOn ? 'Mute ambient sound' : 'Ambient sound'}
                >
                  {isSoundOn ? (
                    <Volume2 size={16} strokeWidth={1.75} />
                  ) : (
                    <VolumeX size={16} strokeWidth={1.75} />
                  )}
                </button>

                <ThemeToggle theme={theme} onToggle={handleToggleTheme} />

                <ExportMenu
                  onCopyCss={handleCopyCss}
                  onDownloadPng={handleDownloadPng}
                  onRecordVideo={handleRecordVideo}
                  isRecording={isRecording}
                  recordProgress={recordProgress}
                />

                <FullscreenButton
                  isFullscreen={isFullscreen}
                  onToggle={handleToggleFullscreen}
                />
              </div>
            </header>

            {/* Transient Status Pill */}
            <AnimatePresence>
              {statusNote && (
                <motion.div
                  className="aura-status-toast"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  {statusNote}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Controls & Library Drawer */}
            <div ref={bottomZoneRef} className="aura-bottom-zone">
              <GradientLibrary
                isOpen={isLibraryOpen}
                presets={presets}
                activePresetId={activePreset.id}
                theme={theme}
                onSelectPreset={applyPreset}
                onClose={() => setIsLibraryOpen(false)}
              />

              <GradientControls
                isPlaying={isPlaying}
                onTogglePlay={() => setIsPlaying((p) => !p)}
                onPrevPreset={handlePrevPreset}
                onNextPreset={handleNextPreset}
                onRandomize={handleRandomize}
                category={category}
                onSelectCategory={(cat) => setCategory(cat)}
                speed={speed}
                onChangeSpeed={setSpeed}
                intensity={intensity}
                onChangeIntensity={setIntensity}
                direction={direction}
                onChangeDirection={setDirection}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                isLibraryOpen={isLibraryOpen}
                onToggleLibrary={() => {
                  setIsLibraryOpen((v) => !v);
                  setIsSettingsOpen(false);
                }}
                isSettingsOpen={isSettingsOpen}
                onToggleSettings={() => {
                  setIsSettingsOpen((v) => !v);
                  setIsLibraryOpen(false);
                }}
              />
            </div>

            {/* Subtle Desktop Developer Credit (auto-hidden in fullscreen & small screens) */}
            <aside className="aura-dev-badge" aria-label="Developer">
              <a
                href="https://sahilmogal.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="aura-dev-badge-link"
                title="Sahil Mogal — Portfolio"
              >
                <Globe size={13} />
                <span>Sahil Mogal</span>
              </a>
              <span className="aura-brand-sep" aria-hidden="true">
                ·
              </span>
              <a
                href="https://github.com/sahilmogal12/"
                target="_blank"
                rel="noopener noreferrer"
                className="aura-dev-badge-icon"
                aria-label="Sahil Mogal GitHub"
                title="GitHub"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>
            </aside>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
