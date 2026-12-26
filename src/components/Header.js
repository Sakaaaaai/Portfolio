import { useEffect, useRef, useState } from 'react';

const links = [['approach', 'Approach'], ['work', 'Work'], ['research', 'Research'], ['education', 'Education'], ['journey', 'Experience'], ['skills', 'Skills'], ['about', 'About']];

// home: what comes before #work in a link. '/' on the pages other than the top page.
export default function Header({ home = '', motion, onMotion, onContact }) {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState('');
  const toggle = useRef(null);

  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section[id]')];
    let frame = 0;
    const update = () => {
      frame = 0;
      const threshold = window.innerHeight * 0.4;
      let id = '';
      for (let i = 0; i < sections.length; i += 1) {
        if (sections[i].getBoundingClientRect().top <= threshold) id = sections[i].id;
      }
      setHere(id === 'steps' ? 'approach' : id);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll('main, .skip-link');
    const wide = window.matchMedia('(min-width: 1021px)');
    const close = () => setOpen(false);
    const escape = event => { if (event.key === 'Escape') { toggle.current.focus(); close(); } };
    document.body.style.overflow = 'hidden';
    behind.forEach(element => { element.inert = true; });
    window.addEventListener('keydown', escape);
    wide.addEventListener('change', close);
    return () => {
      document.body.style.overflow = '';
      behind.forEach(element => { element.inert = false; });
      window.removeEventListener('keydown', escape);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <header className={'dock' + (open ? ' is-open' : '')}>
      <a className="wordmark" href={home + '#home'} aria-label="酒井 真彦 トップへ" onClick={() => setOpen(false)}>sakai<span>.</span></a>
      <button ref={toggle} type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'メニューを閉じる' : 'メニューを開く'} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="site-nav" aria-label="メイン">
        {links.map(([id, name]) => <a key={id} lang="en" href={home + '#' + id} aria-current={here === id ? 'location' : undefined} onClick={() => setOpen(false)}>{name}</a>)}
        <button type="button" className="nav-contact" lang="en" aria-haspopup="dialog" onClick={() => { toggle.current.focus(); setOpen(false); onContact(); }}>Contact</button>
      </nav>
      {motion !== 'none' && <button type="button" className={'motion-toggle' + (motion === 'still' ? ' is-still' : '')} aria-label={motion === 'still' ? '線を動かす' : '線の動きを止める'} onClick={() => onMotion(motion === 'still' ? 'moving' : 'still')}><i /></button>}
    </header>
  );
}
