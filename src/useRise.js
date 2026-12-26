import { useEffect } from 'react';

// Things rise into place the first time they are seen.
export default function useRise() {
  useEffect(() => {
    const seen = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      seen.unobserve(entry.target);
    }), { rootMargin: '0px 0px -8%' });
    document.querySelectorAll('.rise').forEach(element => seen.observe(element));
    return () => seen.disconnect();
  }, []);
}
