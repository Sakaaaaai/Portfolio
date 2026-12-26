import { useState } from 'react';
import './site.css';
import DetailDialog from './components/DetailDialog';
import Header from './components/Header';
import Heading from './components/Heading';
import { Film } from './components/ResearchVideo';
import Strands from './components/Strands';
import Thread from './components/Thread';
import { masters, research, robot } from './profileData';
import useRise from './useRise';

function Title({ children, era }) {
  return <h2 className="rise">{era && <span className="era">{era.name}<span lang="en">{era.date}</span></span>}{children}</h2>;
}

export default function ResearchPage() {
  const [detail, setDetail] = useState(null);
  const [motion, setMotion] = useState('moving');
  useRise();

  return <>
    <a className="skip-link" href="#main">本文へスキップ</a>
    <Header home="/" motion={motion} onMotion={setMotion} onContact={() => setDetail({ id: 'contact' })} />
    <main id="main" tabIndex={-1}>
      <section id="research" className="panel panel-light research research-page" aria-labelledby="research-title">
        <Heading as="h1" id="research-title" english="Field" italic="research" name="研究">害獣用電気柵の見回りロボットの開発</Heading>
        <div className="lead rise">{robot.paragraphs.map(text => <p key={text}>{text}</p>)}</div>
        <Film video={robot.video} auto>
          <p className="finds"><strong>見つけるもの（学部の時点）</strong>{robot.finds.map(name => <span key={name}>{name}</span>)}</p>
        </Film>

        <div className="lead-row earlier">
          <Title era={masters.era}>{masters.title}</Title>
          <div className="rise">{masters.paragraphs.map(text => <p key={text}>{text}</p>)}</div>
        </div>
        <div className="cards tasks">{masters.tasks.map(task => (
          <article key={task.title} className="rise"><h3>{task.title}</h3><p>{task.text}</p></article>
        ))}</div>

        <div className="lead-row earlier">
          <Title era={research.era}>{research.title}</Title>
          <div className="rise">
            <p>地域の方から直接課題を聞き、コスト面も考慮しながら、電気柵見回りロボットの研究へ。何度も山に入り、実環境で実験とデータ収集を重ね、有用性を評価しました</p>
            <p>{research.contribution}</p>
          </div>
        </div>
        <Film video={research.video}>
          <ol aria-label="ロボットの処理の流れ">{['移動', '停止・撮影', '異常検出'].map(step => <li key={step}>{step}</li>)}</ol>
        </Film>
        <div className="cards tasks methods">{research.methods.map(method => (
          <article key={method.title} className="rise"><h3>{method.title}</h3><p>{method.text}</p></article>
        ))}</div>
        <figure className="diagram rise">
          <img src="/images/research-capture-method.webp" srcSet="/images/research-capture-method-1100.webp 1100w, /images/research-capture-method.webp 1709w" sizes="(max-width: 760px) 92vw, 94vw" alt="電気柵の支柱間距離、撮影幅、重複率から撮影地点を決める提案手法の図" width="1709" height="804" loading="lazy" decoding="async" />
          <figcaption>卒業論文 図4：電気柵・経由点・撮影地点の関係</figcaption>
        </figure>

        <dl className="figures">{research.metrics.map(metric => (
          <div key={metric.label} className="rise"><dt>{metric.label}</dt><dd className="figure-value">{metric.value.replace(' → ', '→')}</dd><dd>{metric.comparison}</dd></div>
        ))}</dl>
        <p className="fine rise">{research.conditions}</p>
        <p className="fine rise">{research.tradeoff}</p>

        <div className="lead-row">
          <Title>模擬環境では動いた<br />実環境では、うまくいかなかった</Title>
          <div className="rise"><p>{research.challenge}</p></div>
        </div>
        <figure className="diagram rise">
          <img src="/images/research-field-route.webp" srcSet="/images/research-field-route-1100.webp 1100w, /images/research-field-route.webp 1600w" sizes="(max-width: 760px) 92vw, 94vw" alt="実地実験で用いた電気柵の巡回経路。航空写真上に経由点、始点、終点、基準局を表示" width="1600" height="900" loading="lazy" decoding="async" />
          <figcaption>卒業論文 図6：福島県会津美里町での実験経路</figcaption>
        </figure>

        <div className="lead-row">
          <Title>使用技術</Title>
          <div className="rise">
            <ul className="list-tags">{research.technologies.map(technology => <li key={technology}>{technology}</li>)}</ul>
            <p>{research.modelNote}</p>
          </div>
        </div>
        <ul className="rows papers" aria-label="論文・学会発表">{research.publications.map(paper => (
          <li key={paper.type} className="rise">
            <a href={paper.pdf} target="_blank" rel="noreferrer">
              <span className="meta">{paper.type}{paper.location && <span>{paper.location}</span>}</span>
              <span><strong lang={paper.location ? undefined : 'en'}>{paper.title}</strong><span className="paper-by">{paper.authors}</span><span className="paper-by">{paper.note}</span></span>
              <span className="paper-size">PDF・{paper.pages}ページ</span><Thread />
            </a>
          </li>
        ))}</ul>
        <p className="fine">学部の研究の出典：卒業論文の図4・図6、表2・表3・表5〜表7、および情報処理学会発表原稿の表1・表2</p>
        <a className="go go-large" href="/#research">トップページへ戻る<Thread /></a>
      </section>
    </main>
    <Strands paused={Boolean(detail)} focus={-1} motion={motion} onFail={() => setMotion('none')} />
    <DetailDialog content={detail} onClose={() => setDetail(null)} />
  </>;
}
