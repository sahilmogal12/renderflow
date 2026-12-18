import { SHARED_GLSL_HEADER } from './shaderUtils';

export const RadialGradient = {
  id: 'radial',
  name: 'Radial Gradient',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.42;
      float angle = u_direction * PI / 180.0;
      vec2 dir = vec2(cos(angle), sin(angle));

      // Breathing concentric & gently orbiting radial fields
      float pulse1 = 0.52 + 0.14 * sin(t * 1.1);
      float pulse2 = 0.42 + 0.12 * cos(t * 0.85 + 1.4);
      float pulse3 = 0.62 + 0.16 * sin(t * 0.65 + 2.7);

      vec2 c1 = dir * sin(t * 0.5) * 0.18;
      vec2 c2 = rot2d(angle + 1.2) * vec2(cos(t * 0.6) * 0.28, sin(t * 0.7) * 0.22);
      vec2 c3 = rot2d(angle - 1.1) * vec2(sin(t * 0.55) * 0.32, cos(t * 0.45) * 0.26);

      float d1 = length(uv - c1);
      float d2 = length(uv - c2);
      float d3 = length(uv - c3);

      float g1 = exp(-(d1 * d1) / (pulse1 * pulse1));
      float g2 = exp(-(d2 * d2) / (pulse2 * pulse2));
      float g3 = exp(-(d3 * d3) / (pulse3 * pulse3));

      // Subtle concentric ripple modulation
      float ripple = 0.9 + 0.1 * sin(d1 * 10.0 - t * 2.2);

      vec3 col = u_color1 * g1 + u_color2 * g2 + u_color3 * g3;
      float sumW = g1 + g2 + g3 + 0.001;
      col = mix(col / sumW, u_color4, smoothstep(0.35, 0.95, d1) * 0.35);

      float presence = clamp((g1 * 0.75 + g2 * 0.65 + g3 * 0.55) * ripple, 0.0, 1.25);

      vec3 outColor = composeThemeColor(col, presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
