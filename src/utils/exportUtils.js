/**
 * Export utilities for AURA: CSS code generation, PNG capture, and WebM video recording.
 */

export function generateCssCode({ presetName, category, colors, theme, speed, direction }) {
  const bg = theme === 'light' ? '#ffffff' : '#000000';
  const duration = Math.max(4, Math.round(16 / Math.max(speed, 0.2)));
  const [c1, c2, c3, c4] = colors;

  let backgroundCss = '';
  if (category === 'linear') {
    backgroundCss = `linear-gradient(${direction}deg, ${c1}, ${c2}, ${c3}, ${c4})`;
  } else if (category === 'conic') {
    backgroundCss = `conic-gradient(from ${direction}deg at 50% 50%, ${c1}, ${c2}, ${c3}, ${c4}, ${c1})`;
  } else if (category === 'radial' || category === 'glow') {
    backgroundCss = `radial-gradient(circle at 35% 35%, ${c1}cc 0%, transparent 55%),
    radial-gradient(circle at 70% 65%, ${c2}cc 0%, transparent 58%),
    radial-gradient(circle at 50% 50%, ${c3}99 0%, ${bg} 85%)`;
  } else {
    backgroundCss = `radial-gradient(at 20% 25%, ${c1}cc 0px, transparent 55%),
    radial-gradient(at 80% 20%, ${c2}cc 0px, transparent 55%),
    radial-gradient(at 70% 80%, ${c3}cc 0px, transparent 55%),
    radial-gradient(at 25% 75%, ${c4}cc 0px, transparent 55%)`;
  }

  return `/* Renderflow — ${presetName} (${category}) */
:root {
  --aura-bg: ${bg};
  --aura-c1: ${c1};
  --aura-c2: ${c2};
  --aura-c3: ${c3};
  --aura-c4: ${c4};
  --aura-speed: ${duration}s;
  --aura-angle: ${direction}deg;
}

.aura-gradient {
  background-color: var(--aura-bg);
  background-image: ${backgroundCss};
  background-size: 160% 160%;
  animation: auraDrift var(--aura-speed) ease-in-out infinite alternate;
}

@keyframes auraDrift {
  0% {
    background-position: 0% 50%;
    filter: hue-rotate(0deg);
  }
  100% {
    background-position: 100% 50%;
    filter: hue-rotate(12deg);
  }
}`;
}

export function triggerFileDownload(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadPngFromRenderer(renderer, presetSlug) {
  if (!renderer) return false;
  const dataUrl = renderer.capturePNG();
  if (!dataUrl) return false;
  triggerFileDownload(dataUrl, `renderflow-${presetSlug || 'gradient'}.png`);
  return true;
}

export function recordAnimatedWebm(canvas, presetSlug, durationMs = 5000, onProgress) {
  return new Promise((resolve, reject) => {
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      reject(new Error('Animated WebM recording is not supported in this browser.'));
      return;
    }

    const stream = canvas.captureStream(60);
    const mimeTypes = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type)) || '';

    let recorder;
    try {
      recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 6000000 } : {});
    } catch (err) {
      reject(err);
      return;
    }

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      triggerFileDownload(url, `renderflow-${presetSlug || 'gradient'}.webm`);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      resolve();
    };

    recorder.onerror = (e) => {
      reject(e.error || new Error('Recording failed'));
    };

    const startTime = performance.now();
    const progressTimer = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      if (onProgress) onProgress(pct);
      if (elapsed >= durationMs) {
        clearInterval(progressTimer);
      }
    }, 100);

    recorder.start(250);
    setTimeout(() => {
      clearInterval(progressTimer);
      if (onProgress) onProgress(100);
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    }, durationMs);
  });
}
