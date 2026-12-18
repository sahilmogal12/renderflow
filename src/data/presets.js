export const GRADIENT_CATEGORIES = [
  { id: 'mesh', name: 'Mesh', label: 'Mesh Gradient' },
  { id: 'aurora', name: 'Aurora', label: 'Aurora Gradient' },
  { id: 'liquid', name: 'Liquid', label: 'Liquid Gradient' },
  { id: 'radial', name: 'Radial', label: 'Radial Gradient' },
  { id: 'linear', name: 'Linear', label: 'Linear Gradient' },
  { id: 'conic', name: 'Conic', label: 'Conic Gradient' },
  { id: 'glow', name: 'Glow', label: 'Glow Gradient' },
  { id: 'noise', name: 'Noise', label: 'Noise / Grain' },
  { id: 'fluid', name: 'Fluid', label: 'Fluid Gradient' },
];

export const GRADIENT_PRESETS = [
  {
    id: 'deep-ocean',
    name: 'Deep Ocean',
    category: 'fluid',
    darkColors: ['#023e8a', '#0077b6', '#00b4d8', '#03045e'],
    lightColors: ['#48cae4', '#90e0ef', '#0096c7', '#caf0f8'],
    speed: 0.85,
    intensity: 1.0,
    direction: 35,
    tone: 110,
  },
  {
    id: 'arctic-glow',
    name: 'Arctic Glow',
    category: 'aurora',
    darkColors: ['#00f5d4', '#00bbf9', '#3a0ca3', '#4cc9f0'],
    lightColors: ['#64dfdf', '#80ffdb', '#5e60ce', '#a5f3fc'],
    speed: 0.9,
    intensity: 1.05,
    direction: 15,
    tone: 146.83,
  },
  {
    id: 'solar-flare',
    name: 'Solar Flare',
    category: 'glow',
    darkColors: ['#ff4800', '#ff8500', '#ffb703', '#9d0208'],
    lightColors: ['#ff9e00', '#ffbf69', '#ff5400', '#ffd166'],
    speed: 1.1,
    intensity: 1.15,
    direction: 60,
    tone: 130.81,
  },
  {
    id: 'midnight-purple',
    name: 'Midnight Purple',
    category: 'mesh',
    darkColors: ['#5a189a', '#9d4edd', '#240046', '#c77dff'],
    lightColors: ['#c77dff', '#e0aaff', '#9d4edd', '#f3d5ff'],
    speed: 0.75,
    intensity: 1.0,
    direction: 120,
    tone: 98.0,
  },
  {
    id: 'electric-cyan',
    name: 'Electric Cyan',
    category: 'conic',
    darkColors: ['#00f5d4', '#00bbf9', '#0077ff', '#0aff99'],
    lightColors: ['#38bdf8', '#2dd4bf', '#818cf8', '#a5f3fc'],
    speed: 1.25,
    intensity: 1.05,
    direction: 45,
    tone: 164.81,
  },
  {
    id: 'ember',
    name: 'Ember',
    category: 'noise',
    darkColors: ['#e63946', '#ff6b35', '#7f1d1d', '#f77f00'],
    lightColors: ['#fb7185', '#fda4af', '#f97316', '#fed7aa'],
    speed: 0.95,
    intensity: 1.1,
    direction: 200,
    tone: 123.47,
  },
  {
    id: 'emerald-dream',
    name: 'Emerald Dream',
    category: 'liquid',
    darkColors: ['#059669', '#10b981', '#064e3b', '#34d399'],
    lightColors: ['#34d399', '#6ee7b7', '#059669', '#a7f3d0'],
    speed: 0.8,
    intensity: 1.0,
    direction: 145,
    tone: 138.59,
  },
  {
    id: 'violet-haze',
    name: 'Violet Haze',
    category: 'radial',
    darkColors: ['#7209b7', '#f72585', '#4361ee', '#b5179e'],
    lightColors: ['#e879f9', '#f472b6', '#818cf8', '#f5d0fe'],
    speed: 0.85,
    intensity: 1.05,
    direction: 90,
    tone: 155.56,
  },
  {
    id: 'neon-pulse',
    name: 'Neon Pulse',
    category: 'linear',
    darkColors: ['#ff007f', '#00f0ff', '#7000ff', '#ff2a85'],
    lightColors: ['#f43f5e', '#06b6d4', '#8b5cf6', '#fda4af'],
    speed: 1.35,
    intensity: 1.15,
    direction: 315,
    tone: 174.61,
  },
  {
    id: 'cosmic-blue',
    name: 'Cosmic Blue',
    category: 'mesh',
    darkColors: ['#1d4ed8', '#3b82f6', '#6366f1', '#0f172a'],
    lightColors: ['#60a5fa', '#93c5fd', '#818cf8', '#dbeafe'],
    speed: 0.7,
    intensity: 0.95,
    direction: 230,
    tone: 103.83,
  },
];

/**
 * Generates a harmonious random palette for dark and light modes.
 */
export function generateRandomPreset(currentCategory) {
  const baseHue = Math.floor(Math.random() * 360);
  const spread = 28 + Math.floor(Math.random() * 45);
  const hues = [
    baseHue,
    (baseHue + spread) % 360,
    (baseHue + spread * 2) % 360,
    (baseHue + 360 - spread * 0.7) % 360,
  ];

  const hslToHex = (h, s, l) => {
    const sNorm = s / 100;
    const lNorm = l / 100;
    const a = sNorm * Math.min(lNorm, 1 - lNorm);
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color)
        .toString(16)
        .padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const darkColors = [
    hslToHex(hues[0], 88, 52),
    hslToHex(hues[1], 84, 46),
    hslToHex(hues[2], 90, 56),
    hslToHex(hues[3], 78, 34),
  ];

  const lightColors = [
    hslToHex(hues[0], 82, 66),
    hslToHex(hues[1], 78, 72),
    hslToHex(hues[2], 85, 62),
    hslToHex(hues[3], 74, 80),
  ];

  const categories = GRADIENT_CATEGORIES;
  const randomCategory =
    currentCategory || categories[Math.floor(Math.random() * categories.length)].id;

  return {
    id: `aura-${Date.now()}`,
    name: 'Random Flow',
    category: randomCategory,
    darkColors,
    lightColors,
    speed: Number((0.65 + Math.random() * 0.85).toFixed(2)),
    intensity: Number((0.8 + Math.random() * 0.45).toFixed(2)),
    direction: Math.floor(Math.random() * 360),
    tone: 110 + Math.floor(Math.random() * 70),
  };
}
