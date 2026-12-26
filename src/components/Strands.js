import { useEffect, useRef } from 'react';
import { finale, loosening, opening, poseAt, streams, written } from '../world/poses';

const slow = 26; // ms per frame
const writing = 2600; // ms to write the name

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
    let ending = false; // the name is written again behind the last panel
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
        if (p === finale) return { ...p, distance: name * 1.28, thread: name * 1.9, y: narrow ? -0.24 : p.y, squash };
        return narrow ? { ...p, thread: p.thread * 1.5, x: 0 } : p;
      };
      const index = top(at('index'));
      const work = top(at('work')); // from here on the panels cover the threads
      stops = [
        { at: 0, pose: fit(written) },
        { at: top(at('approach')), pose: fit(loosening) },
        { at: top(at('steps')) - view * 0.3, pose: fit(opening) },
        { at: index, pose: fit(streams) },
        { at: work, pose: fit(streams) },
        { at: work + 1, pose: fit(finale) },
      ];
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
        const upTo = reduce.matches ? words.length : ((view * 0.95 - statement.top) / (statement.height + view * 0.1)) * words.length;
        words.forEach((word, i) => { word.style.opacity = Math.min(1, Math.max(0.16, upTo - i)); });
      }
      const covered = at('work').getBoundingClientRect().top <= 0 && at('contact').getBoundingClientRect().top >= view;
      if (!threads || !stops || covered || live.current.paused || document.hidden) return;

      const calm = reduce.matches || live.current.still;
      // Without motion, scrolling cuts from one still picture to the next.
      const covering = stops[4].at;
      const goal = calm ? { ...stops.filter(stop => stop.at <= (y > covering ? y : Math.min(y + view / 2, covering))).pop().pose } : poseAt(stops, y);
      const crossed = ending !== (y > covering);
      ending = y > covering;
      const jump = !pose || calm || crossed;
      if (!pose || crossed) began = now;
      const wrote = calm ? 1 : Math.min(1, (now - began) / writing);
      const drawnTo = 1.13 * (1 - (1 - wrote) ** 1.7);
      const k = jump ? 1 : 1 - Math.exp(-delta * 7);
      pose = Object.fromEntries(Object.keys(goal).map(key => [key, (pose ? pose[key] : 0) + (goal[key] - (pose ? pose[key] : 0)) * k]));
      pose.focus = live.current.focus;
      if (!calm) time += delta;
      if (!calm) for (const key of ['x', 'y', 'strength']) hand[key] += (mouse[key] - hand[key]) * (1 - Math.exp(-delta * (key === 'strength' ? 4 : 12)));
      // The four streams leave together with the words that lie on them.
      const leaving = y > covering ? 0 : Math.max(0, y - covering + view) / view;
      const state = JSON.stringify([pose, hand, drawnTo, time, leaving]);
      if (state === drawn) return;
      drawn = state;
      threads.render(time + 20, { ...pose, y: pose.y + leaving, turn: pose.turn + Math.sin(time * 0.35) * 0.16 * (1 - pose.untie) }, drawnTo, hand);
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

  return <>
    <canvas ref={ref} className="strands" aria-hidden="true" hidden={failed} />
    {failed && <picture><source media="(max-aspect-ratio: 4/5)" srcSet="/images/strands-tall.webp" /><img className="strands-still" src="/images/strands-wide.webp" alt="" /></picture>}
  </>;
}
