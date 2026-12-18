import { SHARED_GLSL_HEADER } from './shaderUtils';

export const MeshGradient = {
  id: 'mesh',
  name: 'Mesh Gradient',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.55;
      float angle = u_direction * PI / 180.0;
      vec2 dir = vec2(cos(angle), sin(angle));
      float liveAngle = angle + sin(t * 0.28) * 0.4;
      vec2 liveDir = vec2(cos(liveAngle), sin(liveAngle));

      // Constant-velocity warp (dir does not depend on t, so speed never surges)
      vec2 warp = vec2(
        snoise(uv * 0.55 - dir * t * 0.35 + vec2(0.0, t * 0.2)),
        snoise(uv * 0.55 + dir * t * 0.28 + vec2(t * 0.22, 2.7))
      ) * 0.18;

      vec2 p = uv + warp;

      // Sweeping luminous focal center that glides & changes direction at constant speed
      vec2 sweepCenter = vec2(
        cos(t * 0.42 + angle) * 0.38,
        sin(t * 0.34 + angle * 0.7) * 0.25
      );

      vec2 n1 = sweepCenter * 0.6 + rot2d(liveAngle) * vec2(-0.42 + sin(t * 0.65) * 0.18, -0.26 + cos(t * 0.52) * 0.16);
      vec2 n2 = sweepCenter * 0.6 + rot2d(liveAngle) * vec2(0.18 + cos(t * 0.58 + 1.4) * 0.2, -0.34 + sin(t * 0.6) * 0.16);
      vec2 n3 = sweepCenter * 0.6 + rot2d(liveAngle) * vec2(-0.34 + sin(t * 0.48 + 2.9) * 0.18, 0.28 + cos(t * 0.55) * 0.16);
      vec2 n4 = sweepCenter * 0.6 + rot2d(liveAngle) * vec2(0.26 + cos(t * 0.45 + 4.1) * 0.18, 0.24 + sin(t * 0.5 + 3.2) * 0.16);

      float w1 = exp(-dot(p - n1, p - n1) * 2.1);
      float w2 = exp(-dot(p - n2, p - n2) * 2.1);
      float w3 = exp(-dot(p - n3, p - n3) * 2.1);
      float w4 = exp(-dot(p - n4, p - n4) * 2.1);

      float totalW = w1 + w2 + w3 + w4 + 0.0001;
      vec3 blended = (u_color1 * w1 + u_color2 * w2 + u_color3 * w3 + u_color4 * w4) / totalW;

      // Dynamic directional falloff that moves WITH the light, leaving pure #000000 / #FFFFFF negative space
      float diag = dot(p - sweepCenter * 0.4, -liveDir);
      float sweepMask = smoothstep(-0.68, 0.42, diag + 0.18);
      float energy = (w1 + w2 + w3 + w4) * 0.85;
      float presence = clamp(pow(energy * sweepMask, 1.04), 0.0, 1.35);

      vec3 outColor = composeThemeColor(blended, presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
