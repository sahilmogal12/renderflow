import { SHARED_GLSL_HEADER } from './shaderUtils';

export const FluidGradient = {
  id: 'fluid',
  name: 'Fluid Gradient',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    // Approximate 2D curl noise for ink-in-water fluid plumes
    vec2 curlField(vec2 p, float t) {
      float eps = 0.02;
      float n1 = fbm(p + vec2(0.0, eps) + t * 0.2);
      float n2 = fbm(p - vec2(0.0, eps) + t * 0.2);
      float n3 = fbm(p + vec2(eps, 0.0) - t * 0.18);
      float n4 = fbm(p - vec2(eps, 0.0) - t * 0.18);
      float dndy = (n1 - n2) / (2.0 * eps);
      float dndx = (n3 - n4) / (2.0 * eps);
      return vec2(dndy, -dndx);
    }

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.5;
      float angle = u_direction * PI / 180.0;
      vec2 dir = vec2(cos(angle), sin(angle));
      float liveAngle = angle + sin(t * 0.26) * 0.42;
      vec2 liveDir = vec2(cos(liveAngle), sin(liveAngle));

      vec2 sweepCenter = vec2(cos(t * 0.38 + angle) * 0.34, sin(t * 0.3 + angle) * 0.22);
      vec2 p = uv * 0.65 - dir * t * 0.16;
      vec2 curl1 = curlField(p, t);
      vec2 p2 = p + curl1 * 0.22;
      vec2 curl2 = curlField(p2 * 0.9, t * 1.15);
      vec2 advected = p2 + curl2 * 0.16;

      float density1 = smoothstep(-0.42, 0.68, fbm(advected + vec2(0.0, t * 0.2)));
      float density2 = smoothstep(-0.32, 0.72, fbm(advected * 0.95 - vec2(t * 0.16, 2.4)));
      float swirlMag = clamp(length(curl1 + curl2) * 0.28, 0.0, 1.0);

      vec3 col = mix(u_color4, u_color1, density1);
      col = mix(col, u_color2, density2 * 0.85);
      col = mix(col, mix(u_color3, vec3(1.0), 0.15), swirlMag * 0.45);

      float diag = dot((uv - sweepCenter * 0.5) + curl1 * 0.1, -liveDir);
      float sweep = smoothstep(-0.48, 0.55, diag + 0.12);
      float presence = clamp(pow((density1 * 0.6 + density2 * 0.48 + 0.18) * sweep, 1.06), 0.0, 1.32);

      vec3 outColor = composeThemeColor(col, presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
