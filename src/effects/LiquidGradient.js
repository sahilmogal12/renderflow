import { SHARED_GLSL_HEADER } from './shaderUtils';

export const LiquidGradient = {
  id: 'liquid',
  name: 'Liquid Gradient',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.46;
      float angle = u_direction * PI / 180.0;
      vec2 dir = vec2(cos(angle), sin(angle));
      float liveAngle = angle + sin(t * 0.25) * 0.42;
      vec2 liveDir = vec2(cos(liveAngle), sin(liveAngle));

      vec2 sweepCenter = vec2(cos(t * 0.36 + angle) * 0.32, sin(t * 0.3 + angle) * 0.2);

      // Broad, silky domain-warped liquid light veils
      vec2 q = vec2(
        fbm(uv * 0.72 - dir * t * 0.35 + vec2(1.7, 9.2)),
        fbm(uv * 0.72 + dir * t * 0.28 + vec2(8.3, 2.8))
      );

      vec2 r = vec2(
        fbm(uv * 0.85 + 1.45 * q + vec2(t * 0.25, -t * 0.2)),
        fbm(uv * 0.85 + 1.45 * q + vec2(-t * 0.22, t * 0.28))
      );

      float f = fbm(uv * 0.7 + 1.2 * r);
      float fNorm = clamp(f * 0.5 + 0.5, 0.0, 1.0);

      vec3 c12 = mix(u_color1, u_color2, smoothstep(0.15, 0.65, fNorm));
      vec3 c34 = mix(u_color3, u_color4, smoothstep(0.3, 0.85, length(q)));
      vec3 liquidCol = mix(c12, c34, smoothstep(0.2, 0.85, length(r)));

      float diag = dot((uv - sweepCenter * 0.5) + q * 0.12, -liveDir);
      float sweep = smoothstep(-0.46, 0.55, diag + 0.12);
      float presence = smoothstep(0.08, 0.88, fNorm + length(r) * 0.32) * sweep * 1.18;

      vec3 outColor = composeThemeColor(liquidCol, presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
