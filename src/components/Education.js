import { profile, udemyActivity } from '../profileData';
import Heading from './Heading';
import Thread from './Thread';

// A sketch of the idea, not measured data; the caption says so.
const lessons = [
  ['黒板に板書', [['書く・写す', 55], ['説明', 25], ['考える', 20]]],
  ['スライドを投影', [['書く', 10], ['説明', 25], ['図・アニメーションで考える', 65]]],
];

export default function Education() {
  return (
    <section id="education" className="panel panel-green education" aria-labelledby="education-title">
      <Heading id="education-title" english="Designing" italic="time to think" name="教育">教えることも、学ぶ人から設計する</Heading>

      <div className="lead-row">
        <h3 className="rise">ICTで、板書を待つ時間を<br />自分で考える時間へ</h3>
        <div className="rise">
          <p>教育実習では、ICTを積極的に活用しました。生徒の声を聞きながら、板書にかける時間を最小限に。平方根を視覚的に理解できる教材をつくり、要点をまとめたプリントも用意して、自分で考える時間を増やすことを目指しました</p>
          <figure className="lesson">
            <figcaption>授業時間の使い方のイメージ（模式図。実際に測った値ではありません）</figcaption>
            {lessons.map(([name, parts]) => (
              <div key={name}><p>{name}</p><div className="lesson-bar">{parts.map(([label, share], i) => <span key={i} style={{ flexGrow: share, flexBasis: 0 }}>{label}</span>)}</div></div>
            ))}
          </figure>
        </div>
      </div>

      <svg className="joining rise" viewBox="0 0 1340 150" preserveAspectRatio="none" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <path key={i} pathLength="1" d={`M0 ${78 + i * 9} C 300 ${66 + i * 9} 420 ${92 + i * 8} 700 ${80 + i * 9} S 1120 ${72 + i * 9} 1340 ${80 + i * 9}`} />)}
        {[0, 1].map(i => <path key={i} className="joining-new" pathLength="1" d={`M${300 + i * 60} 0 C ${380 + i * 60} 60 ${560 + i * 40} ${58 + i * 6} ${760 + i * 20} ${60 + i * 7} S 1120 ${50 + i * 9} 1340 ${54 + i * 9}`} />)}
      </svg>
      <div className="reached">
        <p className="reached-number rise" aria-hidden="true">2<span>人</span></p>
        <div className="rise">
          <h3>授業の外でも、声をかけ続けた</h3>
          <p>授業外でも積極的に話しかけ、<br />少しの時間でも参加してほしいと伝え続けました</p>
          <p>参加した授業では、数学が苦手でも理解しやすい教材を見せ、<br />希望者にはプリントを配布しました</p>
          <p className="reached-result">実習最終日、それまで授業に来ていなかった生徒2人が、<br />授業に参加してくれました</p>
        </div>
      </div>

      <div className="lead-row">
        <h3 className="rise"><span lang="en">Teaching licenses</span><br />教員免許</h3>
        <ul className="licenses rise">{profile.licenses.map(license => {
          const [, school, subject] = license.match(/^(.+)教員免許（(.+)）$/);
          return <li key={license}><strong>{school === '中学校' ? '中学' : '高校'} {subject}</strong><span>{license}</span></li>;
        })}</ul>
      </div>

      <div id="udemy" className="udemy rise">
        <div>
          <p className="udemy-name" lang="en">Udemy</p>
          <h3>{udemyActivity.title.join('')}</h3>
          {udemyActivity.paragraphs.map(text => <p key={text}>{text}</p>)}
          <a className="go" href={profile.udemy} target="_blank" rel="noreferrer">Udemyで講座を見る<Thread /></a>
        </div>
        <dl className="numbers">
          {udemyActivity.metrics.map(metric => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}<span>{metric.unit}</span></dd></div>)}
          <div className="numbers-note"><dt className="visually-hidden">集計日</dt><dd><time dateTime={udemyActivity.asOf}>{udemyActivity.asOfLabel}</time></dd></div>
        </dl>
      </div>
    </section>
  );
}
