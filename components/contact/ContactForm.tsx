'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from './ContactForm.module.css';
import { useSound } from '../system/SoundProvider';
import { EMAIL } from '@/lib/constants';

type Status = 'idle' | 'loading' | 'success' | 'error';

const STORE_MARSHAL_SUBJECT = 'Help with my Store Marshal report';

/**
 * Tells the form whether the visitor came from Store Marshal (/contact?from=store-marshal).
 * It renders nothing and sits in its own Suspense boundary, so the page stays static and the form
 * itself is never swapped out while someone is typing.
 */
function ReferralCheck({ onChange }: { onChange: (fromStoreMarshal: boolean) => void }) {
  const fromStoreMarshal = useSearchParams().get('from') === 'store-marshal';
  useEffect(() => onChange(fromStoreMarshal), [fromStoreMarshal, onChange]);
  return null;
}

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [fromStoreMarshal, setFromStoreMarshal] = useState(false);
  const { chime, type } = useSound();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'loading') return;

    const form = e.currentTarget; // capture before the await — currentTarget is null afterwards
    const data = Object.fromEntries(new FormData(form).entries());

    setStatus('loading');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setStatus('success');
        chime();
        form.reset();
      } else {
        const body = await res.json().catch(() => ({}));
        setErrorMsg(typeof body?.error === 'string' ? body.error : '');
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-describedby="form-status">
      <Suspense fallback={null}>
        <ReferralCheck onChange={setFromStoreMarshal} />
      </Suspense>

      <div className={styles.group}>
        <label className={styles.label} htmlFor="name">Name</label>
        <input id="name" name="name" type="text" className={styles.input} required maxLength={120} autoComplete="name" placeholder="Jane Doe" onKeyDown={type} />
      </div>
      <div className={styles.group}>
        <label className={styles.label} htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className={styles.input} required maxLength={200} autoComplete="email" placeholder="jane@example.com" onKeyDown={type} />
      </div>
      <div className={styles.group}>
        <label className={styles.label} htmlFor="subject">Subject</label>
        {/* A default, not a value: browsers ignore it once the visitor has typed in the field */}
        <input id="subject" name="subject" type="text" className={styles.input} required maxLength={200} placeholder="Project inquiry" defaultValue={fromStoreMarshal ? STORE_MARSHAL_SUBJECT : undefined} onKeyDown={type} />
      </div>
      <div className={styles.group}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor="message">Message</label>
          {fromStoreMarshal && (
            <p id="message-hint" className={styles.hint}>Copied your findings? Paste them here.</p>
          )}
        </div>
        <textarea id="message" name="message" className={styles.textarea} required maxLength={5000} placeholder="Tell me about your project..." aria-describedby={fromStoreMarshal ? 'message-hint' : undefined} onKeyDown={type}></textarea>
      </div>

      {/* Honeypot: hidden from people and screen readers; spam bots fill it in and get silently dropped */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" className={styles.submit} disabled={status === 'loading'} aria-busy={status === 'loading'}>
        {status === 'loading' ? 'Sending…' : 'Send Message'}
      </button>

      <div id="form-status" role="status" aria-live="polite" className={styles.status}>
        {status === 'success' && (
          <p className={styles.success}>Message sent — thanks! I&apos;ll get back to you soon.</p>
        )}
        {status === 'error' && (
          <p className={styles.error}>
            {errorMsg || 'Something went wrong.'} You can also email me directly at{' '}
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        )}
      </div>
    </form>
  );
}
