import { useEffect, useRef } from 'react';
import { ContactLinks } from './About';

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

export default function ContactDialog({ open, onClose }) {
  const ref = useRef(null);
  const backdropPressed = useRef(false);

  useEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    const oldOverflow = document.body.style.overflow;
    document.querySelectorAll('video').forEach(video => video.pause());
    document.body.style.overflow = 'hidden';
    dialog.showModal();

    return () => {
      document.body.style.overflow = oldOverflow;
      if (dialog.open) dialog.close();
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      className="contact-dialog"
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
        <h2 id="dialog-title">連絡する</h2>
        <p>メール、またはこちらのフォームからお問い合わせください</p>
        <ContactLinks />
        <ContactForm />
      </div>
    </dialog>
  );
}
