import { useEffect, useRef, useState } from 'react';
import { ContactLinks } from './About';
import Thread from './Thread';

let draft = {}; // what has been typed, so that closing the dialog by mistake does not lose it

// Sends to worker.mjs, which checks the same limits.
function ContactForm() {
  const [state, setState] = useState('');
  const sending = state === 'sending';

  const send = async event => {
    event.preventDefault();
    if (sending) return;
    const body = new FormData(event.currentTarget);
    const typed = draft;
    setState('sending');
    const sent = await fetch('/api/contact', { method: 'POST', body }).then(answer => answer.ok, () => false);
    if (sent && draft === typed) draft = {}; // a newer draft may have been started in the meantime
    setState(sent ? 'sent' : 'failed');
  };

  if (state === 'sent') return <p className="contact-sent" tabIndex={-1} ref={text => text?.focus()}><strong>送信しました</strong>ありがとうございます。内容を確認してご連絡します</p>;

  return (
    <form className="contact-form" onSubmit={send} onInput={({ target }) => { draft = { ...draft, [target.name]: target.value }; }}>
      <label>お名前<input readOnly={sending} name="name" autoComplete="name" required maxLength={100} defaultValue={draft.name} /></label>
      <label>メールアドレス<input readOnly={sending} name="email" type="email" autoComplete="email" required maxLength={254} pattern="[^\s@]+@[^\s@]+\.[^\s@]+" title="例：name@example.com" defaultValue={draft.email} /></label>
      <label>内容<textarea readOnly={sending} name="message" rows={5} required maxLength={4000} defaultValue={draft.message} /></label>
      {state === 'failed' && <p role="alert">送信できませんでした。時間をおいてもう一度送るか、メールで直接ご連絡ください</p>}
      <button type="submit" className="go go-large">{sending ? '送信中…' : '送信する'}<Thread /></button>
    </form>
  );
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
        <div>
          <h2 id="dialog-title">連絡する</h2>
          <p>フォーム、またはメールでお気軽にどうぞ</p>
          <ContactLinks />
        </div>
        <ContactForm />
      </div>
    </dialog>
  );
}
