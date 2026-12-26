import { skills } from '../profileData';
import Heading from './Heading';

export default function Skills() {
  return (
    <section id="skills" className="panel panel-dark skills" aria-labelledby="skills-title">
      <Heading id="skills-title" english="What I can" italic="do" name="スキル">Webを軸に、AIの学習から、実機の制御まで</Heading>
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
