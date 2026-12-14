/* GLSL for the bodies that need more than a standard material. */

const worldVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

/** Earth surface: day map, night lights on the dark side, ocean glint, cloud shadows, rim haze. */
export const earthVert = worldVert
export const earthFrag = /* glsl */ `
  uniform sampler2D uDay;
  uniform sampler2D uNight;
  uniform sampler2D uClouds;
  uniform sampler2D uSpec;
  uniform vec3 uSun;
  uniform float uCloudShift;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vWorld;

  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(cameraPosition - vWorld);
    vec3 L = normalize(uSun);
    float ndl = dot(N, L);
    float day = smoothstep(-0.08, 0.22, ndl);

    vec3 dayCol = texture2D(uDay, vUv).rgb;
    vec3 nightCol = texture2D(uNight, vUv).rgb;
    float cloud = texture2D(uClouds, vUv + vec2(uCloudShift, 0.0)).r;
    float shadow = 1.0 - 0.45 * texture2D(uClouds, vUv + vec2(uCloudShift - 0.0016, 0.0006)).r;

    // sunlit ground, slightly warm at the terminator
    float lit = max(ndl, 0.0);
    vec3 sunTint = mix(vec3(1.0, 0.62, 0.38), vec3(1.0), smoothstep(0.0, 0.35, ndl));
    vec3 col = dayCol * lit * 2.1 * shadow * sunTint;

    // specular glint on water
    float spec = texture2D(uSpec, vUv).r;
    vec3 H = normalize(L + V);
    col += vec3(1.0, 0.86, 0.68) * pow(max(dot(N, H), 0.0), 70.0) * spec * day * 1.4;

    // city lights where it's night and not cloudy
    float night = 1.0 - smoothstep(-0.2, 0.08, ndl);
    col += nightCol * vec3(1.0, 0.72, 0.42) * night * 2.2 * (1.0 - cloud * 0.85);

    // atmosphere scattering at the limb
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);
    vec3 sky = mix(vec3(1.0, 0.42, 0.18), vec3(0.32, 0.62, 1.0), smoothstep(-0.05, 0.35, ndl));
    col = mix(col, sky * 1.35, fres * clamp(ndl + 0.3, 0.0, 1.0) * 0.85);
    col += vec3(0.1, 0.22, 0.45) * day * 0.08;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export const cloudFrag = /* glsl */ `
  uniform sampler2D uClouds;
  uniform vec3 uSun;
  uniform float uCloudShift;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vWorld;
  void main() {
    vec3 N = normalize(vN);
    float ndl = dot(N, normalize(uSun));
    float c = texture2D(uClouds, vUv + vec2(uCloudShift, 0.0)).r;
    float lit = smoothstep(-0.12, 0.3, ndl) * (0.25 + 0.95 * max(ndl, 0.0));
    vec3 tint = mix(vec3(1.0, 0.55, 0.35), vec3(1.0), smoothstep(0.0, 0.3, ndl));
    gl_FragColor = vec4(tint * lit * 1.35, c * smoothstep(0.08, 0.9, c) * 0.95);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/** Atmosphere shell drawn from the inside (BackSide), additive. Brightest on the sunlit limb. */
export const atmoVert = /* glsl */ `
  varying vec3 vN;
  varying vec3 vWorld;
  void main() {
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
export const atmoFrag = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uColor;
  uniform vec3 uWarm;
  uniform vec3 uCenter;
  uniform float uR;
  uniform float uThick;
  uniform float uPower;
  uniform float uStrength;
  varying vec3 vN;
  varying vec3 vWorld;
  void main() {
    // closest approach of the view ray to the planet centre: how high in the atmosphere this ray passes
    vec3 rd = normalize(vWorld - cameraPosition);
    vec3 oc = uCenter - cameraPosition;
    float t = dot(oc, rd);
    vec3 closest = cameraPosition + rd * t;
    float d = length(closest - uCenter);
    float h = clamp((d - uR) / (uR * uThick), 0.0, 1.0);
    float density = pow(1.0 - h, uPower);
    // lit by the sun where the limb faces it, warm at the terminator
    vec3 n = (closest - uCenter) / max(d, 1e-4);
    float ndl = dot(n, normalize(uSun));
    float lit = smoothstep(-0.25, 0.35, ndl);
    vec3 col = mix(uWarm, uColor, smoothstep(-0.05, 0.4, ndl));
    vec3 outc = max(col * density * lit * uStrength, vec3(0.0));
    gl_FragColor = vec4(outc, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/** Sun surface for the 404 scene. */
export const sunFrag = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vWorld;
  void main() {
    vec3 V = normalize(cameraPosition - vWorld);
    float mu = max(dot(normalize(vN), V), 0.0);
    vec3 c = texture2D(uMap, vUv).rgb;
    float limb = 0.45 + 0.55 * pow(mu, 0.5);
    gl_FragColor = vec4(c * vec3(3.2, 2.2, 1.4) * limb, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
export const sunVert = worldVert

export const glowVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
export const glowFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float g = pow(max(1.0 - d, 0.0), 3.0) + 0.25 * pow(max(1.0 - d, 0.0), 12.0);
    gl_FragColor = vec4(uColor * g * uStrength, 1.0);
  }
`
