import { useEffect, useRef } from 'react';
import { finale, loosening, opening, poseAt, poseKeys, shapes, streams, written } from '../world/poses';

const slow = 26; // ms per frame
const writing = 2600; // ms to write the name
const idleStep = 30; // ms to wait before the next frame while nobody scrolls: about 30 a second

// Every line of text that lies on the threads, in px of the page: [left, top, right, bottom, strength of the threads behind it].
function textBoxes(reduce) {
  const boxes = [];
  const range = document.createRange();
  const scrollY = window.scrollY;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rises = new Map();
  document.querySelectorAll('.statement, .panel, .contact').forEach(part => {
    const nodes = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) {
      const element = nodes.currentNode.parentElement;
      if (!nodes.currentNode.data.trim() || element.closest('.visually-hidden')) continue;
      range.selectNodeContents(nodes.currentNode);
      const rise = element.closest('.rise');
      let lower = 0;
      if (rise && !reduce) {
        if (!rises.has(rise)) rises.set(rise, new DOMMatrixReadOnly(getComputedStyle(rise).transform).f); // how far it still has to rise
        lower = rises.get(rise);
      }
      const top = scrollY - lower;
      for (const box of range.getClientRects()) boxes.push([box.left, box.top + top, box.right, box.bottom + top, box.height > 90 ? 0.2 : 0.05]);
    }
    // Below its heading a panel is for reading: quieter between the texts as well.
    const heading = part.querySelector('.heading')?.getBoundingClientRect();
    if (heading) boxes.push([0, heading.bottom + scrollY, vw, part.getBoundingClientRect().bottom + scrollY - vh * 0.2, 0.32]);
  });
  return boxes;
}

export default function Strands({ paused, focus, motion, onFail }) {
  const ref = useRef(null);
  const live = useRef({});
  const wakeRef = useRef(null);
  const failed = motion === 'none';
  live.current = { paused, focus, still: motion === 'still', onFail };

  useEffect(() => { wakeRef.current?.(true); }, [paused, focus, motion]);

  useEffect(() => {
    const canvas = ref.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const words = [...document.querySelectorAll('.statement [data-word]')];
    const statementEl = words[0]?.closest('.statement');
    const at = id => document.getElementById(id);
    let threads = null;
    let frame = 0;
    let timer = 0;
    let measureFrame = 0;
    let gone = false;
    let stops = null;
    let view = window.innerHeight || 1;
    let scrollY = window.scrollY;
    let scrolledAt = 0;
    let statementTop = 0;
    let statementHeight = 0;
    let pose = null;
    const goal = {};
    const renderPose = {};
    let last = 0;
    let lastDraw = 0;
    let time = 0;
    let dirty = true;
    let ready = false;
    let lit = null; // the scroll position the statement was last lit for
    let spent = 0;
    let counted = 0;
    let settled = false;
    let began = null; // when the pen was put to the paper
    let boxes = [];
    let cleared = null; // the scroll position the text was last cleared for
    let lastSize = '';
    const mouse = { x: 0, y: 0, strength: 0 };
    const hand = { x: 0, y: 0, strength: 0 };

    const wake = (markDirty = false) => {
      if (gone) return;
      if (markDirty) { dirty = true; last = 0; lastDraw = 0; }
      if (timer) { clearTimeout(timer); timer = 0; }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const measure = (force = false) => {
      if (gone || !window.innerHeight) return;
      const size = `${window.innerWidth}x${window.innerHeight}x${document.body.scrollHeight}x${window.devicePixelRatio}`;
      if (!force && stops && size === lastSize) return;
      lastSize = size;
      view = window.innerHeight;
      scrollY = window.scrollY;
      const top = element => element.getBoundingClientRect().top + scrollY;
      const aspect = window.innerWidth / view;
      const narrow = aspect < 0.8;
      const squash = narrow ? 0.55 : 1;
      const phone = narrow && window.innerWidth <= 760;
      // The name fills the width of the screen, except on a phone held sideways, where the text needs the room.
      const name = Math.max(narrow ? 16 : view < 480 ? 9.5 : 7.4, (15 * squash) / aspect);
      const fit = p => {
        if (p === written) return { ...p, distance: name, thread: name * 1.55, y: narrow ? 0.09 : p.y, squash };
        if (p === finale) return { ...p, distance: name * (phone ? 1 : 1.28), thread: name * (phone ? 1.55 : 1.9), y: narrow ? -0.24 : p.y, squash, bare: view < 480 ? 0 : 1 };
        if (p.form > 1) return narrow ? { ...p, distance: Math.max(p.distance, 6 / aspect), thread: p.thread * 1.4, x: 0, y: 0.2 } : p;
        return narrow ? { ...p, thread: p.thread * 1.5, x: 0 } : p;
      };
      // On a phone the name stands between the lines above and below it (px from the top of the screen), and gets smaller when they leave it too little room.
      // It is 5.9 / distance of the canvas high, and its middle is 0.42 / distance above its origin.
      const tall = canvas.clientHeight || view;
      const room = ([above, below]) => (5.9 * tall) / Math.max(60, below - above - 20);
      const between = (p, [above, below], distance = Math.max(p.distance, room([above, below]))) => {
        return { ...p, distance, thread: (p.thread * distance) / p.distance, y: 0.5 - (above + below) / 2 / tall - 0.42 / distance };
      };
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const panels = [...document.querySelectorAll('.panel')];
      const end = at('contact') && top(at('contact')) + at('contact').offsetHeight - view;
      let first = fit(written);
      let last = fit(finale);
      if (at('home') && phone) {
        // The first and the last name are the same size: the one that fits in both places.
        const start = [box('.home-who').bottom + scrollY, box('.home-lead').top + scrollY];
        const finish = [box('.contact .contact-links').bottom + scrollY - end, box('footer').top + scrollY - end];
        const distance = Math.max(name, room(start), room(finish));
        first = between(first, start, distance);
        last = between(last, finish, distance);
      } else if (at('home') && view < 480) first = { ...between(first, [20, at('home-title').offsetTop - 8]), x: 0.04, roll: 0 }; // a phone held sideways: also between the texts at its left and right, and level, to stay off the heading
      stops = at('home') ? [
        { at: 0, pose: first },
        { at: top(at('approach')), pose: fit(loosening) },
        { at: top(at('steps')) - view * 0.3, pose: fit(opening) },
        { at: top(at('index')), pose: fit(streams) },
        { at: top(panels[0]) - view, pose: fit(streams) },
      ] : [];
      // Each shape is ready when its heading is, turns while the panel goes by, and becomes the next one on the way there.
      panels.forEach(panel => {
        const start = Math.max(0, top(panel) - view * 0.12);
        const p = fit(shapes[panel.id]);
        // It comes up from below, together with its panel.
        if (start) stops.push({ at: top(panel) - view * 0.55, pose: { ...p, form: p.form - 0.5, y: p.y - 0.3 } });
        stops.push({ at: start, pose: p }, { at: Math.max(start, top(panel) + panel.offsetHeight - view), pose: { ...p, x: -p.x, turn: p.turn + 1.5 } });
      });
      if (at('contact')) {
        // The end of the page. When this part is taller than the screen, the name comes up with it.
        const more = at('contact').offsetHeight - view;
        if (more > 0) stops.push({ at: end - more, pose: { ...last, y: last.y - more / view } });
        stops.push({ at: end, pose: last });
      }
      if (statementEl) {
        const rect = statementEl.getBoundingClientRect();
        statementTop = rect.top + scrollY;
        statementHeight = rect.height || 1;
      }
      boxes = textBoxes(reduce.matches);
      cleared = null;
      threads?.resize(canvas.clientWidth, canvas.clientHeight);
      dirty = true;
      lit = null;
      wake();
    };

    const scheduleMeasure = (force = false) => {
      if (measureFrame) { if (!force) return; cancelAnimationFrame(measureFrame); }
      measureFrame = requestAnimationFrame(() => { measureFrame = 0; measure(force); });
    };

    const tick = now => {
      frame = 0;
      const gap = last ? now - last : 16;
      last = now;
      const y = scrollY;
      if (words.length && lit !== y) {
        if (!statementHeight && statementEl) {
          const rect = statementEl.getBoundingClientRect();
          statementTop = rect.top + y;
          statementHeight = rect.height || 1;
        }
        lit = y;
        const upTo = reduce.matches ? words.length : ((view - (statementTop - y)) / (statementHeight || 1)) * words.length; // each lights up as it comes in
        words.forEach((word, i) => { word.style.opacity = Math.min(1, Math.max(0.16, upTo - i)); });
      }
      if (!threads || !stops || live.current.paused || document.hidden) return;

      const calm = reduce.matches || live.current.still;
      if (calm && !dirty) return;
      // The browser prepares the shaders in the background. The pen waits for them; without them there is only the picture.
      try {
        if (!threads.ready()) { frame = requestAnimationFrame(tick); return; }
      } catch { lost(); return; }
      const drawDelta = Math.min(0.1, (lastDraw ? now - lastDraw : 16) / 1000);
      lastDraw = now;

      // Without motion, scrolling cuts from one still picture to the next.
      if (calm) {
        let chosen = stops[0];
        for (let i = 1; i < stops.length; i += 1) if (stops[i].at <= y + view * 0.5) chosen = stops[i];
        Object.assign(goal, chosen.pose);
      } else {
        poseAt(stops, y, goal);
      }
      if (y < stops[stops.length - 1].at - view * 0.1) goal.bare = 0; // the last heading is still on its way past the name
      const jump = !pose || calm;
      if (!pose) { pose = {}; began = now; }
      const wrote = calm ? 1 : Math.min(1, (now - began) / writing);
      const drawnTo = 1.13 * (1 - (1 - wrote) ** 1.7);
      const k = jump ? 1 : 1 - Math.exp(-drawDelta * 7);
      let moving = wrote < 1 || now - scrolledAt < 350;
      for (let i = 0; i < poseKeys.length; i += 1) {
        const key = poseKeys[i];
        const cur = jump ? goal[key] : (pose[key] || 0) + (goal[key] - (pose[key] || 0)) * k;
        if (!moving && Math.abs(goal[key] - cur) > 0.002) moving = true;
        pose[key] = cur;
        renderPose[key] = cur;
      }
      pose.focus = live.current.focus;
      renderPose.focus = pose.focus;
      if (!calm) {
        time += drawDelta;
        const ks = 1 - Math.exp(-drawDelta * 4);
        const kp = 1 - Math.exp(-drawDelta * 12);
        hand.x += (mouse.x - hand.x) * kp;
        hand.y += (mouse.y - hand.y) * kp;
        hand.strength += (mouse.strength - hand.strength) * ks;
        if (!moving && (Math.abs(mouse.x - hand.x) > 0.002 || Math.abs(mouse.y - hand.y) > 0.002 || Math.abs(mouse.strength - hand.strength) > 0.002)) moving = true;
      }
      if (cleared !== y) {
        cleared = y;
        threads.clear(boxes, y);
      }
      const solid = Math.min(1, Math.max(0, pose.form - 1)); // the shapes also turn a little with the mouse
      renderPose.turn = pose.turn + Math.sin(time * 0.35) * 0.16 * Math.min(1, Math.abs(pose.form - 1)) + hand.x * 0.16 * solid;
      renderPose.tilt = pose.tilt - hand.y * 0.1 * solid;
      threads.render(time + 20, renderPose, drawnTo, hand);
      dirty = false;
      if (!ready) {
        ready = true;
        canvas.classList.add('is-ready');
      }

      // Thin the threads out once on a machine that cannot keep up (only measured on full-rate frames).
      if (!settled && moving && !calm) {
        spent += Math.min(gap, 200); counted += 1; // capped: coming back from another tab is one long gap
        settled = counted === 90 || spent > 90 * slow;
        if (spent > 90 * slow) { threads.lighten(); dirty = true; }
      }

      if (calm) return;
      if (moving) frame = requestAnimationFrame(tick);
      else timer = setTimeout(() => { timer = 0; frame = requestAnimationFrame(tick); }, idleStep);
    };

    const onScroll = () => {
      scrollY = window.scrollY;
      scrolledAt = performance.now();
      dirty = true;
      wake();
    };
    const onResize = () => scheduleMeasure(false);
    const onVisibility = () => { if (!document.hidden) { last = 0; lastDraw = 0; wake(); } };
    const onReduce = () => { dirty = true; lit = null; wake(); };
    const lost = () => { threads?.dispose(); threads = null; live.current.onFail(); };
    const point = event => {
      if (event.pointerType !== 'mouse') return;
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = 1 - (event.clientY / view) * 2;
      mouse.strength = 1;
      wake();
    };
    const leave = () => { mouse.strength = 0; wake(); };

    canvas.addEventListener('webglcontextlost', lost);
    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', point, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.documentElement.addEventListener('pointerleave', leave);
    reduce.addEventListener('change', onReduce);
    document.fonts.ready.then(() => { if (!gone) scheduleMeasure(true); });
    import('../world/strands').then(({ createStrands }) => {
      if (gone) return;
      threads = createStrands(canvas, { small: window.innerWidth < 760 });
      measure(true);
    }).catch(() => { if (!gone) live.current.onFail(); });

    return () => {
      gone = true;
      wakeRef.current = null;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measureFrame);
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', point);
      document.removeEventListener('visibilitychange', onVisibility);
      document.documentElement.removeEventListener('pointerleave', leave);
      reduce.removeEventListener('change', onReduce);
      canvas.removeEventListener('webglcontextlost', lost);
      threads?.dispose();
    };
  }, []);

  // Without the threads the panels are plain, and cover the picture of the name (site.css).
  useEffect(() => { document.documentElement.classList.toggle('is-flat', failed); }, [failed]);

  return <>
    <canvas ref={ref} className="strands" aria-hidden="true" hidden={failed} />
    {failed && <picture><source media="(max-aspect-ratio: 4/5)" srcSet="/images/strands-tall.webp" /><img className="strands-still" src="/images/strands-wide.webp" alt="" /></picture>}
  </>;
}
