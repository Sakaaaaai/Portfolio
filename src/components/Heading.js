import { useRef } from 'react';
import useThreads from '../useThreads';

// The English line is the display type; the Japanese line names the section and says what it is about.
export default function Heading({ as: Tag = 'h2', id, english, italic, name, children }) {
  const text = useRef(null);
  const canvas = useRef(null);
  useThreads(text, canvas);

  return (
    <div className="heading">
      <canvas ref={canvas} aria-hidden="true" />
      <Tag id={id}><span ref={text} lang="en">{english} <em className={italic.includes(' ') ? 'own-line' : 'one-word'}>{italic}</em></span><span className="heading-ja rise"><strong>{name}</strong>{children}</span></Tag>
    </div>
  );
}
