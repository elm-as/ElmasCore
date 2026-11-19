/**
 * Real-time 3D SDF Raymarched Liquid-Obsidian & Brushed-Platinum Sculpture GLSL shaders
 * lit for a luminous light architectural alabaster (#F5F4F0) gallery studio.
 */

export const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

export const FRAGMENT_SHADER_SOURCE = `
  precision highp float;

  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_pointer;
  uniform float u_velocity;
  uniform float u_scroll;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float sdTorus(vec3 p, vec2 t) {
    vec2 q = vec2(length(p.xz) - t.x, p.y);
    return length(q) - t.y;
  }

  float mapScene(vec3 p) {
    float t = u_time * 0.72;
    vec3 q = p;
    q.xz *= rot2(t * 0.8 + (u_pointer.x - 0.5) * 1.8);
    q.yz *= rot2(t * 0.5 + (u_pointer.y - 0.5) * 1.4 + u_scroll * 0.9);

    float disp = sin(q.x * 3.1 + t * 1.2) * sin(q.y * 3.1 - t * 0.9) * sin(q.z * 3.1 + t * 0.7) * (0.15 + u_velocity * 0.06);
    float core = length(q) - (0.74 + disp);

    vec3 ringP = q;
    ringP.xy *= rot2(0.75 + t * 0.45);
    float ring = sdTorus(ringP, vec2(1.06, 0.19 + disp * 0.32));

    vec3 orbPos = vec3(cos(t * 1.35) * 1.10, sin(t * 1.05) * 0.70, sin(t * 1.35) * 0.90);
    float orb = length(q - orbPos) - 0.34;

    float blended = smin(core, ring, 0.38);
    return smin(blended, orb, 0.44);
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.0025, 0.0);
    return normalize(vec3(
      mapScene(p + e.xyy) - mapScene(p - e.xyy),
      mapScene(p + e.yxy) - mapScene(p - e.yxy),
      mapScene(p + e.yyx) - mapScene(p - e.yyx)
    ));
  }

  vec3 envLightStudio(vec3 r) {
    float sky = smoothstep(-0.35, 0.65, r.y);
    vec3 darkStudio = vec3(0.11, 0.12, 0.15);
    vec3 warmPaper = vec3(0.95, 0.945, 0.925);
    vec3 silverBlue = vec3(0.72, 0.78, 0.88);

    vec3 base = mix(darkStudio, warmPaper, sky * 0.88);
    float keyLight = smoothstep(0.62, 0.96, dot(r, normalize(vec3(0.65, 0.72, 0.45))));
    float rimLight = smoothstep(0.74, 0.98, dot(r, normalize(vec3(-0.78, 0.32, 0.55))));
    float band = smoothstep(0.88, 0.99, abs(sin(r.y * 5.0 + r.x * 2.2)));

    return base + vec3(1.0) * keyLight * 0.55 + silverBlue * rimLight * 0.45 + vec3(0.14, 0.16, 0.22) * (1.0 - band) * 0.18;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / max(u_resolution.y, 1.0);
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    vec2 offset = aspect > 1.15 ? vec2(-0.34, 0.01) : vec2(0.0, -0.05);
    vec2 p2 = uv + offset;

    vec3 ro = vec3(0.0, 0.0, 3.75 - u_scroll * 0.35);
    vec3 rd = normalize(vec3(p2, -1.65));

    // Luminous gallery alabaster background (#F5F4F0) with ultra-soft radial studio falloff
    vec3 alabaster = vec3(0.9608, 0.9569, 0.9412);
    float studioShadow = exp(-length(p2 - vec2(0.0, -0.18)) * 2.1) * 0.055;
    vec3 col = alabaster - vec3(studioShadow * 0.95, studioShadow * 0.92, studioShadow * 0.85);

    float t = 0.0;
    bool hit = false;
    for (int i = 0; i < 48; i++) {
      vec3 pos = ro + rd * t;
      float d = mapScene(pos);
      if (d < 0.0025) {
        hit = true;
        break;
      }
      if (t > 7.5) break;
      t += d * 0.92;
    }

    if (hit) {
      vec3 pos = ro + rd * t;
      vec3 n = calcNormal(pos);
      vec3 v = -rd;
      vec3 refl = reflect(rd, n);

      float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.8);
      vec3 specR = envLightStudio(refl + vec3(0.014, 0.0, 0.0));
      vec3 specG = envLightStudio(refl);
      vec3 specB = envLightStudio(refl - vec3(0.014, 0.006, 0.0));
      vec3 platinum = vec3(specR.r, specG.g, specB.b);

      float diff = max(dot(n, normalize(vec3(0.55, 0.8, 0.5))), 0.0);
      vec3 sculptedMetal = mix(vec3(0.16, 0.17, 0.21), platinum, 0.58 + fresnel * 0.42);
      sculptedMetal += vec3(0.98, 0.98, 0.96) * pow(diff, 6.0) * 0.22;

      // Soft anti-aliased atmospheric blend into alabaster edges
      col = mix(sculptedMetal, alabaster, fresnel * 0.22);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileSingleShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    return shader;
  }

  console.warn('[kinetic-shader] Shader compile error:', gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

/**
 * Compiles vertex and fragment shaders into a linked WebGLProgram, returning null on failure.
 */
export function compileShaderProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compileSingleShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
  const fs = compileSingleShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return program;
  }

  console.warn('[kinetic-shader] Program link error:', gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
  return null;
}
