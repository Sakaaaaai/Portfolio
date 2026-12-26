import { journey } from '../profileData';
import Heading from './Heading';

export default function Experience() {
  return (
    <section id="journey" className="panel panel-light experience" aria-labelledby="journey-title">
      <Heading id="journey-title" english="Always" italic="in motion" name="会社での経験">ソフトウェアから制御、AIの活用まで</Heading>
      <ol className="jobs">{journey.map(job => (
        <li key={job.id} id={'exp-' + job.id} className="rise">
          <p className="job-date" lang="en">{job.date}{job.duration && <span lang="ja"> / {job.duration}</span>}</p>
          <div className="job-name"><h3>{job.title}</h3><p>{job.role}</p></div>
          <div className="job-text">
            <p>{job.detail}</p>
            <ul>{job.highlights.map(text => <li key={text}>{text}</li>)}</ul>
            <p className="meta">{job.tags.map(tag => <span key={tag}>{tag}</span>)}{job.url && <a href={job.url} target="_blank" rel="noreferrer" aria-label={job.title + 'の会社サイト'}>会社サイト ↗</a>}</p>
          </div>
        </li>
      ))}</ol>
    </section>
  );
}
