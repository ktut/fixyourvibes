// All geometry is drawn as premultiplied light on black, back to front.
// Depth of field is analytic: every primitive knows its own circle of
// confusion and softens itself, so thin lines, glass and additive particles
// all blur correctly without a depth-buffer pass.

const COMMON = /* glsl */ `
uniform float uTime;
uniform float uFocus;   // focal distance
uniform float uAp;      // aperture
uniform float uPx;      // pixels per world unit at distance 1
const vec3 RED = vec3(1.0, 0.13, 0.045);

float coc(float d) { return min(uAp * abs(d - uFocus) / uFocus, 1.6); }
float h11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x),
             mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
// Low values disintegrate first. Shared by the glass and by the ash that
// leaves it, so particles are born exactly where the surface burns away.
float erodeField(vec2 p, float s) {
  float n = vnoise(p * 0.8 + s * 13.1) * 0.55 + vnoise(p * 2.6 + s * 7.7) * 0.3 + vnoise(p * 9.0 + s) * 0.15;
  float g = 1.0 - (dot(p, vec2(0.93, -0.36)) / 11.6 + 0.5);
  return n * 0.27 + g * 0.73; // mostly directional: a clean front, no stray holes
}
float sdRound(vec2 p, vec2 b, float r) {
  r = min(r, min(b.x, b.y));
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
`

// Lighting shared by glass plates and the elements on them
const LAYER_UNIFORMS = /* glsl */ `
uniform float uErode;
uniform float uSeed;
uniform float uGlow;
uniform float uAlpha;
uniform float uFault;
uniform float uScanY;
uniform float uScanOn;
float unscanned(float y) { return 1.0 - uScanOn * smoothstep(-0.05, 0.25, y - uScanY); }
float scanGlow(float y) { return uScanOn * exp(-pow((y - uScanY) / 0.42, 2.0)); }
`

// ------------------------------------------------------------------- glass
export const PLATE_VERT = /* glsl */ `
${COMMON}
attribute float aShell;
uniform vec2 uHalf;
uniform float uThick;
varying vec2 vP;
varying float vCoc;
varying float vShell;
varying vec3 vW;
void main() {
  vShell = aShell;
  vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float pad = coc(-c.z) * 1.3 + 0.5;
  vec2 p = position.xy * 2.0 * (uHalf + pad);
  vP = p;
  vec4 w = modelMatrix * vec4(p.x, -aShell * uThick, p.y, 1.0);
  vW = w.xyz;
  vec4 mv = viewMatrix * w;
  vCoc = coc(-mv.z);
  gl_Position = projectionMatrix * mv;
}`

export const PLATE_FRAG = /* glsl */ `
${COMMON}
${LAYER_UNIFORMS}
uniform vec2 uHalf;
varying vec2 vP;
varying float vCoc;
varying float vShell;
varying vec3 vW;
void main() {
  float d = sdRound(vP, uHalf, 0.16);
  // the inside of an intact slab is never seen
  if (vShell > 0.001 && uErode < 0.004 && d < -0.6) discard;
  float aa = length(vec2(dFdx(d), dFdy(d))) * 0.8 + vCoc;
  float m = 1.0 - smoothstep(-aa, aa, d);

  // edge-lit rim
  float w = 0.018;
  float r = w + aa * 0.62;
  float rim = exp(-(d * d) / (r * r)) * w / r;
  float halo = exp(-abs(d) * 5.0) * 0.02 * (1.0 - smoothstep(0.1, 0.48, d));

  vec3 col = vec3(0.0);
  float a = 0.0;
  float e = uErode < 0.004 ? 1.0 : erodeField(clamp(vP, -uHalf, uHalf), uSeed);
  float vis = smoothstep(uErode, uErode + 0.012 + vCoc * 0.06, e);
  float scan = scanGlow(vW.y);

  if (vShell < 0.01) {
    // softbox sheen sliding over a plain, opaque surface
    vec3 V = normalize(cameraPosition - vW);
    float sheen = pow(max(0.0, 1.0 - abs(dot(V.xz, vec2(0.45, 0.6)) - 0.28 - vP.x * 0.045 + vP.y * 0.03)), 9.0);
    col = vec3(rim * 1.05 + halo * 0.5 + (sheen * 0.012 + 0.0055) * m);
    col += scan * (rim * 2.2 + 0.03) * m;
    a = m;
  } else {
    // the solid edge of the slab
    col = vec3(mix(0.017, 0.009, vShell) * m + rim * 0.3 * step(0.99, vShell));
    col += scan * 0.05 * m;
    a = m;
  }
  float burn = smoothstep(uErode + 0.025, uErode, e) * step(0.02, uErode) * m;
  col += burn * 0.08 * (1.0 - vShell);
  col *= vis * uGlow * uAlpha;
  a *= vis * uAlpha;
  gl_FragColor = vec4(col, a);
}`

// ------------------------------------------------- elements (cards, chips...)
export const ELEMENT_VERT = /* glsl */ `
${COMMON}
attribute vec4 iRect;  // centre x, centre z, width, depth
attribute vec4 iA;     // lift, extrusion depth, seed, fault
attribute vec4 iB;     // corner radius, shell 0..1 (+10 = outlined), looseness, kind
attribute vec2 iC;     // where its artwork sits on the canvas
// kind: 0 card, 1 container (second canvas), 2 upright sign, 3 sign wrapped round a cylinder
uniform float uBreak;
uniform float uLift;
uniform float uYaw;    // keeps names on cylinders facing the camera
varying vec2 vRel;
varying vec2 vHalf;
varying vec2 vHome;
varying vec2 vArt;
varying vec4 vA;
varying vec4 vB;
varying float vCoc;
varying vec3 vW;

mat3 rotate(vec3 u, float a) {
  float c = cos(a), s = sin(a), t = 1.0 - c;
  return mat3(t*u.x*u.x+c, t*u.x*u.y+s*u.z, t*u.x*u.z-s*u.y,
              t*u.x*u.y-s*u.z, t*u.y*u.y+c, t*u.y*u.z+s*u.x,
              t*u.x*u.z+s*u.y, t*u.y*u.z-s*u.x, t*u.z*u.z+c);
}
void main() {
  float s = iA.z;
  float loose = uBreak * iB.z * smoothstep(0.0, 0.7, (iRect.x - iRect.y * 0.35 - 0.6) / 5.0 + (h11(s * 71.0) - 0.5) * 0.45);
  vec3 dir = vec3(h11(s * 31.0) - 0.3, 0.35 + h11(s * 53.0) * 0.9, h11(s * 97.0) - 0.45);
  vec3 off = dir * loose * (1.9 + 0.16 * sin(uTime * 0.6 + s * 40.0));
  float ang = loose * ((h11(s * 13.0) - 0.5) * 1.5 + 0.12 * sin(uTime * 0.5 + s * 23.0));
  vec3 axis = normalize(vec3(h11(s * 17.0) - 0.5, 0.35, h11(s * 19.0) - 0.5));

  vec3 base = vec3(iRect.x, iA.x * uLift, iRect.y) + off;
  vec4 cv = modelViewMatrix * vec4(base, 1.0);
  float pad = coc(-cv.z) * 1.3 + 0.03;
  vec2 rel = position.xy * (iRect.zw + 2.0 * pad);
  bool upright = iB.w > 1.5;
  vec3 local = vec3(rel.x, -mod(iB.y, 10.0) * iA.y * uLift, rel.y);
  if (upright) {
    local = vec3(rel.x, rel.y * uLift, 0.0);
    // spines hang off the slab, which never flattens
    if (iA.x < 0.0) { base.y = iA.x; local.y = rel.y; }
    if (iB.w > 2.5) local = vec3(sin(rel.x / iA.y + uYaw) * iA.y, local.y, cos(rel.x / iA.y + uYaw) * iA.y);
  }
  vec3 p = base + rotate(axis, ang) * local;

  vRel = rel;
  vHalf = iRect.zw * 0.5;
  vHome = iRect.xy + (upright ? vec2(rel.x, 0.0) : rel);
  vArt = iC + (upright ? vec2(rel.x, -rel.y) : rel);
  vA = iA;
  vB = iB;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  vec4 mv = viewMatrix * w;
  vCoc = coc(-mv.z);
  gl_Position = projectionMatrix * mv;
}`

export const ELEMENT_FRAG = /* glsl */ `
${COMMON}
${LAYER_UNIFORMS}
uniform sampler2D uArt;
uniform sampler2D uArtB;
uniform sampler2D uArtG;
uniform float uGlitch;
uniform float uInk;
varying vec2 vRel;
varying vec2 vHalf;
varying vec2 vHome;
varying vec2 vArt;
varying vec4 vA;
varying vec4 vB;
varying float vCoc;
varying vec3 vW;
const vec2 SIZE = vec2(2048.0, 1408.0);

vec3 blurArt(sampler2D t, vec2 uv, vec2 dx, vec2 dy, float r) {
  float g = max(length(dx * SIZE), length(dy * SIZE));
  float k = max(1.0, r * 1.15 / max(g, 0.001));
  if (r < 0.8) return textureGrad(t, uv, dx, dy).rgb;
  vec2 o = r * 0.7 / SIZE;
  vec3 c = textureGrad(t, uv, dx * k, dy * k).rgb * 1.5;
  c += textureGrad(t, uv + o * vec2(1.0, 0.0), dx * k, dy * k).rgb;
  c += textureGrad(t, uv + o * vec2(0.5, 0.87), dx * k, dy * k).rgb;
  c += textureGrad(t, uv + o * vec2(-0.5, 0.87), dx * k, dy * k).rgb;
  c += textureGrad(t, uv + o * vec2(-1.0, 0.0), dx * k, dy * k).rgb;
  c += textureGrad(t, uv + o * vec2(-0.5, -0.87), dx * k, dy * k).rgb;
  c += textureGrad(t, uv + o * vec2(0.5, -0.87), dx * k, dy * k).rgb;
  return c / 7.5;
}

void main() {
  float seed = vA.z;
  float d = sdRound(vRel, vHalf, vB.x);
  if (vB.y > 0.001 && uErode < 0.004 && d < -0.35) discard;
  float aa = length(vec2(dFdx(d), dFdy(d))) * 0.8 + vCoc;
  float m = 1.0 - smoothstep(-aa, aa, d);

  float e = uErode < 0.004 ? 1.0 : erodeField(vHome, uSeed);
  float vis = smoothstep(uErode, uErode + 0.012 + vCoc * 0.06, e);
  float burn = smoothstep(uErode + 0.035, uErode, e) * step(0.02, uErode);
  float scan = scanGlow(vW.y);
  float fault = vA.w * uFault * unscanned(vW.y) * (0.62 + 0.38 * sin(uTime * 3.2 + seed * 40.0));

  vec3 col;
  float a;
  if (vB.y > 0.001) {
    // extrusion: opaque slices that add up to one solid, softly lit side
    float shell = mod(vB.y, 10.0);
    float w = 0.014, r = w + aa * 0.62;
    float rim = exp(-(d * d) / (r * r)) * w / r * step(5.0, vB.y);
    col = mix(vec3(1.0), RED * 2.6, fault) * (mix(0.03, 0.011, shell) * m + rim * 0.4) * (1.0 + scan * 2.0);
    a = m;
  } else {
    // corrupted UI: elements flip to their production-error twin
    float tick = floor(uTime * 0.55 + seed * 9.0);
    float ft = fract(uTime * 0.55 + seed * 9.0);
    float bad = step(1.0 - uGlitch, h11(seed * 91.0 + tick * 3.7));
    float jolt = step(ft, 0.09) * bad;
    vec2 uv = vec2(vArt.x / 10.0 + 0.5, 1.0 - (vArt.y + 3.2) * 204.8 / SIZE.y);
    vec2 dx = dFdx(uv), dy = dFdy(uv);
    float slice = h21(vec2(floor(uv.y * 90.0), floor(uTime * 24.0) + seed));
    uv.x += jolt * (slice - 0.5) * 0.035 * step(0.45, slice);
    float r = vCoc * 204.8;
    vec3 art;
    if (vB.w > 0.5) art = blurArt(uArtG, uv, dx, dy, r);
    else if (bad > 0.5) art = blurArt(uArtB, uv, dx, dy, r);
    else art = blurArt(uArt, uv, dx, dy, r);

    float ink = art.r * uInk + art.g * 3.1;
    col = vec3(ink + art.b * 0.014);
    col = mix(col, (ink * 4.2 + art.b * 0.045) * RED, max(fault, bad * vA.w * 0.85));
    col += scan * vec3(art.r * 1.9 + art.b * 0.05);
    a = art.b * m;
    col *= m;
  }
  col += col * burn * 2.0 + burn * a * 0.02;
  col *= vis * uGlow * uAlpha;
  gl_FragColor = vec4(col, a * vis * uAlpha);
}`

// -------------------------------------------- ash: the surface, disintegrated
const BOKEH_FRAG = /* glsl */ `
varying vec4 vC;     // rgb, alpha premultiplied into rgb
varying float vSharp;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float disc = smoothstep(1.0, 0.86, d) * (0.72 + 0.5 * smoothstep(0.5, 0.93, d));
  float core = exp(-d * d * 4.5) * 1.5;
  gl_FragColor = vec4(vC.rgb * mix(disc, core, vSharp), 0.0);
}`

const POINT_FN = /* glsl */ `
uniform float uMaxPt;
varying vec4 vC;
varying float vSharp;
#ifndef BLUR
#define BLUR 1.0
#endif
// energy-conserving point with physical blur radius
void emit(vec4 mv, float size, vec3 col) {
  float dist = -mv.z;
  float k = coc(dist) * BLUR;
  float r = size + k;
  float px = 2.0 * r * uPx / max(dist, 0.1);
  float grow = max(1.0, 1.7 / px);
  gl_PointSize = min(px * grow, uMaxPt);
  vSharp = smoothstep(0.25, 0.75, size / r);
  float energy = pow(size / r, 1.45) / (grow * grow);
  vC = vec4(col * energy * smoothstep(0.6, 2.2, dist), 1.0);
  gl_Position = dist < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
}
vec3 abc(vec3 p) {
  return vec3(sin(p.z) + cos(p.y), sin(p.x) + cos(p.z), sin(p.y) + cos(p.x));
}`

export const ASH_VERT = /* glsl */ `
${COMMON}
${LAYER_UNIFORMS}
attribute vec4 aS;    // four random seeds
attribute float aLum;
uniform vec3 uWind;
uniform float uAsh;
uniform float uReach;
uniform float uSince;   // seconds since the break began
uniform float uBreakS;  // how long the front takes to travel
uniform float uFull;    // erosion once it has finished
${POINT_FN}
void main() {
  float e = erodeField(position.xz, uSeed);
  float k = uErode - e;
  if (k <= 0.0 || uAsh <= 0.001) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vC = vec4(0.0);
    vSharp = 1.0;
    return;
  }
  float life = mix(3.5, 10.0, aS.x);
  float a = fract(uTime / life + aS.y);
  float go = a * a * 0.55 + a * 0.45;
  vec3 p = position;
  p += uWind * go * uReach * (0.35 + aS.z * 1.25);
  vec3 q = position * 0.55 + vec3(0.0, uTime * 0.07, aS.w * 0.6);
  p += abc(q + go * 1.7) * go * 1.0 * uReach / 5.0;
  p += abc(q * 2.7 + go * 3.1 + 4.0) * go * 0.5;
  p += (aS.wxz - 0.5) * vec3(1.0, 1.5, 1.2) * sqrt(go) * 0.9;
  float fade = smoothstep(0.0, 0.03, a) * pow(1.0 - a, 1.35);
  fade *= 1.0 - smoothstep(0.55, 1.0, k);
  // nothing may have left before the front reached this spot
  float reached = uBreakS * (1.0 - pow(max(0.0, 1.0 - e / max(uFull, 0.001)), 0.45));
  fade *= step(a * life, uSince - reached);
  float size = mix(0.008, 0.021, aS.w * aS.w) * (aS.z > 0.985 ? 2.3 : 1.0);
  float hot = smoothstep(0.10, 0.0, a);
  vec3 col = vec3(aLum * (1.0 + hot * 2.5) * (aS.z > 0.985 ? 2.2 : 1.0));
  col = mix(col, RED * aLum * 3.2, step(0.86, aS.x) * uFault);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  emit(mv, size, col * fade * uAsh * 2.1);
}`
export const ASH_FRAG = BOKEH_FRAG

// ---------------------------------------------------- ambient dust and bokeh
export const DUST_VERT = /* glsl */ `
#define BLUR (aS.w > 0.985 ? 0.9 : 0.3)
${COMMON}
attribute vec4 aS;
uniform vec3 uBox;
uniform vec3 uCentre;
uniform float uDust;
${POINT_FN}
void main() {
  vec3 p = position * uBox;
  p += vec3(0.16, 0.11, 0.05) * uTime * (0.4 + aS.x);
  p += abc(position * 7.0 + uTime * 0.12) * 0.35;
  p = mod(p - uCentre + uBox * 0.5, uBox) - uBox * 0.5 + uCentre;
  vec3 edge = abs(p - uCentre) / (uBox * 0.5);
  float fade = 1.0 - smoothstep(0.8, 1.0, max(edge.x, max(edge.y, edge.z)));
  float tw = 0.65 + 0.35 * sin(uTime * (0.6 + aS.y * 1.6) + aS.z * 40.0);
  float big = step(0.985, aS.w);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  emit(mv, mix(0.007, 0.02, aS.y * aS.y) * (1.0 + big * 1.8), vec3(1.1 + big * 2.2) * tw * fade * uDust);
}`
export const DUST_FRAG = BOKEH_FRAG

// ------------------------------------------- wires: who actually talks to whom
export const WIRE_VERT = /* glsl */ `
${COMMON}
attribute vec3 iP0;
attribute vec3 iP1;
attribute vec4 iF;   // layer a, layer b, seed, width
attribute vec4 iG;   // bulge x (or arc height on one tier), bulge z, kind, which ends sit on blocks
// kind: 0 healthy call, 1 rogue shortcut, 2 call that fails
uniform mat4 uLM[LAYERS];
uniform float uLiftK;
uniform float uAspect;
varying float vT;
varying float vV;
varying float vE;
varying vec4 vF;
varying float vKind;
varying float vY;
varying float vSoft;

// leaves and arrives vertically, like cable dressed into a loom
vec3 path(float t, vec3 a, vec3 b) {
  bool same = abs(iF.x - iF.y) < 0.5;
  vec3 lean = same ? vec3(0.0) : vec3(iG.x, 0.0, iG.y);
  float drop = same ? -iG.x : (a.y - b.y) * 0.55;
  vec3 c = a + lean - vec3(0.0, drop, 0.0);
  vec3 d = b + lean + vec3(0.0, same ? -drop : drop, 0.0);
  float u = 1.0 - t;
  return u*u*u*a + 3.0*u*u*t*c + 3.0*u*t*t*d + t*t*t*b;
}
void main() {
  vec3 a = (uLM[int(iF.x)] * vec4(iP0 * vec3(1.0, iG.w > 1.5 ? uLiftK : 1.0, 1.0), 1.0)).xyz;
  vec3 b = (uLM[int(iF.y)] * vec4(iP1 * vec3(1.0, iG.w > 0.5 ? uLiftK : 1.0, 1.0), 1.0)).xyz;
  float t = position.x;
  vec3 p = path(t, a, b);
  vec3 q = path(t + 0.012, a, b);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  vec4 cp = projectionMatrix * mv;
  vec4 cq = projectionMatrix * viewMatrix * vec4(q, 1.0);
  vec2 dir = cq.xy / cq.w - cp.xy / cp.w;
  dir.x *= uAspect;
  dir = normalize(dir + 1e-6);
  float dist = -mv.z;
  float w = iF.w;
  float r = max(w + min(coc(dist), 0.075), 0.95 * dist / uPx) * 1.9;
  vE = min(1.0, w * 1.9 / r);
  vSoft = r / max(1.0, distance(a, b));
  cp.xy += vec2(-dir.y, dir.x) * position.y * r * vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
  vT = t;
  vV = position.y;
  vF = iF;
  vKind = iG.z;
  vY = p.y;
  gl_Position = cp;
}`

export const WIRE_FRAG = /* glsl */ `
${COMMON}
${LAYER_UNIFORMS}
uniform float uFlow;
varying float vT;
varying float vV;
varying float vE;
varying vec4 vF;
varying float vKind;
varying float vY;
varying float vSoft;
void main() {
  float prof = exp(-vV * vV * 3.6);
  float s = vF.z;
  // one request at a time, with a short tail
  float x = fract(vT - uTime * (0.3 + h11(s * 29.0) * 0.2) + s * 7.0);
  float head = 0.05 + vSoft * 1.6;
  float pulse = pow(x, 6.0) * 0.9 + exp(-pow((1.0 - x) / head, 2.0)) * 2.2;
  float live = 1.0, red = 0.0;
  if (vKind > 1.5) red = uFault * unscanned(vY);
  else if (vKind > 0.5) { red = 1.0; live = unscanned(vY); }
  // failing calls drop out and retry
  float cut = mix(1.0, step(0.3, h11(floor(uTime * 5.0) + s * 77.0)), red * step(1.5, vKind));
  vec3 col = mix(vec3(0.17 + pulse * uFlow), RED * (0.95 + pulse * 1.7), red) * cut;
  gl_FragColor = vec4(col * live * prof * vE * uGlow * uAlpha, 0.0);
}`

// ------------------------------------- the click that ships it (hero intro)
export const CURSOR_VERT = /* glsl */ `
uniform vec2 uPos;
varying vec2 vP;
void main() {
  vP = position.xy * 3.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(uPos.x + vP.x, 0.6, uPos.y + vP.y, 1.0);
}`
export const CURSOR_FRAG = /* glsl */ `
uniform sampler2D uArt;
uniform float uShow;
uniform float uRing;   // 0..1 after the click
varying vec2 vP;
void main() {
  // the artwork's tip is at its top left
  vec2 uv = vec2(vP.x, -vP.y) / 0.95 + vec2(0.12, 0.88 );
  vec3 art = all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0))) ? texture2D(uArt, uv).rgb : vec3(0.0);
  float d = length(vP) - uRing * 1.25;
  float ring = exp(-d * d * 420.0) * pow(1.0 - uRing, 1.6) * step(0.001, uRing);
  gl_FragColor = vec4(vec3(art.r * 2.4 + ring * 1.6) * uShow, art.b * uShow);
}`

// ------------------------------------------------------ the audit scan plane
export const SCAN_FRAG = /* glsl */ `
${COMMON}
${LAYER_UNIFORMS}
uniform vec2 uHalf;
varying vec2 vP;
varying float vCoc;
varying float vShell;
varying vec3 vW;
void main() {
  float d = sdRound(vP, uHalf, 0.05);
  float aa = length(vec2(dFdx(d), dFdy(d))) * 0.8 + vCoc;
  float m = 1.0 - smoothstep(-aa, aa, d);
  float w = 0.02, r = w + aa * 0.62;
  float rim = exp(-(d * d) / (r * r)) * w / r;
  vec2 g = abs(fract(vP / 0.5) - 0.5) * 0.5;
  float gr = 0.006 + aa * 0.6;
  float grid = exp(-pow(min(0.25 - g.x, 0.25 - g.y) / gr, 2.0)) * min(1.0, 0.006 / gr);
  float sweep = pow(1.0 - fract(vP.x / 12.4 + 0.5 - uTime * 0.32), 7.0);
  float col = rim * 6.0 + exp(-abs(d) * 3.2) * 0.10 + m * (0.02 + grid * (0.10 + sweep * 0.9) + sweep * 0.05);
  gl_FragColor = vec4(vec3(col) * uAlpha, m * 0.12 * uAlpha);
}`

// --------------------------------------------- scaled-out copies of the stack
export const CLONE_VERT = /* glsl */ `
${COMMON}
attribute vec4 iC;   // x, z, seed, ring distance 0..1
uniform float uY;
uniform float uClones;
varying vec2 vUv2;
varying vec2 vP;
varying float vCoc;
varying float vK;
varying float vSeed;
varying float vDist;
void main() {
  float on = smoothstep(0.0, 0.35, uClones * 1.35 - iC.w);
  vK = on;
  vSeed = iC.z;
  vec2 p = position.xy * vec2(10.6, 7.0);
  vP = p;
  vUv2 = vec2(p.x / 10.0 + 0.5, 1.0 - (p.y + 3.2) * 204.8 / 1408.0);
  float rise = (1.0 - on) * -6.0;
  vec4 mv = viewMatrix * vec4(iC.x + p.x, uY + rise, iC.y + p.y, 1.0);
  vCoc = coc(-mv.z);
  vDist = -mv.z;
  gl_Position = on < 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
}`

export const CLONE_FRAG = /* glsl */ `
${COMMON}
uniform sampler2D uArt;
varying vec2 vUv2;
varying vec2 vP;
varying float vCoc;
varying float vK;
varying float vSeed;
varying float vDist;
void main() {
  float d = sdRound(vP, vec2(5.0, 3.2), 0.16);
  float aa = length(vec2(dFdx(d), dFdy(d))) * 0.8 + vCoc;
  float m = 1.0 - smoothstep(-aa, aa, d);
  float w = 0.03, r = w + aa * 0.62;
  float rim = exp(-(d * d) / (r * r)) * w / r;
  vec2 dx = dFdx(vUv2), dy = dFdy(vUv2);
  float g = max(length(dx), length(dy)) * 2048.0;
  float k = max(1.0, vCoc * 204.8 * 1.6 / max(g, 0.001));
  vec3 art = textureGrad(uArt, vUv2, dx * k, dy * k).rgb;
  float tw = 0.75 + 0.25 * sin(uTime * (0.7 + vSeed) + vSeed * 50.0);
  float haze = exp(-max(0.0, vDist - uFocus * 0.8) * 0.034);
  float col = (rim * 0.5 + (art.r * 0.13 + art.g * 5.0 * tw + 0.002) * m) * vK * haze;
  gl_FragColor = vec4(vec3(col), m * vK);
}`

// traffic streaming between the copies
export const LANE_VERT = /* glsl */ `
${COMMON}
attribute vec4 aS;
attribute vec4 aL;   // x, z, axis (0 = x, 1 = z), direction
uniform float uClones;
uniform float uSpan;
${POINT_FN}
void main() {
  // aS.w = position along the light trail, 0 at the head
  float t = fract(aS.x + uTime * (0.012 + aS.y * 0.03) - aS.w * (0.012 + aS.y * 0.022));
  float along = (t - 0.5) * uSpan * aL.w;
  vec3 p = aL.z < 0.5 ? vec3(along, position.y, aL.y) : vec3(aL.x, position.y, along);
  p += (vec3(aS.z, fract(aS.z * 7.3), fract(aS.z * 13.7)) - 0.5) * vec3(1.6, 1.2, 1.6);
  float ends = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.88, t);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  float haze = exp(-max(0.0, -mv.z - uFocus) * 0.02);
  float trail = pow(1.0 - aS.w, 1.6) + step(aS.w, 0.001) * 3.0;
  emit(mv, mix(0.035, 0.018, aS.w), vec3(2.6 + step(0.8, fract(aS.z * 31.0)) * 5.0) * trail * ends * uClones * haze);
}`
export const LANE_FRAG = BOKEH_FRAG

// -------------------------------------------------------------------- post
export const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

export const DOWN_FRAG = /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uFirst;
varying vec2 vUv;
vec3 s(vec2 o) {
  vec3 c = texture2D(tSrc, vUv + o * uTexel).rgb;
  // firefly clamp on the first tap down
  if (uFirst < 0.5) return c;
  float l = max(c.r, max(c.g, c.b));
  return c * smoothstep(0.35, 1.5, l) / (1.0 + l * 0.1);
}
void main() {
  vec3 c = s(vec2(0.0)) * 0.125;
  c += (s(vec2(-2, 2)) + s(vec2(2, 2)) + s(vec2(-2, -2)) + s(vec2(2, -2))) * 0.03125;
  c += (s(vec2(0, 2)) + s(vec2(-2, 0)) + s(vec2(2, 0)) + s(vec2(0, -2))) * 0.0625;
  c += (s(vec2(-1, 1)) + s(vec2(1, 1)) + s(vec2(-1, -1)) + s(vec2(1, -1))) * 0.125;
  gl_FragColor = vec4(c, 1.0);
}`

export const UP_FRAG = /* glsl */ `
uniform sampler2D tSrc;
uniform sampler2D tBase;
uniform vec2 uTexel;
uniform float uSpread;
varying vec2 vUv;
void main() {
  vec2 t = uTexel;
  vec3 c = texture2D(tSrc, vUv).rgb * 4.0;
  c += (texture2D(tSrc, vUv + vec2(-t.x, 0.0)).rgb + texture2D(tSrc, vUv + vec2(t.x, 0.0)).rgb +
        texture2D(tSrc, vUv + vec2(0.0, t.y)).rgb + texture2D(tSrc, vUv + vec2(0.0, -t.y)).rgb) * 2.0;
  c += texture2D(tSrc, vUv + t).rgb + texture2D(tSrc, vUv - t).rgb +
       texture2D(tSrc, vUv + vec2(t.x, -t.y)).rgb + texture2D(tSrc, vUv + vec2(-t.x, t.y)).rgb;
  gl_FragColor = vec4(mix(texture2D(tBase, vUv).rgb, c / 16.0, uSpread), 1.0);
}`

// The page flips from paper to night like a photographic negative. The flip
// line is anchored to the document (not the scene), so copy always sits on
// the tone it was designed for.
export const COMPOSITE_FRAG = /* glsl */ `
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform vec2 uRes;
uniform vec4 uFlip;     // night starts at y, its softness, paper returns at y, softness
uniform vec2 uBloom;    // strength on paper, strength at night
uniform vec2 uGlowAt;
uniform float uTime;
uniform float uExposure;
uniform float uFade;
uniform vec4 uText[6];  // copy on screen: left, top, right, bottom in uv, y down
uniform vec2 uOpen;     // the scene opens up from x to y (uv); for views that fill the screen
uniform float uFeather; // how softly the scene recedes around it, in screen heights
varying vec2 vUv;

float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return n(p) * 0.55 + n(p * 2.1 + 3.7) * 0.28 + n(p * 4.3 + 9.1) * 0.17; }

void main() {
  vec2 c = vUv - 0.5;
  float asp = uRes.x / uRes.y;
  // a breath of lens dispersion toward the corners
  vec2 ca = c * dot(c, c) * 0.003;
  vec3 hdr = texture2D(tScene, vUv).rgb;
  vec3 split = vec3(texture2D(tScene, vUv + ca).r, hdr.g, texture2D(tScene, vUv - ca).b);
  vec3 bloom = texture2D(tBloom, vUv).rgb;

  float y = 1.0 - vUv.y;
  float smoke = (fbm(vec2(vUv.x * asp * 2.2, y * 2.6 - uTime * 0.06)) - 0.5);
  float night = smoothstep(-uFlip.y, uFlip.y, y - uFlip.x + smoke * uFlip.y * 1.5);
  float paper = smoothstep(-uFlip.w, uFlip.w, y - uFlip.z + smoke * uFlip.w * 1.5);
  night *= 1.0 - paper;

  // dispersion only at night: on paper it would read as red ink
  hdr = mix(hdr, split, night);
  hdr += bloom * mix(uBloom.x, uBloom.y, night);
  vec3 x = 1.0 - exp(-hdr * uExposure);
  x = pow(x, vec3(1.0 / 2.2)) * uFade;

  // copy always sits on clean paper or clean night
  float clear = 1.0;
  for (int i = 0; i < 6; i++) {
    vec4 r = uText[i];
    vec2 q = (abs(vec2(vUv.x, y) - (r.xy + r.zw) * 0.5) - (r.zw - r.xy) * 0.5) * vec2(asp, 1.0);
    clear *= smoothstep(0.012, 0.012 + uFeather, length(max(q, 0.0)));
  }
  clear *= smoothstep(uOpen.x, uOpen.y, vUv.x);
  x *= clear;

  // night: light on #0f0f0f, with a faint pool of light behind the subject
  vec2 gp = (vUv - uGlowAt) * vec2(asp, 1.0);
  float pool = exp(-dot(gp, gp) * 2.4);
  float bg = 0.0588 * (0.72 + 0.62 * pool);
  vec3 N = bg + x * (1.0 - bg);

  // paper: the same light as ink. Hue survives, luminance inverts.
  float a = max(x.r, max(x.g, x.b));
  float mn = min(x.r, min(x.g, x.b));
  float sat = smoothstep(0.12, 0.6, (a - mn) / max(a, 1e-3));
  vec3 ink = mix(vec3(0.055), vec3(0.93, 0.15, 0.06), sat);
  vec3 P = mix(vec3(1.0), ink, smoothstep(0.0, 1.0, a * 1.02) * 0.45 + a * 0.55);

  vec3 o = mix(P, N, night);
  o += (h(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * mix(0.006, 0.018, night);
  gl_FragColor = vec4(o, 1.0);
}`
