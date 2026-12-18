import { SHARED_GLSL_HEADER } from './shaderUtils';

export const ConicGradient = {
  id: 'conic',
  name: 'Conic Gradient',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.45;
      float baseAngle = u_direction * PI / 180.0;

      // Gently drifting center
      vec2 center = vec2(sin(t * 0.4) * 0.06, cos(t * 0.35) * 0.05);
      vec2 p = uv - center;
      float r = length(p);

      // Angular coordinate with subtle organic spiral twist
      float theta = atan(p.y, p.x) + baseAngle + t * 0.65 + r * 1.35 * sin(t * 0.3);

      float w1 = pow(0.5 + 0.5 * cos(theta), 1.6);
      float w2 = pow(0.5 + 0.5 * cos(theta - PI * 0.5), 1.6);
      float w3 = pow(0.5 + 0.5 * cos(theta - PI), 1.6);
      float w4 = pow(0.5 + 0.5 * cos(theta - PI * 1.5), 1.6);

      vec3 col = (u_color1 * w1 + u_color2 * w2 + u_color3 * w3 + u_color4 * w4) /
                 max(w1 + w2 + w3 + w4, 0.001);

      // Soft radial core & outer falloff so no hard singularity at center
      float coreSoft = smoothstep(0.0, 0.14, r);
      float outerFade = smoothstep(1.25, 0.12, r);
      float presence = mix(0.65, 1.05, coreSoft) * outerFade;

      vec3 outColor = composeThemeColor(col, presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
