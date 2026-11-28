import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function createHeroScene(host, initialMotion, onLost) {
  const getPixelRatio = () => Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.25 : 1.5);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(getPixelRatio());
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, .1, 40);
  camera.position.set(0, .6, 9.3);
  camera.lookAt(0, 0, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture;
  room.dispose(); pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x254b35, 2.5));
  const key = new THREE.DirectionalLight(0xffffff, 4); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc8ff9f, 3); rim.position.set(4, 1, -3); scene.add(rim);
  const assembly = new THREE.Group(); scene.add(assembly);
  const material = (color, metalness = .25) => new THREE.MeshPhysicalMaterial({ color, metalness, roughness: .2, clearcoat: 1, clearcoatRoughness: .12 });
  const forest = material(0x15573e);
  const mint = material(0x9fd18d);
  const pearl = material(0xe2efe6, .4);
  const lime = material(0xc4f28d);
  const mesh = (geometry, mat, parent = assembly) => { const object = new THREE.Mesh(geometry, mat); parent.add(object); return object; };
  // All three branches are physically connected to the same stable foundation.
  const base = mesh(new THREE.CylinderGeometry(2.24, 2.24, .3, 64), forest); base.position.y = -1.48;
  const baseTop = mesh(new THREE.CylinderGeometry(2.12, 2.12, .045, 64), mint); baseTop.position.y = -1.305;
  const rimRing = mesh(new THREE.TorusGeometry(2.15, .025, 10, 64), lime); rimRing.rotation.x = Math.PI / 2; rimRing.position.y = -1.27;
  const root = mesh(new THREE.SphereGeometry(.25, 20, 16), lime); root.position.set(0, -1.17, .15);
  const endpoints = [new THREE.Vector3(-1.5, .65, 0), new THREE.Vector3(0, 1.35, -.3), new THREE.Vector3(1.5, .65, 0)];
  const curves = endpoints.map(end => new THREE.CubicBezierCurve3(new THREE.Vector3(0, -1.16, .15), new THREE.Vector3(end.x * .12, -.25, .15), new THREE.Vector3(end.x, .05, end.z), end));
  curves.forEach(curve => mesh(new THREE.TubeGeometry(curve, 32, .065, 10, false), pearl));
  const forms = endpoints.map(end => { const group = new THREE.Group(); group.position.copy(end); assembly.add(group); return group; });
  // Education: an open book. Web: modular cube. Physical AI: a sensing core.
  const pageGeo = new THREE.BoxGeometry(.42, .64, .1);
  const coverGeo = new THREE.BoxGeometry(.44, .67, .035);
  for (const direction of [-1, 1]) {
    const page = mesh(pageGeo, mint, forms[0]); page.position.x = direction * .22; page.rotation.y = direction * -.25;
    const cover = mesh(coverGeo, forest, forms[0]); cover.position.set(direction * .22, 0, -.075); cover.rotation.y = direction * -.25;
  }
  const spine = mesh(new THREE.CylinderGeometry(.035, .035, .67, 12), forest, forms[0]); spine.position.z = .02;
  // Web: a browser window whose UI blocks float forward in layers.
  const browser = new THREE.Group(); browser.position.y = .36; forms[1].add(browser);
  mesh(new RoundedBoxGeometry(1.12, .8, .07, 3, .05), pearl, browser);
  const toolbar = mesh(new RoundedBoxGeometry(1.12, .15, .08, 3, .04), forest, browser); toolbar.position.y = .325;
  const dotGeo = new THREE.SphereGeometry(.026, 10, 8);
  [lime, mint, pearl].forEach((mat, i) => { const dot = mesh(dotGeo, mat, browser); dot.position.set(-.48 + i * .07, .325, .05); });
  const address = mesh(new RoundedBoxGeometry(.6, .06, .02, 2, .01), mint, browser); address.position.set(.1, .325, .045);
  const heroCardGeo = new RoundedBoxGeometry(.92, .17, .04, 2, .015);
  const smallCardGeo = new RoundedBoxGeometry(.28, .24, .04, 2, .015);
  const uiBlock = (geo, x, y, z, mat) => { const block = mesh(geo, mat, browser); block.position.set(x, y, z); return block; };
  const uiLayers = [
    uiBlock(heroCardGeo, 0, .13, .07, forest),
    uiBlock(smallCardGeo, -.32, -.14, .13, mint),
    uiBlock(smallCardGeo, 0, -.14, .13, lime),
    uiBlock(smallCardGeo, .32, -.14, .13, mint),
  ];
  const heading = mesh(new RoundedBoxGeometry(.4, .04, .02, 2, .01), lime, browser); heading.position.set(-.18, .15, .1);
  const subline = mesh(new RoundedBoxGeometry(.26, .03, .02, 2, .01), mint, browser); subline.position.set(-.25, .09, .1);
  // Physical AI: an articulated robot arm with a glowing sensor at the gripper.
  forms[2].scale.setScalar(1.3);
  const armBase = mesh(new THREE.CylinderGeometry(.24, .28, .1, 32), forest, forms[2]); armBase.position.y = .05;
  const turret = new THREE.Group(); turret.position.y = .1; forms[2].add(turret);
  mesh(new THREE.CylinderGeometry(.15, .17, .12, 24), pearl, turret).position.y = .06;
  const shoulder = new THREE.Group(); shoulder.position.y = .18; turret.add(shoulder);
  mesh(new THREE.SphereGeometry(.1, 16, 12), lime, shoulder);
  const upper = mesh(new RoundedBoxGeometry(.16, .5, .16, 3, .05), forest, shoulder); upper.position.y = .25;
  const elbow = new THREE.Group(); elbow.position.y = .5; shoulder.add(elbow);
  const elbowJoint = mesh(new THREE.CylinderGeometry(.1, .1, .2, 20), lime, elbow); elbowJoint.rotation.x = Math.PI / 2;
  const fore = mesh(new RoundedBoxGeometry(.13, .4, .13, 3, .045), mint, elbow); fore.position.y = .2;
  const wrist = new THREE.Group(); wrist.position.y = .4; elbow.add(wrist);
  mesh(new THREE.SphereGeometry(.07, 14, 10), forest, wrist);
  const fingerGeo = new RoundedBoxGeometry(.035, .14, .06, 2, .012);
  const fingers = [-1, 1].map(side => { const finger = mesh(fingerGeo, forest, wrist); finger.position.set(side * .05, .1, 0); return finger; });
  const sensorMat = new THREE.MeshStandardMaterial({ color: 0xc4f28d, emissive: 0x8fe05a, emissiveIntensity: 1.6 });
  const sensor = mesh(new THREE.SphereGeometry(.04, 14, 10), sensorMat, wrist); sensor.position.set(0, .04, .07);
  const signalGeo = new THREE.SphereGeometry(.085, 12, 10);
  const signals = curves.map(curve => ({ curve, ball: mesh(signalGeo, lime) }));
  const labels = [...host.parentElement.querySelectorAll('.foundation-label')];
  const labelPosition = new THREE.Vector3();
  const labelOffsets = [.83, 1.05, 1.7];
  const lastLabelCoords = labels.map(() => [NaN, NaN]);
  const pointer = { x: 0, y: 0 };
  const MIN_FRAME_MS = 15; // Cap at ~60fps on 120Hz displays without dropping 60Hz frames.
  let hostWidth = 0, hostHeight = 0, hostRect = null, needsResize = false;
  let motion = initialMotion, visible = true, disposed = false, frame = 0, last = 0, time = .8;
  const pose = () => {
    assembly.rotation.x += ((.17 + pointer.y * .12) - assembly.rotation.x) * .055;
    assembly.rotation.y += ((Math.sin(time * .28) * .12 + pointer.x * .22) - assembly.rotation.y) * .055;
    forms[0].rotation.y = Math.sin(time * .6) * .35;
    forms[1].rotation.set(Math.sin(time * .5) * .06, Math.sin(time * .45) * .4, 0);
    for (let i = 0; i < uiLayers.length; i++) {
      uiLayers[i].position.z = .07 + (i ? .06 : 0) + Math.max(0, Math.sin(time * 1.4 - i * .7)) * .08;
    }
    turret.rotation.y = -.6 + Math.sin(time * .5) * .7;
    shoulder.rotation.z = .5 + Math.sin(time * .8) * .2;
    elbow.rotation.z = -1.25 + Math.sin(time * .8 + .9) * .3;
    wrist.rotation.z = .4 + Math.sin(time * .8 + 1.6) * .3;
    const grip = .035 + Math.abs(Math.sin(time * .8)) * .03;
    fingers[0].position.x = -grip;
    fingers[1].position.x = grip;
    for (let i = 0; i < signals.length; i++) {
      signals[i].curve.getPoint((time * .27 + i * .22) % 1, signals[i].ball.position);
    }
    assembly.updateMatrix();
    assembly.matrixWorld.copy(assembly.matrix);
    if (hostWidth && hostHeight) {
      for (let i = 0; i < endpoints.length; i++) {
        const label = labels[i];
        if (!label) continue;
        labelPosition.copy(endpoints[i]);
        labelPosition.y += labelOffsets[i];
        assembly.localToWorld(labelPosition);
        labelPosition.project(camera);
        const x = Math.round((labelPosition.x * .5 + .5) * hostWidth * 2) / 2;
        const y = Math.round((-labelPosition.y * .5 + .5) * hostHeight * 2) / 2;
        if (x !== lastLabelCoords[i][0] || y !== lastLabelCoords[i][1]) {
          lastLabelCoords[i][0] = x;
          lastLabelCoords[i][1] = y;
          label.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
        }
      }
    }
  };
  const draw = () => { pose(); renderer.render(scene, camera); };
  const tick = now => {
    frame = 0;
    if (disposed || !motion || !visible || document.hidden) return;
    if (last && now - last < MIN_FRAME_MS) {
      frame = requestAnimationFrame(tick);
      return;
    }
    time += last ? Math.min((now - last) / 1000, .04) : 0;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    if (!disposed && motion && visible && !document.hidden) frame = requestAnimationFrame(tick);
  };
  const resize = () => {
    hostRect = null;
    if (!visible) { needsResize = true; return; }
    needsResize = false;
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    hostWidth = width;
    hostHeight = height;
    renderer.setPixelRatio(getPixelRatio());
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  };
  const invalidateRect = () => { hostRect = null; };
  const observer = new ResizeObserver(resize); observer.observe(host);
  const intersection = new IntersectionObserver(entries => {
    const nextVisible = Boolean(entries[0]?.isIntersecting);
    if (nextVisible === visible) return;
    visible = nextVisible;
    if (visible && needsResize) resize();
    sync();
  });
  intersection.observe(host);
  const enter = () => { if (motion) hostRect = host.getBoundingClientRect(); };
  const move = e => {
    if (!motion) return;
    const box = hostRect || (hostRect = host.getBoundingClientRect());
    if (!box.width || !box.height) return;
    pointer.x = (e.clientX - box.left) / box.width * 2 - 1;
    pointer.y = (e.clientY - box.top) / box.height * 2 - 1;
  };
  const leave = () => { pointer.x = 0; pointer.y = 0; hostRect = null; };
  const lost = e => { e.preventDefault(); motion = false; sync(); onLost(); };
  host.addEventListener('pointerenter', enter, { passive: true });
  host.addEventListener('pointermove', move, { passive: true });
  host.addEventListener('pointerleave', leave, { passive: true });
  window.addEventListener('scroll', invalidateRect, { passive: true });
  renderer.domElement.addEventListener('webglcontextlost', lost);
  document.addEventListener('visibilitychange', sync);
  resize(); sync();
  return {
    setMotion(value) { motion = value; sync(); },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('scroll', invalidateRect);
      host.removeEventListener('pointerenter', enter);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      const geometries = new Set();
      const materials = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach(m => materials.add(m));
          else materials.add(object.material);
        }
      });
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      environment.texture?.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}

