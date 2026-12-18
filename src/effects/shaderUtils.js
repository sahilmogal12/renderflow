/**
 * Shared GLSL shader utilities and color helpers for AURA gradient effects.
 */

export const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

export const SHARED_GLSL_HEADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_intensity;
  uniform float u_direction;
  uniform float u_theme; // 0.0 = dark (#000000), 1.0 = light (#FFFFFF)
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;
  uniform vec3 u_color4;

  #define PI 3.14159265359

  mat2 rot2d(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat2(c, -s, s, c);
  }

  // Fast 2D hash for dithering and grain
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // Smooth 2D value noise
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // 2D Simplex-like gradient noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
    );
    vec3 m = max(
      0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
      0.0
    );
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      value += amp * snoise(p);
      p = rot * p * 2.02;
      amp *= 0.5;
    }
    return value;
  }

  // Aspect-corrected centered UV
  vec2 getCenteredUV() {
    vec2 uv = v_uv - 0.5;
    uv.x *= u_resolution.x / max(u_resolution.y, 1.0);
    return uv;
  }

  // Compose final color onto pure black (u_theme=0) or pure white (u_theme=1)
  vec3 composeThemeColor(vec3 lightColor, float presence, vec2 fragCoord) {
    float p = clamp(presence * u_intensity, 0.0, 1.35);

    // Dark mode: luminous glow emerging from #000000
    vec3 darkOut = lightColor * p;
    // Soft filmic shoulder to prevent harsh clipping
    darkOut = darkOut / (1.0 + 0.35 * darkOut);

    // Light mode: luminous pigment emerging from #FFFFFF
    float lightAlpha = clamp(p * 0.78, 0.0, 0.94);
    vec3 liftedColor = mix(lightColor, vec3(1.0), 0.12);
    vec3 lightOut = mix(vec3(1.0), liftedColor, lightAlpha);

    vec3 finalColor = mix(darkOut, lightOut, u_theme);

    // Subtle 8-bit dithering to eliminate gradient banding
    float dither = (hash21(fragCoord + fract(u_time)) - 0.5) * (1.5 / 255.0);
    return clamp(finalColor + dither, 0.0, 1.0);
  }
`;

export function hexToRgbNormalized(hex) {
  const clean = (hex || '#000000').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function lerpColor(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}
