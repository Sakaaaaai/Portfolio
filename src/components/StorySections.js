import { ArrowUpRight, Ear, Focus, RefreshCw } from 'lucide-react';
import { UdemyActivity } from './ProfileSections';
const steps = [
  { number: '01', english: 'LISTEN', title: '現場で聞く', text: '当事者の声を聞き、実際の状況を自分の目で確かめる。思い込みではなく、一次情報を出発点にする。', Icon: Ear },
  { number: '02', english: 'UNDERSTAND', title: '課題をほどく', text: '困りごとの背景を探り、使う人や現場の制約から、必要な解決方法を考える。', Icon: Focus },
  { number: '03', english: 'MAKE & VALIDATE', title: '使って確かめる', text: '実装して終わらず、利用者の反応や実環境のデータをもとに改善を重ねる。', Icon: RefreshCw },
];
export function ApproachSection() {
  return <section id="approach" className="section approach-section" aria-labelledby="approach-title">
    <div className="section-heading"><div><p className="eyebrow section-index">01 / MY APPROACH</p><h2 id="approach-title">領域が違っても、<br /><span>向き合い方は同じ</span></h2></div><p>必要な解決策を探す中で、教材づくりから<br />Web開発、AI・ロボット研究へ。<br />技術の幅は、現場の問いから広がってきました。</p></div>
    <div className="approach-steps">{steps.map(({number, english, title, text, Icon}) => <article className="approach-step" key={number}><div className="approach-step-top"><span>{number} / {english}</span><Icon size={24} strokeWidth={1.3} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
    <div className="story-paths"><span>その姿勢が、形になったもの。</span><a href="#work">Web / 制作物 <ArrowUpRight size={16} /></a><a href="#research">AI / 実地研究 <ArrowUpRight size={16} /></a><a href="#education">教育 / 学びの設計 <ArrowUpRight size={16} /></a></div>
  </section>;
}
export function EducationSection() {
  return <section id="education" className="education-section" aria-labelledby="education-title"><div className="section">
    <div className="section-heading"><div><p className="eyebrow section-index">04 / EDUCATION & SHARING</p><h2 id="education-title">教えることも、<br /><span>学ぶ人から設計する</span></h2></div><p>生徒の声を聞き、つまずきを理解する。<br />教材も授業の進め方も、<br />学ぶ人の体験から見直しました。</p></div>
    <div className="education-feature"><div className="learning-visual" role="img" aria-label="授業の時間配分と集中度の変化を示す模式図。黒板に板書する授業では書く・写す時間が大半を占め、集中度が下がっていく。スライドを投影する授業では書く時間を短縮し、集中が落ちてきたタイミングで図やアニメーションを見せることで、集中度を回復させて保てる。実際の計測値ではありません。"><span className="eyebrow">FROM CHALKBOARD TO SCREEN</span>
      <div className="lesson-compare" aria-hidden="true">
        <p className="lesson-compare-title">授業時間の使い方</p>
        <div className="lesson-row is-before"><span className="lesson-label"><i className="lesson-icon is-board" />黒板に板書</span><div className="lesson-bar"><span className="seg-write" style={{ flexBasis: '55%' }}>書く・写す</span><span className="seg-explain" style={{ flexBasis: '25%' }}>説明</span><span className="seg-think" style={{ flexBasis: '20%' }}>考える</span></div></div>
        <div className="lesson-row is-after"><span className="lesson-label"><i className="lesson-icon is-screen" />スライドを投影</span><div className="lesson-bar"><span className="seg-write" style={{ flexBasis: '10%' }} /><span className="seg-explain" style={{ flexBasis: '25%' }}>説明</span><span className="seg-think" style={{ flexBasis: '65%' }}>図・アニメーションで<wbr />考える</span></div></div>
        <p className="lesson-shift">板書の時間を短縮 <b>→</b> 考える時間に</p>
        <div className="focus-chart">
          <svg viewBox="0 0 320 120" preserveAspectRatio="none">
            <line x1="22" y1="100" x2="312" y2="100" className="axis" />
            <line x1="22" y1="12" x2="22" y2="100" className="axis" />
            <path d="M22 28 C 80 40, 120 62, 170 74 S 260 92, 312 95" className="curve-before" />
            <path d="M22 26 C 50 29, 80 40, 100 48 C 108 50, 112 30, 125 28 C 145 30, 160 40, 175 48 C 183 50, 187 30, 200 28 C 220 30, 235 40, 250 48 C 258 50, 262 30, 275 28 C 290 29, 302 32, 312 35" className="curve-after" />
            {[100, 175, 250].map(x => <circle key={x} cx={x} cy="48" r="4.5" className="spark" />)}
          </svg>
          <span className="focus-y">集中度</span><span className="focus-x">授業のはじめ → おわり</span>
          <div className="focus-legend"><span className="is-after">スライド＋図・アニメーション</span><span className="is-before">板書中心</span><span className="is-spark">集中が落ちてきたら図・アニメーション</span></div>
        </div>
      </div>
      <strong>書く時間を、考える時間に</strong><small>時間配分と集中度の変化をイメージした模式図</small></div><div className="education-copy"><p className="eyebrow">DESIGNING TIME TO THINK</p><h3>板書を待つ時間から、<br />自分で考える時間へ</h3><p>生徒の声を聞きながら、板書にかける時間を最小限にし、必要な情報にアクセスできる教材を用意。平方根を視覚的に理解できる教材や、要点をまとめたプリントを使い、自分で考える時間を増やすことを目指しました。</p><p>授業外でも積極的に話しかけ、少しの時間でも参加してほしいと伝え続けました。参加した授業では、数学が苦手でも理解しやすい教材を見せ、希望者にはプリントを配布。実習最終日には、それまで授業に来ていなかった生徒3人が参加しました。</p><div className="education-outcome"><strong>3<span>人</span></strong><p>実習最終日に授業へ参加。<br />教材の工夫と、日々の声かけを重ねて。</p></div></div></div>
    <UdemyActivity />
  </div></section>;
}
