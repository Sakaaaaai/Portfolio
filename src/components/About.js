import { profile } from '../profileData';
import Heading from './Heading';
import Thread from './Thread';

export function ContactLinks() {
  return (
    <div className="contact-links">
      <a href={'mailto:' + profile.email}>{profile.email}</a>
      <a href={profile.github} target="_blank" rel="noreferrer" lang="en">GitHub ↗</a>
      <a href={profile.udemy} target="_blank" rel="noreferrer" lang="en">Udemy ↗</a>
    </div>
  );
}

export default function About() {
  const { portrait } = profile;
  return (
    <section id="about" className="panel panel-light about" aria-labelledby="about-title">
      <Heading id="about-title" english="From the field," italic="into use" name="自己紹介">{profile.headline}</Heading>
      <picture className="about-photo rise">
        <source type="image/webp" srcSet={portrait.srcSet} sizes="(max-width: 760px) 90vw, 27vw" />
        <img src={portrait.src} width={portrait.width} height={portrait.height} alt={portrait.alt} loading="lazy" decoding="async" />
      </picture>
      <div className="about-row">
        <div className="rise">
          <h3>{profile.name}<span lang="en">Masahiko Sakai</span></h3>
          <p className="about-school"><strong>{profile.institution}</strong><br />{profile.school}<br />{profile.major}<br />{profile.degree}／{profile.graduation}</p>
        </div>
        <div className="rise">
          {profile.values.map(text => <p key={text}>{text}</p>)}
          <p className="meta">{profile.interests.map(interest => <span key={interest}>{interest}</span>)}</p>
        </div>
      </div>
    </section>
  );
}

export function Contact({ onOpen }) {
  return (
    <section id="contact" className="contact panel-dark" aria-labelledby="contact-title">
      <div className="contact-text">
        <h2 id="contact-title" lang="en">Let’s build <em>what’s next.</em></h2>
        <div>
          <p>現場の課題から、次のプロジェクトへ</p>
          <button type="button" className="go go-large" aria-haspopup="dialog" onClick={onOpen}>連絡する<Thread /></button>
          <ContactLinks />
        </div>
      </div>
      <footer><span lang="en">© 2026 Masahiko Sakai</span><a href="#home" lang="en">Back to top ↑</a></footer>
    </section>
  );
}
