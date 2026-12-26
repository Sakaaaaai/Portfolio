import { useEffect, useRef, useState } from 'react';

// auto: plays by itself, without sound, while it is on the screen. Pausing it by hand ends that.
function ResearchVideo({ video, auto = false }) {
  const figureRef = useRef(null);
  const videoRef = useRef(null);
  const [posterReady, setPosterReady] = useState(false);

  useEffect(() => {
    if (posterReady) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setPosterReady(true);
        observer.disconnect();
      }
    }, { rootMargin: '800px' });
    observer.observe(figureRef.current);
    return () => observer.disconnect();
  }, [posterReady]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!auto || navigator.connection?.saveData || reduce.matches) return;
    const player = videoRef.current;
    let onScreen = false;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= .5;
      if (onScreen) player.play().catch(() => {}); else player.pause();
    }, { threshold: .5 });
    const stop = () => { if (onScreen) observer.disconnect(); };
    const still = () => { observer.disconnect(); player.pause(); };
    player.addEventListener('pause', stop);
    reduce.addEventListener('change', still);
    observer.observe(player);
    return () => { player.removeEventListener('pause', stop); reduce.removeEventListener('change', still); observer.disconnect(); };
  }, [auto]);

  return (
    <figure ref={figureRef} className="research-video">
      <video ref={videoRef} controls playsInline muted={auto} loop={auto} preload="none" poster={posterReady ? video.poster : undefined} width="1280" height="720" aria-label={video.label}>
        <source src={video.webm} type={`video/webm; codecs="${video.codecs}"`} />
        <source src={video.src} type="video/mp4" />
        お使いのブラウザーでは動画を再生できません。<a href={video.src}>動画を開く</a>
      </video>
      <figcaption>{video.caption}</figcaption>
    </figure>
  );
}

// A video with the steps it shows beside it.
export function Film({ video, auto, label, steps }) {
  return (
    <div className="film rise">
      <ResearchVideo video={video} auto={auto} />
      <ol aria-label={label}>{steps.map(step => <li key={step}>{step}</li>)}</ol>
    </div>
  );
}
