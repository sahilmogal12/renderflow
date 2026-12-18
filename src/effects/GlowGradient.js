import { SHARED_GLSL_HEADER } from './shaderUtils';

export const GlowGradient = {
  id: 'glow',
  name: 'Glow Gradient',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.56;
      float angle = u_direction * PI / 180.0;
      float liveAngle = angle + sin(t * 0.28) * 0.45;
      vec2 dir = vec2(cos(liveAngle), sin(liveAngle));

      vec2 sweepCenter = vec2(cos(t * 0.48 + angle) * 0.38, sin(t * 0.38 + angle) * 0.24);
      vec2 p1 = sweepCenter + rot2d(liveAngle) * vec2(sin(t * 0.65) * 0.22, cos(t * 0.52) * 0.16);
      vec2 p2 = sweepCenter + rot2d(liveAngle) * vec2(cos(t * 0.58) * 0.26, sin(t * 0.68) * 0.2);

      float d1 = length(uv - p1);
      float d2 = length(uv - p2);

      float bloom1 = exp(-d1 * d1 * 1.5);
      float bloom2 = exp(-d2 * d2 * 1.7);
      float halo = exp(-length(uv - sweepCenter * 0.6) * 1.25);

      vec3 col = u_color1 * bloom1 + u_color2 * bloom2 + mix(u_color3, u_color4, 0.5 + 0.5 * sin(t * 0.6)) * halo * 0.85;
      float energy = bloom1 * 0.75 + bloom2 * 0.62 + halo * 0.35;

      vec3 normCol = col / max(bloom1 + bloom2 + halo * 0.85, 0.001);
      float diag = dot(uv - sweepCenter * 0.5, -dir);
      float sweep = smoothstep(-0.48, 0.52, diag + 0.1);
      float presence = clamp(pow(energy * sweep, 1.08), 0.0, 1.35);

      vec3 outColor = composeThemeColor(normCol, presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
