// The site's arrow: a wavy thread that stretches out straight when its link is pointed at or pressed.
export default function Thread() {
  return (
    <svg className="thread" viewBox="0 0 48 20" aria-hidden="true">
      <path className="thread-line" d="M2 10C5 2 9 2 12 10S19 18 22 12.5S28 10 38 10" />
      <path className="thread-head" d="M31 3L38 10L31 17" />
    </svg>
  );
}
