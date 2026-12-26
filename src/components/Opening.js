import { profile } from '../profileData';

const fields = [['work', 'Work'], ['research', 'Research'], ['education', 'Education'], ['journey', 'Experience']];
const steps = [
  ['Listen', '現場で聞く', '当事者の声を聞き、実際の状況を自分の目で確かめる。思い込みではなく、一次情報を出発点にする'],
  ['Untangle', '課題をほどく', '困りごとの背景を探り、使う\u2060人や現場の制約から、必要な解決方\u2060法を考える'],
  ['Make & validate', '使って確かめる', '実装して終わらず、利用者の反応や実環境のデータをもとに改善を重ねる'],
];
const statement = [['Listen'], ['on'], ['site.'], ['Untangle', 1], ['the'], ['problem.'], ['Build'], ['until'], ['it'], ['works.', 1]];

export default function Opening({ onFocus }) {
  return <>
    <section id="home" className="home" aria-labelledby="home-title">
      <div className="home-top">
        <p className="home-who"><strong>{profile.name}</strong><span lang="en">Masahiko Sakai</span><br />会津大学大学院 {profile.degree} <span className="when">{profile.graduation}</span></p>
        <p className="home-lead">現場で聞く、つくる<br />使えるまで、確かめる</p>
      </div>
      <h1 id="home-title" className="rise" lang="en">Beyond <em>boundaries</em></h1>
    </section>

    <section id="approach" className="approach" aria-labelledby="statement">
      <p id="statement" className="statement" lang="en">
        <span className="visually-hidden">Listen on site. Untangle the problem. Build until it works.</span>
        <span aria-hidden="true">{statement.map(([word, italic], i) => <span key={i}>{italic ? <em data-word>{word}</em> : <span data-word>{word}</span>}{' '}</span>)}</span>
      </p>
      <div className="approach-text rise">
        <p>教室でのつまずきも、研究室選びの迷いも、地域の見回りの負担も</p>
        <p>当事者の声を聞き、自分の足で確かめ、技術で形にする</p>
        <p>領域が広がっても、出発点はいつも現場です</p>
      </div>
    </section>

    <section id="steps" className="steps" aria-labelledby="steps-title">
      <h2 id="steps-title" className="rise">領域が違っても、向き合い方は同じ</h2>
      <ol>{steps.map(([english, title, text]) => (
        <li key={english} className="rise"><h3>{title}</h3><p lang="en">{english}</p><p>{text}</p></li>
      ))}</ol>
    </section>

    <section id="index" className="index" aria-label="4つの取り組み">
      <div className="index-stage">
        <ul>{fields.map(([id, english], i) => (
          <li key={id}>
            <a href={'#' + id} onPointerEnter={event => event.pointerType === 'mouse' && onFocus(i)} onPointerLeave={() => onFocus(-1)} onFocus={() => onFocus(i)} onBlur={() => onFocus(-1)}>
              <span lang="en">{english}</span>
            </a>
          </li>
        ))}</ul>
      </div>
    </section>
  </>;
}
