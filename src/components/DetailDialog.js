import { useEffect, useRef } from 'react';
import { ContactLinks } from './About';
import ProjectDetails, { ProductScreenshot, ProjectFacts } from './ProjectDetails';
import ResearchDetails from './ResearchDetails';

function ContactForm() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://embed.typeform.com/next/embed.js';
    script.async = true;
    document.body.appendChild(script);
    return () => script.remove();
  }, []);

  return <div className="contact-embed"><div data-tf-live="01J9QJT98TM82AF4W16PW61QKE" /></div>;
}

function DialogContent({ content }) {
  if (content.id === 'contact') {
    return (
      <>
        <h2 id="dialog-title">連絡する</h2>
        <p>メール、またはこちらのフォームからお問い合わせください</p>
        <ContactLinks />
        <ContactForm />
      </>
    );
  }

  if (content.id === 'research') return <ResearchDetails />;
  if (content.caseStudy) return <ProjectDetails project={content} />;

  return (
    <>
      <p className="list-meta">{content.category} / {content.year}{content.status && ` ／ ${content.status}`}</p>
      <h2 id="dialog-title">{content.title}</h2>
      {content.facts && (
        <>
          <p className="project-concept">{content.concept || content.description}</p>
          <ProjectFacts facts={content.facts} />
        </>
      )}
      {content.url && <a href={content.url} target="_blank" rel="noreferrer">サイトを開く <span aria-hidden="true">↗</span></a>}
      {content.images?.map(image => <ProductScreenshot key={image.src} image={image} />)}
      <p>{content.overview}</p>
      {content.hardship && <div className="dialog-section"><h3>一番苦労したこと</h3><p>{content.hardship}</p></div>}
      <ul className="list-tags">{content.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
    </>
  );
}

export default function DetailDialog({ content, onClose }) {
  const ref = useRef(null);
  const backdropPressed = useRef(false);
  const isOpen = Boolean(content);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = ref.current;
    const oldOverflow = document.body.style.overflow;
    document.querySelectorAll('video').forEach(video => video.pause());
    document.body.style.overflow = 'hidden';
    dialog.showModal();

    return () => {
      document.body.style.overflow = oldOverflow;
      if (dialog.open) dialog.close();
    };
  }, [isOpen]);

  if (!content) return null;

  return (
    <dialog
      ref={ref}
      className="detail-dialog"
      aria-labelledby="dialog-title"
      onClose={event => { if (!event.currentTarget.open) onClose(); }}
      onPointerDown={event => { backdropPressed.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (event.target === event.currentTarget && backdropPressed.current) event.currentTarget.close();
      }}
    >
      <div className="dialog-toolbar">
        <button type="button" className="dialog-close" onClick={() => ref.current.close()} aria-label="閉じる" autoFocus>×</button>
      </div>
      <div className="dialog-body">
        <DialogContent content={content} />
      </div>
    </dialog>
  );
}
