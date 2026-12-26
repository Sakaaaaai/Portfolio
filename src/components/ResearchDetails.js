import { useEffect, useRef, useState } from 'react';
import { research } from '../profileData';

const toWebp = src => src.replace(/\.(png|jpe?g)$/i, '.webp');

// auto: plays by itself, without sound, while it is on the screen. Pausing it by hand ends that.
export function ResearchVideo({ video = research.video, eager = false, auto = false }) {
  const figureRef = useRef(null);
  const videoRef = useRef(null);
  const [posterReady, setPosterReady] = useState(eager);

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

export function ResearchResults() {
  return (
    <div className="research-results">
      <dl className="research-metrics">
        {research.metrics.map(metric => (
          <div key={metric.label}>
            <dt>{metric.label}</dt>
            <dd className="list-stat">{metric.value}</dd>
            <dd className="list-meta">{metric.comparison}</dd>
          </div>
        ))}
      </dl>
      <p>{research.conditions}</p>
      <p>{research.tradeoff}</p>
    </div>
  );
}

export function ResearchPublications() {
  return (
    <div className="research-publications" role="group" aria-label="論文・学会発表">
      {research.publications.map(publication => (
        <article key={publication.type}>
          <p className="list-meta">{publication.type}{publication.location && ` ／ ${publication.location}`}</p>
          <h3>{publication.title}</h3>
          <p>{publication.authors}</p>
          <p>{publication.note}</p>
          <a href={publication.pdf} target="_blank" rel="noreferrer">
            論文を読む（PDF・{publication.pages}ページ） <span aria-hidden="true">↗</span>
          </a>
        </article>
      ))}
    </div>
  );
}

export default function ResearchDetails() {
  return (
    <>
      <p className="list-meta">{research.label}</p>
      <h2 id="dialog-title">{research.title}</h2>
      <p>{research.overview}</p>
      <div className="dialog-section">
        <h3>研究で取り組んだこと</h3>
        <p>{research.contribution}</p>
        <ol className="research-methods">
          {research.methods.map(method => (
            <li key={method.title}>
              <h4>{method.title}</h4>
              <p>{method.text}</p>
            </li>
          ))}
        </ol>
        <figure>
          <img src={toWebp(research.methodImage)} alt="電気柵の支柱間距離、撮影幅、重複率から撮影地点を決める提案手法の図" width="1709" height="804" loading="lazy" decoding="async" />
          <figcaption>卒業論文 図4：電気柵・経由点・撮影地点の関係</figcaption>
        </figure>
      </div>
      <ResearchResults />
      <div className="dialog-section">
        <h3>現地での検証</h3>
        <p>{research.challenge}</p>
        <figure>
          <img src={toWebp(research.fieldImage)} alt="実地実験で用いた電気柵の巡回経路。航空写真上に経由点、始点、終点、基準局を表示" width="1920" height="1080" loading="lazy" decoding="async" />
          <figcaption>卒業論文 図6：福島県会津美里町での実験経路</figcaption>
        </figure>
      </div>
      <div className="dialog-section">
        <h3>実際のロボットの動き</h3>
        <p>{research.video.description}</p>
        <ResearchVideo eager />
      </div>
      <div className="dialog-section">
        <h3>使用技術・実験環境</h3>
        <ul className="list-tags">
          {research.technologies.map(technology => <li key={technology}>{technology}</li>)}
        </ul>
        <p>{research.modelNote}</p>
      </div>
      <ResearchPublications />
      <p className="list-meta">出典：卒業論文の図4・図6、表2・表3・表5〜表7、および情報処理学会発表原稿の表1・表2</p>
    </>
  );
}
