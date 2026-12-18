import { SHARED_GLSL_HEADER } from './shaderUtils';

export const NoiseGradient = {
  id: 'noise',
  name: 'Noise / Grain',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.28;
      float angle = u_direction * PI / 180.0;
      vec2 dir = vec2(cos(angle), sin(angle));

      // Organic cloud fields
      float n1 = fbm(uv * 1.6 + dir * t * 0.45);
      float n2 = fbm(uv * 2.1 - dir * t * 0.35 + vec2(5.2, 1.3));
      float n3 = snoise(uv * 1.2 + vec2(t * 0.2, -t * 0.25));

      float m1 = smoothstep(-0.45, 0.55, n1);
      float m2 = smoothstep(-0.4, 0.6, n2);
      float m3 = smoothstep(-0.5, 0.5, n3);

      vec3 col = mix(u_color4, u_color1, m1);
      col = mix(col, u_color2, m2 * 0.8);
      col = mix(col, u_color3, m3 * 0.55);

      // Tactile analog film grain
      float grain = hash21(gl_FragCoord.xy * 0.75 + fract(u_time * 12.0) * 100.0);
      float fineGrain = (grain - 0.5) * 0.16;

      float presence = clamp((m1 * 0.5 + m2 * 0.4 + 0.35) + fineGrain, 0.0, 1.25);
      presence *= smoothstep(1.4, 0.15, length(uv * 0.85));

      vec3 outColor = composeThemeColor(col + fineGrain * 0.35, presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
