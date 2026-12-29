// ─── Particle brain: cortex → neural net → helix → data manifold ───────────
export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3  uMouse;

attribute vec3  aNet;
attribute vec3  aHelix;
attribute vec3  aWave;
attribute float aRand;

varying float vRand;
varying float vAlpha;
varying float vDepth;

mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

float stage(float m, float k){
  // per-particle staggered transition so shapes dissolve organically
  return smoothstep(0.0, 1.0, clamp((m - k) * 1.35 - aRand * 0.35, 0.0, 1.0));
}

void main(){
  vec3 cortex = position;
  cortex.xz *= rot(uTime * 0.08);
  cortex.yz *= rot(0.25);

  vec3 helix = aHelix;
  helix.yz *= rot(uTime * 0.35);

  vec3 wave = aWave;
  wave.y += sin(wave.x * 1.4 + uTime * 0.9) * 0.18 + cos(wave.z * 2.0 + uTime * 0.7) * 0.12;

  vec3 p = cortex;
  p = mix(p, aNet,  stage(uMorph, 0.0));
  p = mix(p, helix, stage(uMorph, 1.0));
  p = mix(p, wave,  stage(uMorph, 2.0));

  // scatter burst mid-transition: the shape explodes as the camera flies through it
  float trans = sin(fract(uMorph) * 3.14159);
  vec3 rdir = normalize(vec3(sin(aRand * 91.7), cos(aRand * 47.3), sin(aRand * 13.1 + 1.7)) + 1e-4);
  p += rdir * trans * 0.9;

  // ambient drift
  p += vec3(
    sin(uTime * 0.6 + aRand * 30.0 + p.y * 2.0),
    cos(uTime * 0.5 + aRand * 20.0 + p.x * 2.0),
    sin(uTime * 0.4 + aRand * 10.0)
  ) * 0.025;

  vec4 wp = modelMatrix * vec4(p, 1.0);

  // cursor repulsion field
  vec2 d = wp.xy - uMouse.xy;
  float dist = length(d);
  float force = smoothstep(1.4, 0.0, dist);
  wp.xy += normalize(d + 1e-4) * force * 0.6;
  wp.z  += force * 0.4;

  vec4 mv = viewMatrix * wp;
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.55 + aRand * 0.9) * (1.0 + force * 1.5);
  gl_PointSize = min(size * uPixelRatio / -mv.z, 26.0 * uPixelRatio);

  vRand  = aRand;
  // particles fade as they pass the camera instead of filling the screen
  vAlpha = (0.42 + force * 0.4) * smoothstep(0.6, 2.8, -mv.z);
  vDepth = clamp((-mv.z - 3.0) / 8.0, 0.0, 1.0);
}
`;

export const fragmentShader = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uDim;

varying float vRand;
varying float vAlpha;
varying float vDepth;

void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = pow(smoothstep(0.5, 0.0, d), 1.7);
  vec3 c = mix(uColorA, uColorB, smoothstep(0.15, 0.85, vRand));
  c = mix(c, uColorC, step(0.93, vRand));
  float fog = 1.0 - vDepth * 0.65;
  gl_FragColor = vec4(c, a * vAlpha * fog * uDim);
}
`;

// ─── Nebula: full-screen latent-space backdrop with travelling rings ───────
export const nebulaVertex = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = vec4(position.xy, 0.999, 1.0);
}
`;

export const nebulaFragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uTravel;
uniform float uBoost;
uniform vec2  uRes;
uniform vec3  uA;
uniform vec3  uB;
uniform vec3  uC;
varying vec2 vUv;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

void main(){
  vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float r = length(p);
  float t = uTime * 0.025 + uTravel * 0.004;

  vec2 q = p * 1.5 + vec2(t * 0.7, -t * 0.4);
  float n = fbm(q + 1.4 * fbm(q * 1.2 + t));

  vec3 col = mix(uA, uB, smoothstep(0.25, 0.75, n));
  col = mix(col, uC, smoothstep(0.62, 0.92, n) * 0.55);

  // soft off-centre glows keep the middle readable
  float glow = smoothstep(1.05, 0.15, length(p - vec2(0.38, 0.12))) * 0.7
             + smoothstep(0.95, 0.1, length(p + vec2(0.45, 0.25))) * 0.45;
  float intensity = (0.05 + 0.11 * n) * glow;

  // concentric rings that rush outward: the "tunnel" you travel through
  float ring = sin(log(r + 0.03) * 16.0 - uTravel * 0.55);
  float rings = smoothstep(0.985, 1.0, ring) * smoothstep(0.08, 0.7, r) * (0.035 + uBoost * 0.18);

  vec3 base = vec3(0.020, 0.027, 0.050);
  gl_FragColor = vec4(base + col * (intensity + rings), 1.0);
}
`;

// ─── Warp streaks: data packets flying past the camera ─────────────────────
export const warpVertex = /* glsl */ `
uniform float uTravel;
uniform float uStretch;
attribute vec3  aSeed;
attribute float aEnd;
varying float vFade;
varying float vEnd;
varying float vHue;

void main(){
  float depth = 64.0;
  float z = mod(aSeed.z + uTravel, depth) - depth + 5.0;
  z -= aEnd * uStretch;
  vec4 mv = viewMatrix * vec4(aSeed.xy, z, 1.0);
  gl_Position = projectionMatrix * mv;
  vFade = smoothstep(-58.0, -30.0, z) * smoothstep(6.5, 2.0, z);
  vEnd = aEnd;
  vHue = fract(aSeed.x * 13.17 + aSeed.y * 7.71);
}
`;

export const warpFragment = /* glsl */ `
uniform vec3 uA;
uniform vec3 uB;
uniform float uOpacity;
varying float vFade;
varying float vEnd;
varying float vHue;
void main(){
  vec3 c = mix(uA, uB, vHue);
  gl_FragColor = vec4(c, vFade * (1.0 - vEnd) * uOpacity);
}
`;
