import { SHARED_GLSL_HEADER } from './shaderUtils';

export const AuroraGradient = {
  id: 'aurora',
  name: 'Aurora Gradient',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.32;
      float angle = (u_direction - 90.0) * PI / 180.0;
      vec2 p = rot2d(angle * 0.35) * uv;

      // Flowing aurora curtains
      float wave1 = sin(p.x * 2.4 + t * 1.1 + fbm(vec2(p.x * 1.5, t * 0.4)) * 2.2);
      float wave2 = sin(p.x * 3.6 - t * 0.85 + fbm(vec2(p.x * 2.1 + 4.0, t * 0.3)) * 2.5);
      float wave3 = cos(p.x * 1.8 + t * 0.65 + snoise(vec2(p.x * 1.2, t * 0.25)) * 1.8);

      float ribbon1 = exp(-abs(p.y - wave1 * 0.16 + 0.06) * 4.5);
      float ribbon2 = exp(-abs(p.y - wave2 * 0.18 - 0.08) * 5.2);
      float ribbon3 = exp(-abs(p.y - wave3 * 0.22) * 3.2);

      // Vertical shimmer streaks inside curtains
      float shimmer = 0.65 + 0.35 * snoise(vec2(p.x * 9.0 + t * 0.6, p.y * 1.2 - t * 0.4));

      vec3 col = vec3(0.0);
      col += u_color1 * ribbon1 * 1.05;
      col += u_color2 * ribbon2 * 0.95;
      col += u_color3 * ribbon3 * 0.85;
      col += u_color4 * (ribbon1 * ribbon2) * 0.7;

      float presence = (ribbon1 + ribbon2 * 0.9 + ribbon3 * 0.75) * 0.58 * shimmer;
      // Soft vertical fade into horizon void/light
      presence *= smoothstep(0.85, 0.05, abs(p.y));

      vec3 outColor = composeThemeColor(col / max(ribbon1 + ribbon2 + ribbon3, 0.35), presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
