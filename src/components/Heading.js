// The English line is the display type; the Japanese line names the section and says what it is about.
export default function Heading({ as: Tag = 'h2', id, english, italic, name, children }) {
  return (
    <div className="heading">
      <Tag id={id}><span lang="en">{english} <em className={italic.includes(' ') ? 'own-line' : 'one-word'}>{italic}</em></span><span className="heading-ja rise"><strong>{name}</strong>{children}</span></Tag>
    </div>
  );
}
