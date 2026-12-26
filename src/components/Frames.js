import { useEffect, useRef } from 'react';

// One square per photo: 2,981 taken by the old method, 191 by the new one.
const before = 2981;
const after = 191;

export default function Frames() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const style = getComputedStyle(canvas);
    let frame = 0;
    let start = null;
    let done = calm ? 1 : 0;

    const draw = () => {
      const width = canvas.clientWidth;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const columns = Math.max(1, Math.floor(width / (width < 700 ? 7 : 11)));
      const cell = width / columns;
      const height = Math.ceil(before / columns) * cell;
      canvas.style.height = height + 'px';
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const pen = canvas.getContext('2d');
      pen.scale(ratio, ratio);
      let kept = 0;
      for (let i = 0; i < before; i += 1) {
        const keep = i >= Math.floor((kept * before) / after) && kept < after;
        if (keep) kept += 1;
        // The unneeded photos fade out from left to right.
        const gone = Math.min(1, Math.max(0, done * 1.6 - ((i % columns) / columns) * 0.6));
        pen.fillStyle = keep ? style.getPropertyValue('--strong') : style.color;
        pen.globalAlpha = keep ? 1 : 1 - 0.84 * gone;
        const size = cell * (keep ? 0.6 + 0.3 * gone : 0.6);
        pen.fillRect((i % columns) * cell + (cell - size) / 2, Math.floor(i / columns) * cell + (cell - size) / 2, size, size);
      }
    };
    const tick = now => {
      start = start ?? now;
      done = Math.min(1, (now - start) / 1800);
      draw();
      if (done < 1) frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      if (!calm) frame = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    draw(); // now, so that the page has its full height before anyone jumps to a link
    let width = canvas.clientWidth;
    const sized = new ResizeObserver(() => { if (canvas.clientWidth !== width) { width = canvas.clientWidth; draw(); } });
    sized.observe(canvas);
    seen.observe(canvas);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); sized.disconnect(); };
  }, []);

  return <canvas ref={ref} className="frames" role="img" aria-label="撮影枚数の比較。従来手法の2,981枚に対して、提案手法は191枚" />;
}
