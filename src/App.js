import { useEffect, useState } from 'react';
import './site.css';
import About, { Contact } from './components/About';
import DetailDialog from './components/DetailDialog';
import Education from './components/Education';
import Experience from './components/Experience';
import Header from './components/Header';
import Opening from './components/Opening';
import Research from './components/Research';
import Skills from './components/Skills';
import Strands from './components/Strands';
import Work from './components/Work';

// detail: a project from portfolioData, { id: 'research' }, or { id: 'contact' }.
export default function Portfolio() {
  const [detail, setDetail] = useState(null);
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

  // Things rise into place the first time they are seen.
  useEffect(() => {
    const seen = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      seen.unobserve(entry.target);
    }), { rootMargin: '0px 0px -8%' });
    document.querySelectorAll('.rise').forEach(element => seen.observe(element));
    return () => seen.disconnect();
  }, []);

  return <>
    <a className="skip-link" href="#main">本文へスキップ</a>
    <Header motion={motion} onMotion={setMotion} onContact={() => setDetail({ id: 'contact' })} />
    <main id="main" tabIndex={-1}>
      <Opening onFocus={setFocus} />
      <Work onOpen={setDetail} />
      <Research onOpen={() => setDetail({ id: 'research' })} />
      <Education />
      <Experience />
      <Skills />
      <About />
      <Contact onOpen={() => setDetail({ id: 'contact' })} />
    </main>
    <Strands paused={Boolean(detail)} focus={focus} motion={motion} onFail={() => setMotion('none')} />
    <DetailDialog content={detail} onClose={() => setDetail(null)} />
  </>;
}
