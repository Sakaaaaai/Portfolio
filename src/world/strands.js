import { dotAt, signature } from './signature';
import { veil } from './veil';

const columns = 64;
const rows = 40;
const near = 0.1;
const far = 60;
const f = 1 / Math.tan((15 * Math.PI) / 180);

// Four bundles of thread (work, research, education, experience) write one name. The same threads then run behind
// the whole page and make one shape after another; `uForm` says which: 0 the name, 1 four calm streams, 2 screens,
// 3 hills with an electric fence, 4 an hourglass, 5 an endless knot, 6 woven cloth, 7 a ball of yarn, 8 the name again.
const vertex = /* glsl */`#version 300 es
  layout(location = 0) in vec3 position;
  layout(location = 1) in vec2 path; // the pen stroke here
  layout(location = 2) in vec2 ahead; // one step further on
  layout(location = 3) in vec4 strand; // bundle 0-3 (4: the dot of the i), place across the bundle 0..1, two random numbers
  uniform mat4 uModelView, uProjection;
  uniform float uTime, uForm, uWidth, uAspect, uFocus, uSquash, uSolid, uCamZ, uDrawn;
  uniform vec2 uPixel, uDot;
  uniform vec3 uPointer;
  out float vBundle, vRand, vLift, vNear;
  out vec3 vTangent, vView;
  const float TAU = 6.2831853;

  vec3 yarn(float u) { // a small ball
    float a = u * TAU * 3.0 + strand.w * TAU, tip = strand.z * TAU, lean = strand.y * 3.14;
    vec3 q = vec3(cos(a), sin(a) * cos(lean), sin(a) * sin(lean));
    float ct = cos(tip), st = sin(tip);
    q.xy = vec2(ct * q.x - st * q.y, st * q.x + ct * q.y);
    return q * (0.13 + 0.03 * strand.w);
  }
  vec3 written(float u, vec2 pen) {
    if (strand.x > 3.5) return vec3(uDot, 0.0) + yarn(u);
    float s = (strand.x + strand.y) * 0.5 - 1.0;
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
    float row = (strand.x + strand.y) * 0.25, z = mix(2.4, -5.0, row);
    x *= mix(0.75, 1.5, row);
    return vec3(x, hill(vec2(x, z)) - 0.6, z);
  }
  vec3 hourglass(float u) { // straight threads between two rims that are turned against each other
    if (strand.x > 3.5) return 1.2 * yarn(u) + vec3(0.0, 0.85 * cos(uTime * 0.4), 0.0);
    float a = TAU * (strand.x + strand.y) * 0.25 + uTime * 0.12;
    float foot = a - 8.0 * max(0.0, 0.14 - u), head = a + 2.45 + 8.0 * max(0.0, u - 0.86);
    vec3 p = mix(vec3(cos(foot), -1.0, sin(foot)), vec3(cos(head), 1.0, sin(head)), clamp((u - 0.14) / 0.72, 0.0, 1.0));
    return p * vec3(1.15, 1.3, 1.15) * (1.0 + 0.035 * (strand.w - 0.5));
  }
  vec3 knot(float u) { // four strands wound round each other on a loop without an end
    float a = TAU * (u + strand.w), g = min(strand.x, 3.0);
    vec3 out1 = vec3(cos(2.0 * a), sin(2.0 * a), 0.0);
    float turn = g * TAU * 0.25 + 6.0 * a - uTime * 0.7 + 1.1 * (strand.y - 0.5);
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
    float t = (uForm - from) * 1.8 - 0.8 * (0.65 * u + 0.35 * strand.w);
    // Avoid evaluating the second shape when resting on a whole form.
    vec3 p = t <= 0.0 ? shape(from, u, pen) : t >= 1.0 ? shape(from + 1.0, u, pen) : mix(shape(from, u, pen), shape(from + 1.0, u, pen), smoothstep(0.0, 1.0, t));
    if (uPointer.z > 0.0001) {
      vec2 away = p.xy - uPointer.xy;
      float touch = exp(-dot(away, away) * 5.0) * uPointer.z;
      p += touch * vec3(normalize(away + 1e-4) * (0.1 + 0.25 * strand.z), 0.35 * strand.w);
    }
    return p;
  }
  void main() {
    float u = position.x;
    vec3 p = place(u, path), q = place(u + position.z, ahead);
    vec4 mp = uModelView * vec4(p, 1.0), mq = uModelView * vec4(q, 1.0);
    vec4 cp = uProjection * mp, cq = uProjection * mq;
    vec2 dir = (cq.xy / cq.w - cp.xy / cp.w) * vec2(uAspect, 1.0);
    dir = length(dir) > 1e-6 ? normalize(dir) : vec2(1.0, 0.0);
    float focus = uFocus < -0.5 ? 1.0 : mix(0.45, 1.5, step(abs(strand.x - uFocus), 0.1));
    bool fence = strand.x > 3.5 && abs(uForm - 3.0) < 0.5;
    float along = strand.x > 3.5 ? 1.0 : u;
    // Collapse un-written segments in the vertex shader so the fragment shader stays discard-free (enables early-Z).
    float visible = step(along, uDrawn - 0.12 * strand.z);
    float px = visible * max(uWidth * (fence ? 2.0 : 0.45 + 1.1 * strand.w * strand.w) * focus / -mp.z, 0.8);
    cp.xy += vec2(-dir.y, dir.x) * position.y * px * uPixel * cp.w;
    gl_Position = cp;
    vBundle = fence ? 3.0 : strand.x; vRand = strand.z;
    // The name is shaded by its own depth, the shapes by how far away each part is.
    float depth = mp.z + uCamZ;
    vLift = mix(p.z, 0.3 * depth, uSolid);
    vNear = fence ? 1.0 : mix(1.0, smoothstep(-3.0, 0.6, depth), uSolid);
    vTangent = normalize(mq.xyz - mp.xyz); vView = -normalize(mp.xyz);
  }`;

const fragment = /* glsl */`#version 300 es
  precision highp float;
  uniform float uBareMix, uDark, uFocus, uShade, uWash;
  uniform sampler2D uVeil;
  uniform vec2 uPixel;
  in float vBundle, vRand, vLift, vNear;
  in vec3 vTangent, vView;
  out vec4 fragColor;
  const vec3 LIGHT = vec3(-0.437595, 0.656392, 0.612633);
  void main() {
    vec3 H = normalize(LIGHT + vView);
    float tl = dot(vTangent, LIGHT), th = dot(vTangent, H);
    float diffuse = 1.0 - tl * tl;
    float s = max(0.0, 1.0 - th * th), s2 = s * s, s4 = s2 * s2, s8 = s4 * s4;
    float sheen = s8 * s8 * s8 * s2; // s^26 without pow()
    vec3 forest = vec3(0.004, 0.05, 0.03);
    vec3 c = vBundle < 0.5 ? vec3(0.42, 0.78, 0.09) : vBundle < 1.5 ? vec3(0.1, 0.5, 0.12) : vBundle < 2.5 ? vec3(0.02, 0.3, 0.14) : vBundle < 3.5 ? vec3(0.02, 0.15, 0.09) : vec3(0.42, 0.78, 0.09);
    c *= 0.72 + 0.56 * vRand;
    float low = 1.0 - smoothstep(-0.3, 0.12, vLift);
    c = mix(c, forest, low * 0.75 * uShade * (1.0 - 0.5 * uDark));
    c *= mix(1.0, 0.35 + 0.9 * diffuse, 0.4 + 0.6 * uShade);
    c += sheen * vec3(0.55, 0.75, 0.3) * 0.4 * (1.0 - low * uShade);
    if (uFocus > -0.5 && abs(min(vBundle, 3.0) - uFocus) > 0.1) c = mix(c, vec3(0.8, 0.84, 0.76), 0.72);
    c = mix(c, mix(c / max(c.g, 0.02), vec3(0.88, 0.9, 0.84), 0.4), uWash); // lighter, but still green, where text is read on top
    c = max(c, 0.0);
    vec3 srgb = mix(pow(c, vec3(0.41666)) * 1.055 - 0.055, c * 12.92, step(c, vec3(0.0031308)));
    // The colour of the panel shows through behind text and far away.
    float alpha = mix(texture(uVeil, gl_FragCoord.xy * uPixel * 0.5).r, 1.0, uBareMix) * (0.25 + 0.75 * vNear);
    fragColor = vec4(srgb * alpha, alpha);
  }`;

const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createStrands(canvas, { small }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');

  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  const count = small ? 360 : 640;
  const steps = small ? 340 : 440; // with fewer, the posts of the fence split in two
  const indexCount = steps * 6;
  let instanceCount = count;

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const pen = signature(steps + 2);
  const strip = new Float32Array((steps + 1) * 6);
  const path = new Float32Array((steps + 1) * 4);
  const ahead = new Float32Array((steps + 1) * 4);
  const index = new Uint16Array(indexCount);
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const du = 1 / steps;
    const p6 = i * 6;
    strip[p6] = u; strip[p6 + 1] = -0.5; strip[p6 + 2] = du;
    strip[p6 + 3] = u; strip[p6 + 4] = 0.5; strip[p6 + 5] = du;
    const hx = pen[i * 2], hy = pen[i * 2 + 1];
    const nx = pen[i * 2 + 2], ny = pen[i * 2 + 3];
    const p4 = i * 4;
    path[p4] = hx; path[p4 + 1] = hy; path[p4 + 2] = hx; path[p4 + 3] = hy;
    ahead[p4] = nx; ahead[p4 + 1] = ny; ahead[p4 + 2] = nx; ahead[p4 + 3] = ny;
    if (i < steps) {
      const k = i * 6, v = i * 2;
      index[k] = v; index[k + 1] = v + 1; index[k + 2] = v + 2;
      index[k + 3] = v + 2; index[k + 4] = v + 1; index[k + 5] = v + 3;
    }
  }

  const buffers = [];
  const bindAttr = (loc, data, size, divisor = 0) => {
    const buf = gl.createBuffer();
    buffers.push(buf);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    if (divisor) gl.vertexAttribDivisor(loc, divisor);
  };
  bindAttr(0, strip, 3);
  bindAttr(1, path, 2);
  bindAttr(2, ahead, 2);

  const strand = new Float32Array(count * 4);
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const dots = Math.round(count * 0.035);
  // Shuffled, so that drawing only the first part thins every bundle evenly.
  for (let i = 0; i < count; i += 1) {
    const p4 = i * 4;
    strand[p4] = i < dots ? 4 : i % 4;
    strand[p4 + 1] = random();
    strand[p4 + 2] = random();
    strand[p4 + 3] = random();
  }
  bindAttr(3, strand, 4, 1);

  const ibo = gl.createBuffer();
  buffers.push(ibo);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);

  const veilData = new Uint8Array(columns * rows).fill(255);
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, columns, rows, 0, gl.RED, gl.UNSIGNED_BYTE, veilData);

  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.disable(gl.BLEND);
  gl.disable(gl.CULL_FACE);

  const mv = new Float32Array(16);
  mv[15] = 1;
  const proj = new Float32Array(16);
  proj[5] = f;
  proj[10] = -(far + near) / (far - near);
  proj[11] = -1;
  proj[14] = -(2 * far * near) / (far - near);

  let u = null;
  let width = 0;
  let height = 0;
  let aspect = 1;
  let ratio = 1;
  let light = false;
  let veilDirty = false;

  // False while the shaders are still being prepared; throws if they cannot be.
  const ready = () => {
    if (u) return true;
    if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('shader link failed');
    gl.useProgram(program);
    const loc = name => gl.getUniformLocation(program, name);
    u = {
      mv: loc('uModelView'), proj: loc('uProjection'), time: loc('uTime'), form: loc('uForm'),
      width: loc('uWidth'), aspect: loc('uAspect'), focus: loc('uFocus'), squash: loc('uSquash'),
      solid: loc('uSolid'), camZ: loc('uCamZ'), pixel: loc('uPixel'), dot: loc('uDot'),
      pointer: loc('uPointer'), bareMix: loc('uBareMix'), dark: loc('uDark'), drawn: loc('uDrawn'),
      shade: loc('uShade'), wash: loc('uWash'), veil: loc('uVeil'),
    };
    gl.uniform2f(u.dot, dotAt[0], dotAt[1]);
    gl.uniform1i(u.veil, 0);
    if (width && height) {
      gl.uniform1f(u.aspect, aspect);
      gl.uniform2f(u.pixel, 2 / (width * ratio), 2 / (height * ratio));
    }
    return true;
  };

  return {
    ready,
    resize(w, h) {
      if (!w || !h) return;
      width = w; height = h;
      aspect = w / h;
      ratio = light ? 1 : Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
      const pw = Math.round(w * ratio);
      const ph = Math.round(h * ratio);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
      proj[0] = f / aspect;
      if (u) {
        gl.uniform1f(u.aspect, aspect);
        gl.uniform2f(u.pixel, 2 / (w * ratio), 2 / (h * ratio));
      }
    },
    // boxes: where the text is on the page (veil.js)
    clear(boxes, scrollY = 0) {
      veil(veilData, columns, rows, boxes, width, height, scrollY);
      veilDirty = true;
    },
    // pose: form, distance, x, y (share of the screen), tilt, turn, roll, focus, dark, squash, wash (0..1, towards a light tint), bare
    // pointer: where the mouse is on screen (-1..1) and how strongly it parts the threads
    render(time, pose, drawn = 2, pointer = { x: 0, y: 0, strength: 0 }) {
      if (veilDirty) {
        veilDirty = false;
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, columns, rows, gl.RED, gl.UNSIGNED_BYTE, veilData);
      }
      // Euler XYZ rotation matrix, from tilt, turn and roll.
      const a = Math.cos(pose.tilt), b = Math.sin(pose.tilt);
      const c = Math.cos(pose.turn), d = Math.sin(pose.turn);
      const e = Math.cos(pose.roll), g = Math.sin(pose.roll);
      const ae = a * e, af = a * g, be = b * e, bf = b * g;
      mv[0] = c * e; mv[1] = af + be * d; mv[2] = bf - ae * d;
      mv[4] = -c * g; mv[5] = ae - bf * d; mv[6] = be + af * d;
      mv[8] = d; mv[9] = -b * c; mv[10] = a * c;
      mv[14] = -pose.distance;

      proj[8] = -2 * pose.x;
      proj[9] = -2 * pose.y;

      let px = 0, py = 0;
      if (pointer.strength > 0.0001) {
        const vx = ((pointer.x - 2 * pose.x) * pose.distance * aspect) / f;
        const vy = ((pointer.y - 2 * pose.y) * pose.distance) / f;
        px = mv[0] * vx + mv[1] * vy;
        py = mv[4] * vx + mv[5] * vy;
      }

      const solid = Math.min(1, Math.max(0, pose.form - 1)) * Math.min(1, Math.max(0, 8 - pose.form));
      gl.uniformMatrix4fv(u.mv, false, mv);
      gl.uniformMatrix4fv(u.proj, false, proj);
      gl.uniform1f(u.time, time);
      gl.uniform1f(u.form, pose.form);
      gl.uniform1f(u.width, pose.thread * ratio);
      gl.uniform1f(u.focus, pose.focus);
      gl.uniform1f(u.squash, pose.squash);
      gl.uniform1f(u.solid, solid);
      gl.uniform1f(u.camZ, pose.distance);
      gl.uniform3f(u.pointer, px, py, pointer.strength);
      gl.uniform1f(u.bareMix, smoothstep(0.7, 1, pose.bare));
      gl.uniform1f(u.dark, pose.dark);
      gl.uniform1f(u.drawn, drawn);
      gl.uniform1f(u.shade, pose.shade);
      gl.uniform1f(u.wash, pose.wash);

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElementsInstanced(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0, instanceCount);
    },
    lighten() {
      light = true;
      instanceCount = Math.round(count * 0.6);
      this.resize(width, height);
    },
    dispose() {
      gl.deleteVertexArray(vao);
      buffers.forEach(buf => gl.deleteBuffer(buf));
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
