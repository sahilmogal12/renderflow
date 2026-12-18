import { MeshGradient } from './MeshGradient';
import { AuroraGradient } from './AuroraGradient';
import { LiquidGradient } from './LiquidGradient';
import { FluidGradient } from './FluidGradient';
import { RadialGradient } from './RadialGradient';
import { LinearGradient } from './LinearGradient';
import { ConicGradient } from './ConicGradient';
import { GlowGradient } from './GlowGradient';
import { NoiseGradient } from './NoiseGradient';
import { VERTEX_SHADER, hexToRgbNormalized, lerp, lerpColor } from './shaderUtils';

export const EFFECT_SHADERS = {
  mesh: MeshGradient,
  aurora: AuroraGradient,
  liquid: LiquidGradient,
  fluid: FluidGradient,
  radial: RadialGradient,
  linear: LinearGradient,
  conic: ConicGradient,
  glow: GlowGradient,
  noise: NoiseGradient,
};

export {
  MeshGradient,
  AuroraGradient,
  LiquidGradient,
  FluidGradient,
  RadialGradient,
  LinearGradient,
  ConicGradient,
  GlowGradient,
  NoiseGradient,
};

/**
 * Unified WebGL gradient renderer with smooth state interpolation and Canvas2D fallback.
 */
export class AuraRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.ctx2d = null;
    this.programs = new Map();
    this.activeCategory = 'mesh';
    this.buffer = null;

    // Animated time accumulator
    this.time = 0;
    this.lastFrameTime = 0;

    // Current interpolated state
    this.current = {
      colors: [
        [0.01, 0.24, 0.54],
        [0.0, 0.47, 0.71],
        [0.0, 0.71, 0.85],
        [0.01, 0.02, 0.37],
      ],
      theme: 0, // 0 = dark, 1 = light
      speed: 0.85,
      intensity: 1.0,
      direction: 35,
    };

    // Target state
    this.target = {
      colors: this.current.colors.map((c) => [...c]),
      theme: 0,
      speed: 0.85,
      intensity: 1.0,
      direction: 35,
    };

    this.isPlaying = true;
    this.reducedMotion = false;
    this._initContext();
  }

  _initContext() {
    if (!this.canvas) return;
    const gl =
      this.canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      }) ||
      this.canvas.getContext('experimental-webgl', {
        alpha: false,
        preserveDrawingBuffer: true,
      });

    if (gl) {
      this.gl = gl;
      const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
      this.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    } else {
      this.ctx2d = this.canvas.getContext('2d');
    }
  }

  _compileShader(type, source) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  _getProgram(category) {
    if (this.programs.has(category)) {
      return this.programs.get(category);
    }
    const gl = this.gl;
    const effect = EFFECT_SHADERS[category] || EFFECT_SHADERS.mesh;
    const vs = this._compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = this._compileShader(gl.FRAGMENT_SHADER, effect.fragmentShader);
    if (!vs || !fs) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return null;
    }

    gl.deleteShader(vs);
    gl.deleteShader(fs);

    const entry = {
      program,
      aPosition: gl.getAttribLocation(program, 'a_position'),
      uniforms: {
        resolution: gl.getUniformLocation(program, 'u_resolution'),
        time: gl.getUniformLocation(program, 'u_time'),
        intensity: gl.getUniformLocation(program, 'u_intensity'),
        direction: gl.getUniformLocation(program, 'u_direction'),
        theme: gl.getUniformLocation(program, 'u_theme'),
        color1: gl.getUniformLocation(program, 'u_color1'),
        color2: gl.getUniformLocation(program, 'u_color2'),
        color3: gl.getUniformLocation(program, 'u_color3'),
        color4: gl.getUniformLocation(program, 'u_color4'),
      },
    };

    this.programs.set(category, entry);
    return entry;
  }

  setTarget({ category, colors, theme, speed, intensity, direction, isPlaying, reducedMotion }) {
    if (category && EFFECT_SHADERS[category]) {
      this.activeCategory = category;
    }
    if (Array.isArray(colors) && colors.length >= 4) {
      this.target.colors = colors.slice(0, 4).map(hexToRgbNormalized);
    }
    if (typeof theme === 'number') {
      this.target.theme = theme;
    }
    if (typeof speed === 'number') {
      this.target.speed = speed;
    }
    if (typeof intensity === 'number') {
      this.target.intensity = intensity;
    }
    if (typeof direction === 'number') {
      this.target.direction = direction;
    }
    if (typeof isPlaying === 'boolean') {
      this.isPlaying = isPlaying;
    }
    if (typeof reducedMotion === 'boolean') {
      this.reducedMotion = reducedMotion;
    }
  }

  resize(width, height, dpr = 1) {
    if (!this.canvas) return;
    const clampedDpr = Math.min(dpr, 2);
    const w = Math.max(1, Math.floor(width * clampedDpr));
    const h = Math.max(1, Math.floor(height * clampedDpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      if (this.gl) {
        this.gl.viewport(0, 0, w, h);
      }
    }
  }

  render(nowMs) {
    if (!this.lastFrameTime) this.lastFrameTime = nowMs;
    const dt = Math.min((nowMs - this.lastFrameTime) / 1000, 0.1);
    this.lastFrameTime = nowMs;

    // Smoothly interpolate parameters regardless of play/pause
    const colorSmooth = 1.0 - Math.exp(-dt * 2.8);
    const paramSmooth = 1.0 - Math.exp(-dt * 3.2);
    for (let i = 0; i < 4; i++) {
      this.current.colors[i] = lerpColor(
        this.current.colors[i],
        this.target.colors[i],
        colorSmooth
      );
    }
    this.current.theme = lerp(this.current.theme, this.target.theme, paramSmooth);
    this.current.speed = lerp(this.current.speed, this.target.speed, paramSmooth);
    this.current.intensity = lerp(this.current.intensity, this.target.intensity, paramSmooth);

    // Shortest-path angular interpolation so direction never whips 300+ degrees
    let angleDiff = ((this.target.direction - this.current.direction + 540) % 360) - 180;
    this.current.direction = (this.current.direction + angleDiff * paramSmooth + 360) % 360;

    const motionScale = this.reducedMotion ? 0.4 : 1.0;
    if (this.isPlaying) {
      this.time += dt * this.current.speed * motionScale;
    }

    if (this.gl) {
      this._renderWebGL();
    } else if (this.ctx2d) {
      this._renderFallback2D();
    }
  }

  _renderWebGL() {
    const gl = this.gl;
    const entry = this._getProgram(this.activeCategory);
    if (!entry) return;

    gl.useProgram(entry.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.enableVertexAttribArray(entry.aPosition);
    gl.vertexAttribPointer(entry.aPosition, 2, gl.FLOAT, false, 0, 0);

    const { uniforms } = entry;
    gl.uniform2f(uniforms.resolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(uniforms.time, this.time);
    gl.uniform1f(uniforms.intensity, this.current.intensity);
    gl.uniform1f(uniforms.direction, this.current.direction);
    gl.uniform1f(uniforms.theme, this.current.theme);
    gl.uniform3fv(uniforms.color1, this.current.colors[0]);
    gl.uniform3fv(uniforms.color2, this.current.colors[1]);
    gl.uniform3fv(uniforms.color3, this.current.colors[2]);
    gl.uniform3fv(uniforms.color4, this.current.colors[3]);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  _renderFallback2D() {
    const ctx = this.ctx2d;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const isLight = this.current.theme > 0.5;
    ctx.fillStyle = isLight ? '#ffffff' : '#000000';
    ctx.fillRect(0, 0, w, h);

    const toCss = (rgb, alpha) =>
      `rgba(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(
        rgb[2] * 255
      )}, ${alpha})`;

    ctx.globalCompositeOperation = isLight ? 'multiply' : 'screen';
    this.current.colors.forEach((rgb, idx) => {
      const angle = this.time * (0.3 + idx * 0.1) + idx * 1.57;
      const cx = w * (0.5 + Math.cos(angle) * 0.25);
      const cy = h * (0.5 + Math.sin(angle * 0.8) * 0.22);
      const r = Math.max(w, h) * 0.55;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, toCss(rgb, 0.75 * this.current.intensity));
      grad.addColorStop(1, toCss(rgb, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });
    ctx.globalCompositeOperation = 'source-over';
  }

  capturePNG() {
    if (!this.canvas) return null;
    if (this.gl) {
      this._renderWebGL();
    } else if (this.ctx2d) {
      this._renderFallback2D();
    }
    return this.canvas.toDataURL('image/png');
  }

  destroy() {
    if (this.gl) {
      this.programs.forEach((entry) => {
        this.gl.deleteProgram(entry.program);
      });
      this.programs.clear();
      if (this.buffer) {
        this.gl.deleteBuffer(this.buffer);
      }
    }
  }
}
