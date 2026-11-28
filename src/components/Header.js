import { useState } from 'react';
import { ArrowUpRight, Menu, X, Pause, Play } from 'lucide-react';
export default function Header({ activeSection, motionEnabled, reducedMotion, onToggleMotion }) {
  const [open, setOpen] = useState(false);
  const links = [['approach', 'Approach'], ['work', 'Work'], ['research', 'Research'], ['education', 'Education'], ['journey', 'Experience'], ['about', 'About']];
  return <header className="site-header">
    <a className="wordmark" href="#home" aria-label="Sakai トップへ">sakai<span>.</span></a>
    <span className="header-note">PORTFOLIO</span>
    <button className="menu-toggle" aria-label={open ? 'メニューを閉じる' : 'メニューを開く'} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav id="main-navigation" aria-label="メインナビゲーション" className={open ? 'main-nav is-open' : 'main-nav'}>
      {links.map(([id, label]) => <a href={'#' + id} key={id} aria-current={activeSection === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
      <a href="#contact" className="nav-contact" onClick={() => setOpen(false)}>Let’s talk <ArrowUpRight size={16} /></a>
    </nav>
    <button className="motion-toggle" onClick={onToggleMotion} disabled={reducedMotion} aria-label={reducedMotion ? '端末の設定に合わせて動きを軽減中' : motionEnabled ? 'アニメーションを停止' : 'アニメーションを再開'} title={reducedMotion ? '端末の設定に合わせて動きを軽減中' : motionEnabled ? 'アニメーションを停止' : 'アニメーションを再開'}>{motionEnabled ? <Pause size={15} /> : <Play size={15} />}</button>
    <div className="reading-progress" aria-hidden="true" />
  </header>;
}

