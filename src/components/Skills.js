import { skills, solved } from '../profileData';
import Heading from './Heading';

export default function Skills() {
  return (
    <section id="skills" className="panel panel-dark skills" aria-labelledby="skills-title">
      <Heading id="skills-title" english="What I can" italic="do" name="スキル">問題解決にこだわり、技術は領域をまたぐ</Heading>
      <p className="lead rise">技術そのものではなく、問題を解くことにこだわってきました。問題に合わせて技術を選ぶうちに、Webから、AIの学習、実機の制御まで広がっています</p>
      <p className="solved-head rise" aria-hidden="true"><span>向き合った問題</span><span>選んだ技術</span></p>
      <ul className="solved">{solved.map(({ problem, tools, where }) => (
        <li key={problem} className="rise"><h3>{problem}</h3><p><strong>{tools}</strong>{where}</p></li>
      ))}</ul>
      <ul className="abilities">{skills.map(({ title, english, used, tried }) => (
        <li key={title} className="rise">
          <h3>{title}<span lang="en">{english}</span></h3>
          <dl>{used.map(([name, where]) => <div key={name}><dt>{name}</dt><dd>{where}</dd></div>)}</dl>
          {tried && <p><strong>使ったことがある</strong>{tried.join('、')}</p>}
        </li>
      ))}</ul>
    </section>
  );
}
