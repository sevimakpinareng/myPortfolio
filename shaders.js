// shaders.js
// GLSL shader sources for the hero fluid-trail reveal.
// Three named exports: vertexShader, fluidFragmentShader, displayFragmentShader.

export const vertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Writes into the ping-pong simulation target each frame.
// Draws a continuous line segment between the previous and current mouse
// position (closest-point-on-segment), so fast movement still produces a
// smooth, unbroken trail instead of isolated dots.
export const fluidFragmentShader = /* glsl */ `
uniform sampler2D uPrevTrails;
uniform vec2 uMouse;
uniform vec2 uPrevMouse;
uniform vec2 uResolution;
uniform float uDecay;
uniform bool uIsMoving;

varying vec2 vUv;

void main() {
  vec4 prev = texture2D(uPrevTrails, vUv);
  float newValue = prev.r * uDecay;

  if (uIsMoving) {
    vec2 dir = uMouse - uPrevMouse;
    float len = length(dir);

    if (len > 0.001) {
      vec2 d = dir / len;
      vec2 toPx = vUv - uPrevMouse;
      float proj = clamp(dot(toPx, d), 0.0, len);
      vec2 closest = uPrevMouse + proj * d;
      float dist = length(vUv - closest);

      float lineWidth = 0.09;
      float intensity = smoothstep(lineWidth, 0.0, dist) * 0.3;
      newValue += intensity;
    }
  }

  gl_FragColor = vec4(newValue, 0.0, 0.0, 1.0);
}
`;

// Composites the final on-screen pixel: top portrait (human), masked to
// reveal the bottom portrait (synthetic) beneath, with a soft gray halo
// that traces the leading edge so motion stays visible.
//
// Two sources drive the reveal, combined with max() so neither one is ever
// suppressed by the other:
//  - fluidT   — the interactive mask painted by the cursor / idle auto-trail
//  - ambientT — a slow, continuously-looping diagonal wave that drifts the
//               whole frame between the human and synthetic state on its
//               own, independent of input. The identity keeps turning over
//               quietly on its own; wherever the cursor has gone further
//               than the ambient drift, the interaction takes over locally.
export const displayFragmentShader = /* glsl */ `
uniform sampler2D uFluid;
uniform sampler2D uTopTexture;
uniform sampler2D uBottomTexture;
uniform vec2 uResolution;
uniform vec2 uTopTextureSize;
uniform vec2 uBottomTextureSize;
uniform float uDpr;
uniform float uTime;
uniform float uAmbientSpeed;
uniform float uAmbientScale;
uniform float uAmbientEdge;

varying vec2 vUv;

// Replicates CSS object-fit: cover in shader space.
vec2 getCoverUV(vec2 uv, vec2 ts) {
  if (ts.x < 1.0 || ts.y < 1.0) return uv;
  vec2 s = uResolution / ts;
  float scale = max(s.x, s.y);
  vec2 scaled = ts * scale;
  vec2 offset = (uResolution - scaled) * 0.5;
  return (uv * uResolution - offset) / scaled;
}

void main() {
  float fluid = texture2D(uFluid, vUv).r;

  vec2 topUV = getCoverUV(vUv, uTopTextureSize);
  vec2 bottomUV = getCoverUV(vUv, uBottomTextureSize);

  vec4 topColor = texture2D(uTopTexture, topUV);
  vec4 bottomColor = texture2D(uBottomTexture, bottomUV);

  // Interactive reveal (mouse / idle auto-trail).
  float threshold = 0.02;
  float edgeWidth = 0.004 / uDpr;
  float fluidT = smoothstep(threshold, threshold + edgeWidth, fluid);

  // Ambient reveal: a soft-edged diagonal wipe that advances across the
  // frame and eases back, on an endless, seamless loop (cosine easing,
  // zero velocity at both ends — no reset/pop), independent of the cursor.
  // At uTime == 0 the front sits at diag 0, so a fresh page load always
  // starts fully on the human portrait before the drift begins.
  float diag = (vUv.x + vUv.y) * 0.5 * uAmbientScale;
  float front = 0.5 - 0.5 * cos(uTime * uAmbientSpeed * 6.28318530718);
  float ambientT = 1.0 - smoothstep(front - uAmbientEdge, front + uAmbientEdge, diag);
  float ambientGlow = 1.0 - smoothstep(0.0, uAmbientEdge * 1.4, abs(diag - front));

  float t = max(fluidT, ambientT);

  // Soft gray trail-visibility overlay (top image only).
  // Halo peaks just before the reveal threshold and fades out as
  // t -> 1 so the bottom image still appears clean inside the trail.
  // The ambient wavefront gets the same quiet treatment, at a third of
  // the strength, so the always-on drift reads as calm rather than busy.
  float halo = smoothstep(0.0, threshold * 2.0, fluid) * (1.0 - fluidT);
  float combinedHalo = max(halo, ambientGlow * 0.33 * (1.0 - t));
  vec3 trailGray = vec3(0.12);
  vec3 tintedTop = mix(topColor.rgb, trailGray, combinedHalo * 0.35);

  vec4 finalColor = mix(vec4(tintedTop, topColor.a), bottomColor, t);
  gl_FragColor = finalColor;
}
`;
