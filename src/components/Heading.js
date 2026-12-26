// The English line is the display type; the Japanese line names the section and says what it is about.
// A phrase gets its own line from the start: it would wrap while it stretches, and push the page down.
export default function Heading({ id, english, italic, name, children }) {
  return (
    <div className="heading">
      <h2 id={id}><span lang="en" className="rise">{english} <em className={italic.includes(' ') ? 'own-line' : 'one-word'}>{italic}</em></span><span className="heading-ja rise"><strong>{name}</strong>{children}</span></h2>
    </div>
  );
}
