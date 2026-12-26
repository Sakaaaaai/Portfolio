import { useEffect, useState } from 'react';
import './site.css';
import About, { Contact } from './components/About';
import ContactDialog from './components/ContactDialog';
import Education from './components/Education';
import Experience from './components/Experience';
import Header from './components/Header';
import Opening from './components/Opening';
import Research from './components/Research';
import Skills from './components/Skills';
import Strands from './components/Strands';
import Work from './components/Work';
import useRise from './useRise';

export default function Portfolio() {
  const [contact, setContact] = useState(false);
  const [focus, setFocus] = useState(-1);
  const [motion, setMotion] = useState('moving'); // moving, still, or none (no WebGL)

  // The browser looks for #education before React has drawn it, so look again.
  // Once more when the fonts have changed the height of the text, unless the visitor has moved on.
  useEffect(() => {
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    if (window.scrollY === 0) target.scrollIntoView({ behavior: 'instant' });
    document.fonts.ready.then(() => {
      if (Math.abs(target.getBoundingClientRect().top) < window.innerHeight / 2) target.scrollIntoView({ behavior: 'instant' });
    });
  }, []);

  useRise();

  return <>
    <a className="skip-link" href="#main">本文へスキップ</a>
    <Header motion={motion} onMotion={setMotion} onContact={() => setContact(true)} />
    <main id="main" tabIndex={-1}>
      <Opening onFocus={setFocus} />
      <Work />
      <Research />
      <Education />
      <Experience />
      <Skills />
      <About />
      <Contact onOpen={() => setContact(true)} />
    </main>
    <Strands paused={contact} focus={focus} motion={motion} onFail={() => setMotion('none')} />
    <ContactDialog open={contact} onClose={() => setContact(false)} />
  </>;
}
