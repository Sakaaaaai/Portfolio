import { masters, research, robot } from '../profileData';
import Frames from './Frames';
import Heading from './Heading';
import Thread from './Thread';
import { ResearchVideo } from './ResearchDetails';

export default function Research({ onOpen }) {
  return (
    <section id="research" className="panel panel-light research" aria-labelledby="research-title">
      <Heading id="research-title" english="Field" italic="research" name="研究">画面の中で動く、その先まで</Heading>

      <div className="lead-row">
        <h3 className="rise">{robot.title}</h3>
        <div className="rise">{robot.paragraphs.map(text => <p key={text}>{text}</p>)}</div>
      </div>
      <div className="film rise">
        <ResearchVideo video={robot.video} auto />
        <ol aria-label="見回りの流れ">{robot.steps.map(step => <li key={step}>{step}</li>)}</ol>
      </div>
      <p className="finds rise"><strong>見つける異常</strong>{robot.finds.map(name => <span key={name}>{name}</span>)}</p>

      <div className="lead-row earlier">
        <h3 className="rise"><span className="era">修士の研究<span lang="en">2026.04 —</span></span>{masters.title}</h3>
        <div className="rise">{masters.paragraphs.map(text => <p key={text}>{text}</p>)}</div>
      </div>
      <div className="cards tasks">{masters.tasks.map(task => (
        <article key={task.title} className="rise"><h4>{task.title}</h4><p>{task.text}</p></article>
      ))}</div>

      <div className="lead-row earlier">
        <h3 className="rise"><span className="era">学部の研究<span lang="en">2025.04 — 2026.03</span></span>{research.title}</h3>
        <div className="rise">
          <p>地域の方から直接課題を聞き、コスト面も考慮しながら、電気柵見回りロボットの研究へ。何度も山に入り、実環境で実験とデータ収集を重ね、有用性を評価しました</p>
          <p>{research.overview}</p>
        </div>
      </div>
      <div className="film rise">
        <ResearchVideo />
        <ol aria-label="ロボットの処理の流れ"><li>移動</li><li>停止・撮影</li><li>異常検出</li></ol>
      </div>
      <figure className="shots rise">
        <figcaption><strong>1マスが、写真1枚</strong>従来手法の2,981枚を、191枚（濃いマス）まで減らしました</figcaption>
        <Frames />
      </figure>
      <dl className="figures">{research.metrics.map(metric => (
        <div key={metric.label} className="rise"><dt>{metric.label}</dt><dd className="figure-value">{metric.value.replace(' → ', '→')}</dd><dd>{metric.comparison}</dd></div>
      ))}</dl>
      <p className="fine rise">{research.conditions}</p>
      <div className="lead-row">
        <h3 className="rise">模擬環境では動いた<br />実環境では、うまくいかなかった</h3>
        <div className="rise">
          <p>{research.challenge}</p>
          <button type="button" className="go" aria-haspopup="dialog" onClick={onOpen}>研究の詳細を見る<Thread /></button>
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
    </section>
  );
}
