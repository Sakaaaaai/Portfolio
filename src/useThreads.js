import { useEffect } from 'react';

const clamp = value => Math.min(1, Math.max(0, value));
const smooth = value => value * value * (3 - 2 * value);

// Threads that run across the screen are woven into the big English words as these come in, and come loose
// again as they leave, the way the name behind the opening does. Only the change is drawn: at rest it is text.
export default function useThreads(textRef, canvasRef) {
  useEffect(() => {
    const text = textRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!context) return;
    let rows = []; // { y, runs: [from, to, from, to, ...] } of the letters, one for each thread
    let size = 0;
    let pitch = 0;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let woven = 0; // 0: loose threads, 1: the word
    let drawn = '';
    let ink = '';
    let near = false;

    const measure = () => {
      if (!near) return;
      const area = text.getBoundingClientRect();
      const style = getComputedStyle(text);
      size = parseFloat(style.fontSize);
      pitch = Math.max(2, size / 64);
      const margin = size * 0.6;
      width = document.documentElement.clientWidth;
      height = Math.ceil(area.height + margin * 2);
      const left = area.left;
      const top = area.top - margin;
      const scale = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * scale;
      canvas.height = height * scale;
      Object.assign(canvas.style, { left: -left + 'px', top: -margin + 'px', width: width + 'px', height: height + 'px' });
      context.scale(scale, scale);
      ink = style.color.match(/\d+/g).join(' ');

      // Draw every letter where the page has it, and read back where each row passes through one.
      const page = document.createElement('canvas');
      page.width = width;
      page.height = height;
      const pen = page.getContext('2d', { willReadFrequently: true });
      const nodes = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (nodes.nextNode()) {
        const node = nodes.currentNode;
        const { fontSize, fontStretch, fontFamily } = getComputedStyle(node.parentElement);
        pen.font = `800 ${parseFloat(fontStretch) > 100 ? 'expanded' : 'extra-condensed'} ${fontSize} ${fontFamily}`;
        [...node.data].forEach((letter, i) => {
          if (letter === ' ') return;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const at = range.getBoundingClientRect();
          const drawnAs = pen.measureText(letter);
          pen.fillText(letter, at.left, at.top - top + drawnAs.fontBoundingBoxAscent);
        });
      }
      const { data } = pen.getImageData(0, 0, width, height);
      rows = [];
      for (let y = margin / 2; y < height - margin / 2; y += pitch) {
        const runs = [];
        const line = Math.floor(y) * width;
        for (let x = 0, inside = false; x <= width; x++) {
          const now = x < width && data[(line + x) * 4 + 3] > 127;
          if (now !== inside) { runs.push(x); inside = now; }
        }
        if (runs.length) rows.push({ y, runs });
      }
      drawn = '';
    };

    const draw = at => {
      context.clearRect(0, 0, width, height);
      const done = x => smooth(clamp(woven * 2 - (x / width) * 0.7)); // from left to right
      const turn = at * 5 + (1 - woven) * 2;
      const place = (x, row, i) => {
        const loose = 1 - done(x);
        if (!loose) return row.y;
        const across = (x / width) * 6.3;
        const wave = 0.34 * Math.sin(across * 0.9 + turn + i * 0.03) + 0.2 * Math.sin(across * 2.1 - turn * 1.4 + i * 0.075);
        return row.y + loose * (size * wave + (height / 2 - row.y) * 0.55 * Math.sin(across * 0.7 - turn * 0.6));
      };
      const letters = new Path2D();
      const between = new Path2D();
      rows.forEach((row, i) => {
        const ends = [0, ...row.runs, width];
        for (let k = 0; k < ends.length - 1; k++) {
          const path = k % 2 ? letters : between;
          const steps = Math.max(1, Math.ceil((ends[k + 1] - ends[k]) / 14));
          for (let s = 0; s <= steps; s++) {
            const x = ends[k] + ((ends[k + 1] - ends[k]) * s) / steps;
            path[s ? 'lineTo' : 'moveTo'](x, place(x, row, i));
          }
        }
      });
      const fade = context.createLinearGradient(0, 0, width, 0);
      for (let s = 0; s <= 10; s++) fade.addColorStop(s / 10, `rgb(${ink} / ${(1 - done((s / 10) * width)) * 0.75})`);
      context.lineWidth = 1.1;
      context.strokeStyle = fade;
      context.stroke(between);
      context.strokeStyle = `rgb(${ink})`;
      context.lineWidth = 1.1 + (pitch * 1.12 - 1.1) * smooth(clamp(woven / 0.85));
      context.stroke(letters);
    };

    const tick = now => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      const area = text.getBoundingClientRect();
      const at = (area.top + area.height / 2) / window.innerHeight;
      const still = reduce.matches || document.documentElement.classList.contains('is-still');
      const goal = still ? 1 : clamp(Math.min((1 - at) / 0.42, (at + 0.1) / 0.2));
      woven += (goal - woven) * (still ? 1 : 1 - Math.exp(-delta * 4.5));
      if (Math.abs(goal - woven) < 0.004) woven = goal;
      const state = woven >= 0.93 ? 'text' : woven + ' ' + at;
      if (state === drawn) return;
      drawn = state;
      text.style.opacity = clamp((woven - 0.85) / 0.04);
      canvas.style.opacity = 1 - clamp((woven - 0.89) / 0.04);
      if (woven < 0.93) draw(at);
    };

    const start = () => { cancelAnimationFrame(frame); last = performance.now(); frame = requestAnimationFrame(tick); };
    const seen = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) { measure(); start(); } else { cancelAnimationFrame(frame); woven = 0; canvas.width = 0; }
    }, { rootMargin: '10%' });
    const resized = new ResizeObserver(measure);
    document.fonts.ready.then(() => { seen.observe(text); resized.observe(document.documentElement); });
    return () => { cancelAnimationFrame(frame); seen.disconnect(); resized.disconnect(); };
  }, [textRef, canvasRef]);
}
