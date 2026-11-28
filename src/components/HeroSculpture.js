import { useEffect, useRef, useState } from 'react';

export default function HeroSculpture({ enabled, fallback }) {
  const containerRef = useRef(null);
  const host = useRef(null);
  const scene = useRef(null);
  const enabledRef = useRef(enabled);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    enabledRef.current = enabled;
    scene.current?.setMotion(enabled);
  }, [enabled]);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let started = false;
    let rafId = 0;
    let idleId = 0;
    let delayId = 0;
    const cancelSchedule = () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (delayId) { clearTimeout(delayId); delayId = 0; }
      if (idleId) {
        if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
        else clearTimeout(idleId);
        idleId = 0;
      }
    };
    const loadScene = () => {
      if (cancelled || started) return;
      started = true;
      import('./heroScene').then(({ createHeroScene }) => {
        if (cancelled || !host.current) return;
        try {
          scene.current = createHeroScene(host.current, enabledRef.current, () => setReady(false));
          setReady(true);
        } catch { setReady(false); }
      }).catch(() => setReady(false));
    };
    const scheduleIdle = () => {
      if (cancelled || started) return;
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => { idleId = 0; loadScene(); }, { timeout: 600 });
      } else {
        idleId = setTimeout(() => { idleId = 0; loadScene(); }, 150);
      }
    };
    const scheduleLoad = () => {
      if (cancelled || started) return;
      // Wait for initial paint and hero webfonts (bounded by 800ms) so Three.js doesn't delay LCP.
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (cancelled || started) return;
        const maxWait = new Promise(resolve => { delayId = setTimeout(() => { delayId = 0; resolve(); }, 800); });
        const fontsReady = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
        Promise.race([fontsReady, maxWait]).then(() => {
          if (delayId) { clearTimeout(delayId); delayId = 0; }
          scheduleIdle();
        });
      });
    };
    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) {
        observer.disconnect();
        scheduleLoad();
      }
    }, { rootMargin: '200px' });
    observer.observe(container);
    return () => {
      cancelled = true;
      observer.disconnect();
      cancelSchedule();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);
  return <div ref={containerRef} className={'hero-three ' + (ready ? 'is-ready' : '')}>
    <div className="hero-three-aura" aria-hidden="true" />
    <div ref={host} className="hero-three-canvas" role="img" aria-label="ひとつの緑の土台から枝分かれし、教育を表す本、Webを表すブラウザ画面、フィジカルAIを表すロボットアームにつながる3Dオブジェクト" />
    <div hidden={!ready} className="foundation-labels" aria-hidden="true"><span className="foundation-label">EDUCATION</span><span className="foundation-label">WEB</span><span className="foundation-label">PHYSICAL AI</span></div>
    {!ready && <div className="hero-three-fallback">{fallback}</div>}
    <div className="hero-three-caption"><span>DIFFERENT FIELDS. SAME FOUNDATION.</span><p>共通の土台は、現場の声</p><small>聞く · 課題をほどく · 使って確かめる</small></div>
  </div>;
}
