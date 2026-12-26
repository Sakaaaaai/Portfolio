import { masters, research, robot } from '../profileData';
import Heading from './Heading';
import { Film } from './ResearchVideo';
import Thread from './Thread';

export default function Research() {
  return (
    <section id="research" className="panel panel-light research" aria-labelledby="research-title">
      <Heading id="research-title" english="Field" italic="research" name="研究">害獣用電気柵の見回りロボットの開発</Heading>
      <p className="lead rise">{robot.paragraphs[0]}</p>
      <Film video={robot.video} auto label="見回りの流れ" steps={robot.steps} />
      <div className="cards works summary">{[masters, research].map(({ era, title, summary }) => (
        <article key={title} className="rise"><h3><span className="era">{era.name}<span lang="en">{era.date}</span></span>{title}</h3><p>{summary}</p></article>
      ))}</div>
      <a className="go go-large rise" href="/research">研究をくわしく見る<Thread /></a>
    </section>
  );
}
