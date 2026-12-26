import * as THREE from 'three';
import { dotAt, signature } from './signature';
import { veil } from './veil';

const columns = 64;
const rows = 40;

// Four bundles of thread (work, research, education, experience) write one name. The same threads then run behind
// the whole page and make one shape after another; `uForm` says which: 0 the name, 1 four calm streams, 2 screens,
// 3 hills with an electric fence, 4 an hourglass, 5 an endless knot, 6 woven cloth, 7 a ball of yarn, 8 the name again.
const vertex = /* glsl */`
  attribute vec2 path, ahead; // the pen stroke here, and one step further on
  attribute vec4 strand; // bundle 0-3 (4: the dot of the i), place across the bundle 0..1, two random numbers
  uniform float uTime, uForm, uWidth, uAspect, uFocus, uSquash;
  uniform vec2 uPixel, uDot;
  uniform vec3 uPointer;
  varying float vAlong, vBundle, vRand, vLift, vNear;
  varying vec3 vTangent, vView;
  const float TAU = 6.2831853;

  vec3 yarn(float u) { // a small ball
    float a = u * TAU * 3.0 + strand.w * TAU, tip = strand.z * TAU, lean = strand.y * 3.14;
    vec3 q = vec3(cos(a), sin(a) * cos(lean), sin(a) * sin(lean));
    q.xy = mat2(cos(tip), -sin(tip), sin(tip), cos(tip)) * q.xy;
    return q * (0.13 + 0.03 * strand.w);
  }
  vec3 written(float u, vec2 pen) {
    if (strand.x > 3.5) return vec3(uDot, 0.0) + yarn(u);
    float s = (strand.x + strand.y) / 2.0 - 1.0;
    float stray = 1.0 + 1.1 * smoothstep(0.9, 1.0, strand.z);
    float breathe = 1.0 + 0.1 * sin(u * 30.0 - uTime * 0.7);
    float w = 0.185 * stray * breathe;
    float turn = s * 1.5 + 0.6 * sin(u * 41.0 + uTime * 0.25);
    vec3 nib = vec3(0.78 * s, 0.63 * s, 0.75 * sin(turn));
    float weave = 0.2 * sin(u * TAU * 8.0 + 0.6);
    vec3 fuzz = 0.022 * vec3(sin(u * 90.0 + strand.w * 40.0), cos(u * 70.0 + strand.z * 40.0), sin(u * 60.0 + strand.w * 25.0));
    return vec3(pen, weave) + nib * w + fuzz * (0.4 + strand.z);
  }
  vec3 stream(float u) {
    float g = min(strand.x, 3.0), s = strand.y * 2.0 - 1.0, x = (u - 0.5) * 10.0;
    float lane = (1.5 - g) * 0.72;
    float breathe = 0.16 + 0.1 * sin(x * 0.55 + g * 1.7 + uTime * 0.22);
    return vec3(x, lane + s * breathe + 0.13 * sin(x * 0.8 + g * 1.9 + uTime * 0.3), s * 0.42 * cos(x * 0.62 + g * 2.1 + uTime * 0.2) + 0.25 * sin(x * 0.5 + g));
  }
  vec3 screens(float u) {
    float g = min(strand.x, 3.0) - 1.5, a = TAU * (u + strand.w);
    vec2 d = vec2(cos(a), sin(a));
    vec2 q = d * pow(pow(abs(d.x / 1.3), 10.0) + pow(abs(d.y / 0.82), 10.0), -0.1) * (1.0 - 0.09 * strand.y);
    if (strand.z < 0.2) q = vec2(1.24 * d.x, 0.52 + 0.05 * strand.y); // the bar at the top of a window
    return vec3(q + vec2(0.5 * g, -0.3 * g + 0.05 * sin(uTime * 0.6 + g * 1.4)), 0.85 * g + 0.03 * sin(u * 40.0 + strand.w * 30.0));
  }
  float hill(vec2 at) {
    return 0.26 * sin(at.x * 0.9 + at.y * 0.7) + 0.2 * sin(at.x * 1.7 - at.y * 1.1 + 1.0) + 0.07 * sin(at.x * 3.3 + at.y * 2.3)
      + (1.0 - smoothstep(-4.5, -0.5, at.y)) * (0.75 + 0.55 * sin(at.x * 0.8 + 2.0) + 0.2 * sin(at.x * 2.1 + at.y));
  }
  vec3 field(float u) {
    float x = (u - 0.5) * 11.0;
    if (strand.x > 3.5) { // three wires, and a thread that goes down to the ground at each post
      float k = floor(strand.y * 5.0), post = fract(u * 20.0 + 0.5) - 0.5, up = 0.17 * (k + 1.0);
      if (k > 2.5) { up = 0.56 * smoothstep(0.0, 0.045, abs(post)); if (abs(post) < 0.065) x -= post * 0.55; }
      float z = 0.3 + 0.8 * sin(x * 0.45 + 0.5);
      return vec3(x, hill(vec2(x, z)) - 0.6 + up, z + 0.01 * strand.w);
    }
    float row = (strand.x + strand.y) / 4.0, z = mix(2.4, -5.0, row);
    x *= mix(0.75, 1.5, row);
    return vec3(x, hill(vec2(x, z)) - 0.6, z);
  }
  vec3 hourglass(float u) { // straight threads between two rims that are turned against each other
    if (strand.x > 3.5) return 1.2 * yarn(u) + vec3(0.0, 0.85 * cos(uTime * 0.4), 0.0);
    float a = TAU * (strand.x + strand.y) / 4.0 + uTime * 0.12;
    float foot = a - 8.0 * max(0.0, 0.14 - u), head = a + 2.45 + 8.0 * max(0.0, u - 0.86);
    vec3 p = mix(vec3(cos(foot), -1.0, sin(foot)), vec3(cos(head), 1.0, sin(head)), clamp((u - 0.14) / 0.72, 0.0, 1.0));
    return p * vec3(1.15, 1.3, 1.15) * (1.0 + 0.035 * (strand.w - 0.5));
  }
  vec3 knot(float u) { // four strands wound round each other on a loop without an end
    float a = TAU * (u + strand.w), g = min(strand.x, 3.0);
    vec3 out1 = vec3(cos(2.0 * a), sin(2.0 * a), 0.0);
    float turn = g * TAU / 4.0 + 6.0 * a - uTime * 0.7 + 1.1 * (strand.y - 0.5);
    float r = 0.13 + 0.16 * strand.z;
    return 0.56 * (out1 * (2.0 + cos(3.0 * a)) + vec3(0.0, 0.0, 1.2 * sin(3.0 * a))) + r * (cos(turn) * out1 + vec3(0.0, 0.0, sin(turn)));
  }
  vec3 cloth(float u) {
    float g = min(strand.x, 3.0), across = (mod(g, 2.0) + strand.y) * 4.5, lane = floor(across);
    float side = (lane + 0.5 + 0.74 * (fract(across) - 0.5)) / 9.0 - 0.5, along = (u - 0.5) * 1.14;
    float over = 0.055 * cos(3.14159 * ((along + 0.5) * 9.0 - 0.5 + lane));
    vec3 p = g < 1.5 ? vec3(along * 3.8, side * 2.8, over) : vec3(side * 3.8, along * 2.8, -over);
    p.z += 0.26 * sin(p.x * 1.4 + uTime * 0.5) + 0.17 * sin(p.y * 2.0 + p.x * 0.7 - uTime * 0.4);
    return p;
  }
  vec3 ball(float u) {
    if (strand.x > 3.5) return vec3(7.5 * u, -1.08 + 0.16 * u * sin(u * 17.0) + 0.03 * strand.y, 0.5 * sin(u * 8.0) + 0.05 * strand.w); // its loose end
    vec3 axis = strand.x < 0.5 ? vec3(0.58, 0.58, 0.58) : strand.x < 1.5 ? vec3(-0.58, 0.58, -0.58) : strand.x < 2.5 ? vec3(0.8, -0.6, 0.1) : vec3(-0.3, -0.2, 0.93);
    vec3 s = normalize(cross(axis, vec3(0.3, 1.0, 0.2))), t = cross(axis, s);
    float a = TAU * (u * 2.0 + strand.w), d = 0.8 * (2.0 * strand.y - 1.0);
    return (1.05 + 0.07 * strand.z) * (axis * d + sqrt(1.0 - d * d) * (cos(a) * s + sin(a) * t));
  }
  vec3 shape(float k, float u, vec2 pen) {
    if (k < 0.5 || k > 7.5) return written(u, pen) * vec3(uSquash, 1.0, 1.0);
    if (k < 1.5) return stream(u);
    if (k < 2.5) return screens(u);
    if (k < 3.5) return field(u);
    if (k < 4.5) return hourglass(u);
    if (k < 5.5) return knot(u);
    if (k < 6.5) return cloth(u);
    return ball(u);
  }
  vec3 place(float u, vec2 pen) {
    float from = min(floor(uForm), 7.0);
    float e = smoothstep(0.0, 1.0, clamp((uForm - from) * 1.8 - 0.8 * (0.65 * u + 0.35 * strand.w), 0.0, 1.0));
    vec3 p = mix(shape(from, u, pen), shape(from + 1.0, u, pen), e);
    vec2 away = p.xy - uPointer.xy;
    float touch = exp(-dot(away, away) * 5.0) * uPointer.z;
    p += touch * vec3(normalize(away + 1e-4) * (0.1 + 0.25 * strand.z), 0.35 * strand.w);
    return p;
  }
  void main() {
    float u = position.x;
    vec3 p = place(u, path), q = place(u + position.z, ahead);
    vec4 mp = modelViewMatrix * vec4(p, 1.0), mq = modelViewMatrix * vec4(q, 1.0);
    vec4 cp = projectionMatrix * mp, cq = projectionMatrix * mq;
    vec2 dir = (cq.xy / cq.w - cp.xy / cp.w) * vec2(uAspect, 1.0);
    dir = length(dir) > 1e-6 ? normalize(dir) : vec2(1.0, 0.0);
    float focus = uFocus < -0.5 ? 1.0 : mix(0.45, 1.5, step(abs(strand.x - uFocus), 0.1));
    bool fence = strand.x > 3.5 && abs(uForm - 3.0) < 0.5;
    float px = max(uWidth * (fence ? 2.0 : 0.45 + 1.1 * strand.w * strand.w) * focus / -mp.z, 0.8);
    cp.xy += vec2(-dir.y, dir.x) * position.y * px * uPixel * cp.w;
    gl_Position = cp;
    vAlong = strand.x > 3.5 ? 1.0 : u; vBundle = fence ? 3.0 : strand.x; vRand = strand.z;
    // The name is shaded by its own depth, the shapes by how far away each part is.
    float solid = clamp(uForm - 1.0, 0.0, 1.0) * clamp(8.0 - uForm, 0.0, 1.0), depth = mp.z + cameraPosition.z;
    vLift = mix(p.z, 0.3 * depth, solid);
    vNear = fence ? 1.0 : mix(1.0, smoothstep(-3.0, 0.6, depth), solid);
    vTangent = normalize(mq.xyz - mp.xyz); vView = -normalize(mp.xyz);
  }`;

const fragment = /* glsl */`
  uniform float uTime, uBare, uDark, uFocus, uDrawn, uShade, uWash;
  uniform sampler2D uVeil;
  uniform vec2 uPixel;
  varying float vAlong, vBundle, vRand, vLift, vNear;
  varying vec3 vTangent, vView;
  void main() {
    if (vAlong > uDrawn - 0.12 * vRand) discard;
    vec3 light = normalize(vec3(-0.5, 0.75, 0.7)), H = normalize(light + vView);
    float tl = dot(vTangent, light), th = dot(vTangent, H);
    float diffuse = 1.0 - tl * tl, sheen = pow(max(0.0, 1.0 - th * th), 26.0);
    vec3 forest = vec3(0.004, 0.05, 0.03);
    vec3 c = vBundle < 0.5 ? vec3(0.42, 0.78, 0.09) : vBundle < 1.5 ? vec3(0.1, 0.5, 0.12) : vBundle < 2.5 ? vec3(0.02, 0.3, 0.14) : vBundle < 3.5 ? vec3(0.02, 0.15, 0.09) : vec3(0.42, 0.78, 0.09);
    c *= 0.72 + 0.56 * vRand;
    float low = 1.0 - smoothstep(-0.3, 0.12, vLift);
    c = mix(c, forest, low * 0.75 * uShade * (1.0 - 0.5 * uDark));
    c *= mix(1.0, 0.35 + 0.9 * diffuse, 0.4 + 0.6 * uShade);
    c += sheen * vec3(0.55, 0.75, 0.3) * 0.4 * (1.0 - low * uShade);
    if (uFocus > -0.5 && abs(min(vBundle, 3.0) - uFocus) > 0.1) c = mix(c, vec3(0.8, 0.84, 0.76), 0.72);
    c = mix(c, mix(c / max(c.g, 0.02), vec3(0.88, 0.9, 0.84), 0.4), uWash); // lighter, but still green, where text is read on top
    gl_FragColor = vec4(max(c, 0.0), 1.0);
    #include <colorspace_fragment>
    // The colour of the panel shows through behind text and far away.
    gl_FragColor *= mix(texture2D(uVeil, gl_FragCoord.xy * uPixel * 0.5).r, 1.0, smoothstep(0.7, 1.0, uBare)) * (0.25 + 0.75 * vNear);
  }`;

export function createStrands(canvas, { small }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const count = small ? 360 : 640;
  const steps = small ? 340 : 440;

  const geometry = new THREE.InstancedBufferGeometry();
  const pen = signature(steps + 2);
  const strip = new Float32Array((steps + 1) * 6);
  const path = new Float32Array((steps + 1) * 4);
  const ahead = new Float32Array((steps + 1) * 4);
  const index = [];
  for (let i = 0; i <= steps; i += 1) {
    strip.set([i / steps, -0.5, 1 / steps, i / steps, 0.5, 1 / steps], i * 6);
    const here = [pen[i * 2], pen[i * 2 + 1]];
    const next = [pen[i * 2 + 2], pen[i * 2 + 3]];
    path.set([...here, ...here], i * 4);
    ahead.set([...next, ...next], i * 4);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(strip, 3));
  geometry.setAttribute('path', new THREE.BufferAttribute(path, 2));
  geometry.setAttribute('ahead', new THREE.BufferAttribute(ahead, 2));
  geometry.setIndex(index);
  const strand = new Float32Array(count * 4);
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const dots = Math.round(count * 0.035);
  // Shuffled, so that drawing only the first part thins every bundle evenly.
  for (let i = 0; i < count; i += 1) strand.set([i < dots ? 4 : i % 4, random(), random(), random()], i * 4);
  geometry.setAttribute('strand', new THREE.InstancedBufferAttribute(strand, 4));
  geometry.instanceCount = count;

  const veiled = new THREE.DataTexture(new Uint8Array(columns * rows).fill(255), columns, rows, THREE.RedFormat);
  veiled.minFilter = veiled.magFilter = THREE.LinearFilter;
  veiled.unpackAlignment = 1;
  veiled.needsUpdate = true;
  const uniforms = {
    uTime: { value: 0 }, uForm: { value: 0 }, uBare: { value: 0 }, uWidth: { value: 9 }, uAspect: { value: 1 }, uPixel: { value: new THREE.Vector2() },
    uFocus: { value: -1 }, uDark: { value: 0 }, uShade: { value: 1 }, uDrawn: { value: 2 }, uSquash: { value: 1 }, uWash: { value: 0 },
    uDot: { value: new THREE.Vector2(...dotAt) }, uPointer: { value: new THREE.Vector3() }, uVeil: { value: veiled },
  };
  const threads = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, side: THREE.DoubleSide }));
  threads.frustumCulled = false;
  scene.add(threads);

  let width = 0;
  let height = 0;
  let ratio = 1;
  let light = false;
  const ray = new THREE.Vector3();
  return {
    renderer,
    resize(w, h) {
      if (!w || !h) return;
      width = w; height = h;
      ratio = light ? 1 : Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      uniforms.uAspect.value = w / h;
      uniforms.uPixel.value.set(2 / (w * ratio), 2 / (h * ratio));
    },
    // boxes: where the text is on the screen (veil.js)
    clear(boxes) {
      veil(veiled.image.data, columns, rows, boxes, width, height);
      veiled.needsUpdate = true;
    },
    // pose: form, distance, x, y (share of the screen), tilt, turn, roll, focus, dark, squash, wash (0..1, towards a light tint), bare
    // pointer: where the mouse is on screen (-1..1) and how strongly it parts the threads
    render(time, pose, drawn = 2, pointer = { x: 0, y: 0, strength: 0 }) {
      uniforms.uTime.value = time;
      uniforms.uDrawn.value = drawn;
      uniforms.uForm.value = pose.form;
      uniforms.uBare.value = pose.bare;
      uniforms.uFocus.value = pose.focus;
      uniforms.uDark.value = pose.dark;
      uniforms.uShade.value = pose.shade;
      uniforms.uSquash.value = pose.squash;
      uniforms.uWash.value = pose.wash;
      uniforms.uWidth.value = pose.thread * ratio;
      threads.rotation.set(pose.tilt, pose.turn, pose.roll);
      threads.updateMatrixWorld();
      camera.position.z = pose.distance;
      camera.setViewOffset(width, height, -pose.x * width, pose.y * height, width, height);
      camera.updateMatrixWorld();
      ray.set(pointer.x, pointer.y, 0).unproject(camera).sub(camera.position);
      ray.multiplyScalar(-camera.position.z / ray.z).add(camera.position);
      threads.worldToLocal(ray);
      uniforms.uPointer.value.set(ray.x, ray.y, pointer.strength);
      renderer.render(scene, camera);
    },
    lighten() {
      light = true;
      geometry.instanceCount = Math.round(count * 0.6);
      this.resize(width, height);
    },
    dispose() {
      geometry.dispose();
      threads.material.dispose();
      veiled.dispose();
      renderer.dispose();
    },
  };
}
