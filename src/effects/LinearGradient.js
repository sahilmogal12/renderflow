import { SHARED_GLSL_HEADER } from './shaderUtils';

export const LinearGradient = {
  id: 'linear',
  name: 'Linear Gradient',
  fragmentShader: `
    ${SHARED_GLSL_HEADER}

    void main() {
      vec2 uv = getCenteredUV();
      float t = u_time * 0.35;
      float angle = u_direction * PI / 180.0;

      // Rotate UV along direction vector
      vec2 p = rot2d(-angle) * uv;

      // Sweeping atmospheric horizon wave
      float sweep = p.x + sin(p.y * 2.2 + t * 0.8) * 0.12;
      float phase = sweep * 1.4 - t * 0.55;

      // Smooth periodic 4-stop color wave
      float s1 = 0.5 + 0.5 * sin(phase);
      float s2 = 0.5 + 0.5 * sin(phase + PI * 0.5);
      float s3 = 0.5 + 0.5 * sin(phase + PI);
      float s4 = 0.5 + 0.5 * sin(phase + PI * 1.5);

      vec3 col = (u_color1 * s1 + u_color2 * s2 + u_color3 * s3 + u_color4 * s4) /
                 max(s1 + s2 + s3 + s4, 0.001);

      // Soft horizon vignette so light emerges gracefully from black/white
      float band = smoothstep(1.15, 0.0, abs(p.y) * 0.9 + abs(p.x) * 0.45);
      float presence = mix(0.35, 1.05, band);

      vec3 outColor = composeThemeColor(col, presence, gl_FragCoord.xy);
      gl_FragColor = vec4(outColor, 1.0);
    }
  `,
};
