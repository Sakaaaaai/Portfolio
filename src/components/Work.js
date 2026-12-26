import { projects } from '../portfolioData';
import Heading from './Heading';
import Thread from './Thread';

const [glossary, lab, blog, artrium, mail, ...more] = projects;

// A link only when the site is public.
function Picture({ project, className, sizes }) {
  const { image, title, url } = project;
  const img = <img src={image.src} srcSet={image.srcSet} sizes={sizes} width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" />;
  if (!url) return <div className={className}>{img}</div>;
  return (
    <a className={className} href={url} target="_blank" rel="noreferrer" aria-label={title + 'のサイトを見る'}>
      {img}<span className="tag">サイトを見る<Thread /></span>
    </a>
  );
}

function Card({ project }) {
  return (
    <article className="card rise">
      <Picture project={project} className="card-image" sizes="(max-width: 760px) 90vw, 45vw" />
      <h3 lang="en">{project.title}</h3>
      <p className="card-lead">{project.description}</p>
      <p>{project.story}</p>
      <p className="meta"><span lang="en">{project.year}</span>{project.status && <span>{project.status}</span>}{project.tags.map(tag => <span key={tag} lang="en">{tag}</span>)}</p>
    </article>
  );
}

export default function Work() {
  return (
    <section id="work" className="panel panel-dark work" aria-labelledby="work-title">
      <Heading id="work-title" english="Selected" italic="work" name="制作物">現場の問いを、動くものへ</Heading>

      <article className="feature">
        <Picture project={glossary} className="feature-image rise" sizes="(max-width: 760px) 130vw, 55vw" />
        <div className="feature-text rise">
          <h3 lang="en">{glossary.title}</h3>
          <p className="card-lead">{glossary.description}</p>
          <p>共通テスト「情報Ⅰ」を受験する人に向けた用語集アプリ。フロントエンドとチームの指揮を担当しました</p>
          <p>{glossary.story}</p>
          <p className="meta"><span lang="en">{glossary.year}</span>{glossary.tags.map(tag => <span key={tag} lang="en">{tag}</span>)}</p>
          <a className="go" href={glossary.url} target="_blank" rel="noreferrer">アプリを使ってみる<Thread /></a>
        </div>
        <dl className="numbers rise">
          <div><dt>{glossary.awards.event}：{glossary.awards.names.join('・')}</dt><dd>2<span>つの企業賞</span></dd></div>
          <div><dt>解説と動くデモをつけた用語</dt><dd>100<span>語以上</span></dd></div>
          <div><dt>チームで制作（期間は3か月）</dt><dd>3<span>人</span></dd></div>
        </dl>
      </article>

      <div className="cards works">{[lab, blog, artrium, mail].map(project => <Card key={project.id} project={project} />)}</div>

      <ul className="rows">{more.map(project => (
        <li key={project.id} className="rise">
          <div><span className="meta" lang="en">{project.year}</span><strong lang="en">{project.title}</strong><span>{project.description}</span></div>
        </li>
      ))}</ul>
    </section>
  );
}
