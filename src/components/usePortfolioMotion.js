import { useEffect, useState } from 'react';

const SECTION_IDS = ['home', 'approach', 'work', 'research', 'education', 'journey', 'about', 'contact'];

export default function usePortfolioMotion(rootRef) {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ));
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const enabled = !paused && !reduced;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const targets = root.querySelectorAll('.approach-step, .education-feature, .field-challenge, .section-heading, .project-card, .profile-facts, .udemy-activity, .research-main, .research-feature, .research-metric, .publication, .experience-row, .contact-title');
    targets.forEach(target => target.classList.add('reveal-item'));
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -32px 0px' });
    targets.forEach(target => revealObserver.observe(target));

    // Pause continuous CSS animations when their containers leave the viewport.
    const animatedContainers = root.querySelectorAll('.hero-v2, .focus-chart');
    const animationObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view', 'has-entered');
        } else {
          entry.target.classList.remove('is-in-view');
        }
      });
    }, { threshold: 0 });
    animatedContainers.forEach(el => animationObserver.observe(el));

    const syncVisibility = () => {
      root.dataset.hidden = document.hidden ? 'true' : 'false';
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);

    // Cache layout metrics on resize / root size change so scrolling does zero layout reads
    // and never writes CSS custom properties to the root container.
    const progressBar = root.querySelector('.reading-progress');
    const sections = SECTION_IDS.map(id => document.getElementById(id)).filter(Boolean);
    let sectionOffsets = [];
    let maxScroll = 0;
    let viewportHeight = window.innerHeight;
    let lastProgress = '';
    let lastActive = 'home';
    let scrollFrame = 0;
    let measureFrame = 0;

    const updateScroll = () => {
      scrollFrame = 0;
      const y = window.scrollY;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      const progressStr = progress.toFixed(4);
      if (progressBar && progressStr !== lastProgress) {
        lastProgress = progressStr;
        progressBar.style.transform = `scaleX(${progressStr})`;
      }
      const threshold = y + viewportHeight * 0.4;
      let active = 'home';
      for (let i = 0; i < sectionOffsets.length; i++) {
        if (sectionOffsets[i].top <= threshold) active = sectionOffsets[i].id;
        else break;
      }
      if (active !== lastActive) {
        lastActive = active;
        setActiveSection(active);
      }
    };

    const measureLayout = () => {
      measureFrame = 0;
      const y = window.scrollY;
      viewportHeight = window.innerHeight;
      maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
      sectionOffsets = sections.map(section => ({
        id: section.id,
        top: section.getBoundingClientRect().top + y,
      }));
      updateScroll();
    };

    const scheduleScroll = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); };
    const scheduleMeasure = () => { if (!measureFrame) measureFrame = requestAnimationFrame(measureLayout); };

    let disposed = false;
    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(root);

    measureLayout();
    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    document.fonts?.ready.then(() => { if (!disposed) scheduleMeasure(); });

    return () => {
      disposed = true;
      revealObserver.disconnect();
      animationObserver.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(measureFrame);
      document.removeEventListener('visibilitychange', syncVisibility);
      window.removeEventListener('scroll', scheduleScroll);
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [rootRef]);

  return { enabled, reduced, activeSection, toggleMotion: () => setPaused(value => !value) };
}
