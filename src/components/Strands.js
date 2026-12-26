import { useEffect, useRef } from 'react';
import { finale, loosening, opening, poseAt, shapes, streams, written } from '../world/poses';

const slow = 26; // ms per frame
const writing = 2600; // ms to write the name

// Every line of text that lies on the threads, in px of the page: [left, top, right, bottom, strength of the threads behind it].
function textBoxes() {
  const boxes = [];
  const range = document.createRange();
  document.querySelectorAll('.statement, .panel, .contact').forEach(part => {
    const nodes = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) {
      const element = nodes.currentNode.parentElement;
      if (!nodes.currentNode.data.trim() || element.closest('.visually-hidden')) continue;
      range.selectNodeContents(nodes.currentNode);
      const rise = element.closest('.rise');
      const lower = rise ? new DOMMatrixReadOnly(getComputedStyle(rise).transform).f : 0; // how far it still has to rise
      const top = window.scrollY - lower;
      for (const box of range.getClientRects()) boxes.push([box.left, box.top + top, box.right, box.bottom + top, box.height > 90 ? 0.2 : 0.05]);
    }
    // Below its heading a panel is for reading: quieter between the texts as well.
    const heading = part.querySelector('.heading')?.getBoundingClientRect();
    if (heading) boxes.push([0, heading.bottom + window.scrollY, window.innerWidth, part.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.2, 0.32]);
  });
  return boxes;
}

export default function Strands({ paused, focus, motion, onFail }) {
  const ref = useRef(null);
  const live = useRef({});
  const failed = motion === 'none';
  live.current = { paused, focus, still: motion === 'still', onFail };

  useEffect(() => {
    const canvas = ref.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const words = [...document.querySelectorAll('.statement [data-word]')];
    const at = id => document.getElementById(id);
    let threads = null;
    let frame = 0;
    let gone = false;
    let stops = null;
    let view = 1;
    let pose = null;
    let last = 0;
    let time = 0;
    let drawn = '';
    let lit = null; // the scroll position the statement was last lit for
    let spent = 0;
    let counted = 0;
    let settled = false;
    let began = null; // when the pen was put to the paper
    let boxes = [];
    let cleared = null; // the scroll position the text was last cleared for
    const mouse = { x: 0, y: 0, strength: 0 };
    const hand = { x: 0, y: 0, strength: 0 };

    const measure = () => {
      if (!window.innerHeight) return;
      view = window.innerHeight;
      const top = element => element.getBoundingClientRect().top + window.scrollY;
      const aspect = window.innerWidth / view;
      const narrow = aspect < 0.8;
      const squash = narrow ? 0.55 : 1;
      // The name fills the width of the screen, except on a phone held sideways, where the text needs the room.
      const name = Math.max(narrow ? 16 : view < 480 ? 9.5 : 7.4, (15 * squash) / aspect);
      const fit = p => {
        if (p === written) return { ...p, distance: name, thread: name * 1.55, y: narrow ? 0.09 : p.y, squash };
        if (p === finale) return { ...p, distance: name * 1.28, thread: name * 1.9, y: narrow ? -0.24 : p.y, squash, bare: view < 480 ? 0 : 1 };
        if (p.form > 1) return narrow ? { ...p, distance: Math.max(p.distance, 6 / aspect), thread: p.thread * 1.4, x: 0, y: 0.2 } : p;
        return narrow ? { ...p, thread: p.thread * 1.5, x: 0 } : p;
      };
      const panels = [...document.querySelectorAll('.panel')];
      stops = at('home') ? [
        { at: 0, pose: fit(written) },
        { at: top(at('approach')), pose: fit(loosening) },
        { at: top(at('steps')) - view * 0.3, pose: fit(opening) },
        { at: top(at('index')), pose: fit(streams) },
        { at: top(panels[0]) - view, pose: fit(streams) },
      ] : [];
      // Each shape is ready when its heading is, turns while the panel goes by, and becomes the next one on the way there.
      panels.forEach(panel => {
        const start = Math.max(0, top(panel) - view * 0.12);
        const pose = fit(shapes[panel.id]);
        // It comes up from below, together with its panel.
        if (start) stops.push({ at: top(panel) - view * 0.55, pose: { ...pose, form: pose.form - 0.5, y: pose.y - 0.3 } });
        stops.push({ at: start, pose }, { at: Math.max(start, top(panel) + panel.offsetHeight - view), pose: { ...pose, x: -pose.x, turn: pose.turn + 1.5 } });
      });
      if (at('contact')) stops.push({ at: top(at('contact')), pose: fit(finale) });
      boxes = textBoxes();
      cleared = null;
      threads?.resize(canvas.clientWidth, canvas.clientHeight);
      drawn = '';
      lit = null;
    };

    const tick = now => {
      frame = requestAnimationFrame(tick);
      const gap = now - last;
      const delta = Math.min(0.05, gap / 1000);
      last = now;
      const y = window.scrollY;
      if (words.length && lit !== y) {
        lit = y;
        const statement = words[0].closest('.statement').getBoundingClientRect();
        const upTo = reduce.matches ? words.length : ((view - statement.top) / statement.height) * words.length; // each lights up as it comes in
        words.forEach((word, i) => { word.style.opacity = Math.min(1, Math.max(0.16, upTo - i)); });
      }
      if (!threads || !stops || live.current.paused || document.hidden) return;

      const calm = reduce.matches || live.current.still;
      // Without motion, scrolling cuts from one still picture to the next.
      const goal = calm ? { ...stops.filter(stop => stop.at <= y + view / 2).pop().pose } : poseAt(stops, y);
      if (y < stops[stops.length - 1].at - view * 0.1) goal.bare = 0; // the last heading is still on its way past the name
      const jump = !pose || calm;
      if (!pose) began = now;
      const wrote = calm ? 1 : Math.min(1, (now - began) / writing);
      const drawnTo = 1.13 * (1 - (1 - wrote) ** 1.7);
      const k = jump ? 1 : 1 - Math.exp(-delta * 7);
      pose = Object.fromEntries(Object.keys(goal).map(key => [key, (pose ? pose[key] : 0) + (goal[key] - (pose ? pose[key] : 0)) * k]));
      pose.focus = live.current.focus;
      if (!calm) time += delta;
      if (!calm) for (const key of ['x', 'y', 'strength']) hand[key] += (mouse[key] - hand[key]) * (1 - Math.exp(-delta * (key === 'strength' ? 4 : 12)));
      const state = JSON.stringify([pose, hand, drawnTo, time, y]);
      if (state === drawn) return;
      drawn = state;
      if (cleared !== y) {
        cleared = y;
        threads.clear(boxes.map(([left, top, right, bottom, behind]) => [left, top - y, right, bottom - y, behind]));
      }
      const solid = Math.min(1, Math.max(0, pose.form - 1)); // the shapes also turn a little with the mouse
      threads.render(time + 20, {
        ...pose,
        turn: pose.turn + Math.sin(time * 0.35) * 0.16 * Math.min(1, Math.abs(pose.form - 1)) + hand.x * 0.16 * solid,
        tilt: pose.tilt - hand.y * 0.1 * solid,
      }, drawnTo, hand);
      canvas.classList.add('is-ready');

      // Thin the threads out once on a machine that cannot keep up.
      if (!settled) {
        spent += Math.min(gap, 200); counted += 1; // capped: coming back from another tab is one long gap
        settled = counted === 90 || spent > 90 * slow;
        if (spent > 90 * slow) { threads.lighten(); drawn = ''; }
      }
    };

    const lost = () => { threads = null; live.current.onFail(); };
    const point = event => {
      if (event.pointerType !== 'mouse') return;
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = 1 - (event.clientY / view) * 2;
      mouse.strength = 1;
    };
    const leave = () => { mouse.strength = 0; };
    canvas.addEventListener('webglcontextlost', lost);
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('pointermove', point, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    measure();
    document.fonts.ready.then(() => { if (!gone) measure(); });
    frame = requestAnimationFrame(tick);
    import('../world/strands').then(({ createStrands }) => {
      if (gone) return;
      threads = createStrands(canvas, { small: window.innerWidth < 760 });
      measure();
    }).catch(() => { if (!gone) live.current.onFail(); });

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', point);
      document.documentElement.removeEventListener('pointerleave', leave);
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
