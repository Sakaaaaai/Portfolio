import * as THREE from 'three';
import { dotAt, signature } from './signature';

// Four bundles of thread (work, research, education, experience) write one name.
// `untie` lets the writing go into four calm streams.
const vertex = /* glsl */`
  attribute vec2 path, ahead; // the pen stroke here, and one step further on
  attribute vec4 strand; // bundle 0-3 (4: the dot of the i), place across the bundle 0..1, two random numbers
  uniform float uTime, uUntie, uWidth, uAspect, uFocus, uSquash;
  uniform vec2 uPixel, uDot;
  uniform vec3 uPointer;
  varying float vAlong, vBundle, vRand, vLift;
  varying vec3 vTangent, vView;
  const float TAU = 6.2831853;

  vec3 written(float u, vec2 pen) {
    if (strand.x > 3.5) { // a small ball of yarn
      float a = u * TAU * 3.0 + strand.w * TAU, tip = strand.z * TAU, lean = strand.y * 3.14;
      vec3 q = vec3(cos(a), sin(a) * cos(lean), sin(a) * sin(lean));
      q.xy = mat2(cos(tip), -sin(tip), sin(tip), cos(tip)) * q.xy;
      return vec3(uDot, 0.0) + q * (0.13 + 0.03 * strand.w);
    }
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
  vec3 place(float u, vec2 pen) {
    float e = smoothstep(0.0, 1.0, clamp(uUntie * 1.8 - 0.8 * (0.65 * u + 0.35 * strand.w), 0.0, 1.0));
    vec3 p = written(u, pen);
    p.x *= uSquash;
    p = mix(p, stream(u), e);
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
    float px = max(uWidth * (0.45 + 1.1 * strand.w * strand.w) * focus / -mp.z, 0.8);
    cp.xy += vec2(-dir.y, dir.x) * position.y * px * uPixel * cp.w;
    gl_Position = cp;
    vAlong = strand.x > 3.5 ? 1.0 : u; vBundle = strand.x; vRand = strand.z; vLift = p.z;
    vTangent = normalize(mq.xyz - mp.xyz); vView = -normalize(mp.xyz);
  }`;

const fragment = /* glsl */`
  uniform float uTime, uDark, uFocus, uDrawn, uShade, uWash;
  varying float vAlong, vBundle, vRand, vLift;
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

  const uniforms = {
    uTime: { value: 0 }, uUntie: { value: 0 }, uWidth: { value: 9 }, uAspect: { value: 1 }, uPixel: { value: new THREE.Vector2() },
    uFocus: { value: -1 }, uDark: { value: 0 }, uShade: { value: 1 }, uDrawn: { value: 2 }, uSquash: { value: 1 }, uWash: { value: 0 },
    uDot: { value: new THREE.Vector2(...dotAt) }, uPointer: { value: new THREE.Vector3() },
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
    // pose: untie, distance, x, y (share of the screen), tilt, turn, roll, focus, dark, squash, wash (0..1, towards a light tint)
    // pointer: where the mouse is on screen (-1..1) and how strongly it parts the threads
    render(time, pose, drawn = 2, pointer = { x: 0, y: 0, strength: 0 }) {
      uniforms.uTime.value = time;
      uniforms.uDrawn.value = drawn;
      uniforms.uUntie.value = pose.untie;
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
      renderer.dispose();
    },
  };
}
