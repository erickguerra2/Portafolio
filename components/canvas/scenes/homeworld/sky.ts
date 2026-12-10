import { glslNoise } from "../../shaders/noise";

/**
 * Cielo nocturno del Nuevo hogar como función GLSL `skyColor(dir)`, para
 * reutilizarla en la cúpula y en el reflejo del lago.
 * Requiere `uniform float uTime;` y el define SKY_OCTAVES (3 en modo ligero).
 */
export const skyChunk = /* glsl */ `
${glslNoise}

float skyFbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < SKY_OCTAVES; i++) {
    sum += snoise(p) * amp;
    p *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

// Campo de estrellas finas por celdas, con titileo.
float starLayer(vec3 d, float scale, float density) {
  vec3 q = d * scale;
  vec3 cell = floor(q);
  float h = hash13(cell);
  if (h < 1.0 - density) return 0.0;
  vec3 center = cell + 0.5 + (vec3(hash13(cell + 7.1), hash13(cell + 3.7), hash13(cell + 1.3)) - 0.5) * 0.6;
  float dist = length(q - center);
  float twinkle = 0.65 + 0.35 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
  return smoothstep(0.22, 0.0, dist) * twinkle * (0.4 + 0.6 * fract(h * 97.0));
}

// Estrella fugaz analítica (proyección gnomónica hacia -z).
float meteor(vec3 d, float seed, float period) {
  float t = fract(uTime / period + seed);
  if (t > 0.12 || d.z > -0.2) return 0.0;
  float k = t / 0.12;
  vec2 uv = d.xy / -d.z;
  float r1 = fract(sin(floor(uTime / period + seed) * 12.9898 + seed * 78.2) * 43758.5);
  vec2 a = vec2(-0.9 + r1 * 1.2, 0.55 + r1 * 0.35);
  vec2 b = a + vec2(0.55, -0.32);
  vec2 head = mix(a, b, k);
  vec2 tail = head - normalize(b - a) * 0.18;
  vec2 pa = uv - tail;
  vec2 ba = head - tail;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float line = smoothstep(0.004, 0.0, length(pa - ba * h));
  return line * h * sin(k * 3.14159);
}

vec3 skyColor(vec3 d) {
  vec3 col = vec3(0.004, 0.004, 0.014);

  // Vía Láctea: banda sobre un gran círculo inclinado, recortada por polvo.
  vec3 n = normalize(vec3(0.55, 0.35, 0.3));
  float bandDist = dot(d, n);
  float band = exp(-bandDist * bandDist / 0.035);
  float glow = smoothstep(-0.3, 0.7, skyFbm(d * 3.2 + 4.0));
  float dust = smoothstep(0.0, 0.45, skyFbm(d * 7.0 + vec3(9.0, 2.0, 5.0)));
  vec3 milky = mix(vec3(0.35, 0.42, 0.75), vec3(0.95, 0.8, 0.65), exp(-bandDist * bandDist / 0.006));
  col += milky * band * glow * (1.0 - 0.75 * dust * exp(-bandDist * bandDist / 0.01)) * 0.55;

  // Nebulosas con domain-warp.
  vec3 w = d * 2.2 + skyFbm(d * 1.6 + 2.0) * 0.9;
  float neb = skyFbm(w);
  float neb2 = skyFbm(w * 2.1 + 3.3);
  vec3 c1 = normalize(vec3(-0.45, 0.42, -1.0));
  float m1 = exp(-pow(distance(d, c1) / 0.5, 2.0));
  col += m1 * smoothstep(-0.15, 0.75, neb) * mix(vec3(0.75, 0.12, 0.55), vec3(0.35, 0.15, 0.85), smoothstep(-0.2, 0.6, neb2)) * 1.1;
  col += m1 * m1 * smoothstep(0.25, 0.9, neb2) * vec3(1.0, 0.55, 0.75) * 0.6;
  vec3 c2 = normalize(vec3(0.75, 0.3, -1.0));
  float m2 = exp(-pow(distance(d, c2) / 0.38, 2.0));
  col += m2 * smoothstep(-0.05, 0.8, neb2) * vec3(0.1, 0.6, 0.7) * 0.9;

  // Estrellas: densas en la banda, más escasas fuera.
  float stars = starLayer(d, 260.0, 0.012 + 0.05 * band) + starLayer(d, 520.0, 0.02 + 0.08 * band) * 0.6;
  col += vec3(0.9, 0.93, 1.0) * stars * 1.4;

  col += vec3(0.85, 0.9, 1.0) * (meteor(d, 0.0, 7.0) + meteor(d, 0.47, 11.0)) * 1.6;

  // Resplandor tenue cerca del horizonte.
  col += vec3(0.18, 0.08, 0.22) * exp(-abs(d.y) * 9.0) * 0.6;
  return col;
}
`;
