import { useState } from 'react';
import { PROFILE } from '../lib/content';
import { confirmChord, errorBuzz } from '../lib/audio';
import { ResumeLink } from './ResumeLink';

type Status = 'idle' | 'ready';

export function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [fieldErr, setFieldErr] = useState('');

  const validate = (): boolean => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFieldErr('all fields required — the bucket rejects empty packets');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldErr('that email would not survive validation on my APIs either');
      return false;
    }
    setFieldErr('');
    return true;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      errorBuzz();
      return;
    }
    /* nothing is sent from here: the panel hands over a real mailto link, so a
       blocked or missing mail client can never be reported as a success */
    confirmChord();
    setStatus('ready');
  };

  const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `Portfolio contact — ${name || 'hello'}`,
  )}&body=${encodeURIComponent(`${message}\n\n— ${name} (${email})`)}`;

  const inputCls =
    'w-full hairline bg-transparent px-4 py-3.5 font-monoed text-[14px] text-[rgb(var(--ink))] placeholder:text-[rgb(var(--muted)/0.7)] transition-colors duration-200 focus:border-[rgb(var(--accent-rgb))] focus:outline-none';

  return (
    <section id="contact" className="hairline-t">
      <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-20 sm:px-8 md:py-28 lg:grid-cols-[1fr_1fr]">
        <div className="reveal">
          <span className="label-mono">04 / Contact</span>
          <h2 data-clearzone className="mt-3 font-display text-[clamp(2.6rem,7vw,6rem)] font-semibold uppercase leading-[0.88]">
            Say
            <br />
            <span className="accent">something</span>
            <br />
            nice
          </h2>
          <p data-clearzone className="mt-6 max-w-md font-serifed text-lg leading-relaxed text-[rgb(var(--ink)/0.85)]">
            Recruiting, collaborating, or just want to argue about rate-limiting algorithms? My
            inbox is a <em>well-protected endpoint</em>.
          </p>

          <div className="mt-10 flex flex-col items-start gap-4 font-monoed text-[14px] uppercase tracking-[0.12em]">
            <ResumeLink className="slide-link block w-fit text-[rgb(var(--accent-rgb))] hover:text-[rgb(var(--ink))]">
              <span className="slide-inner">
                <span>résumé ↓</span>
                <span aria-hidden="true">résumé ↓</span>
              </span>
            </ResumeLink>
            <a href={`mailto:${PROFILE.email}`} className="slide-link block w-fit text-muted-warm hover:text-[rgb(var(--ink))]">
              <span className="slide-inner">
                <span>{PROFILE.email}</span>
                <span aria-hidden="true">{PROFILE.email}</span>
              </span>
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="slide-link block w-fit text-muted-warm hover:text-[rgb(var(--ink))]">
              <span className="slide-inner">
                <span>linkedin ↗</span>
                <span aria-hidden="true">linkedin ↗</span>
              </span>
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="slide-link block w-fit text-muted-warm hover:text-[rgb(var(--ink))]">
              <span className="slide-inner">
                <span>github ↗</span>
                <span aria-hidden="true">github ↗</span>
              </span>
            </a>
            <span className="block text-muted-warm">{PROFILE.phone}</span>
          </div>
        </div>

        <div className="reveal">
          {status === 'ready' ? (
            <div className="hairline flex h-full min-h-[320px] flex-col items-start justify-center bg-[rgb(var(--bg2))] p-10">
              <span className="accent font-monoed text-[14px] uppercase tracking-[0.16em]">mailto · not sent</span>
              <h3 className="mt-3 font-display text-4xl font-semibold uppercase">Your message is ready</h3>
              <p className="mt-4 max-w-sm font-serifed text-lg leading-relaxed">
                This page cannot send mail. The button opens the message in your mail app — press
                send there. If nothing opens, write to{' '}
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="accent underline decoration-dotted underline-offset-4"
                >
                  {PROFILE.email}
                </a>
                .
              </p>
              <a
                href={mailto}
                className="accent-bg mt-8 px-6 py-3 font-monoed text-[14px] font-medium uppercase tracking-[0.14em] text-[rgb(var(--bg))] transition-opacity duration-200 hover:opacity-85"
              >
                open mail app →
              </a>
              <button
                type="button"
                onClick={() => {
                  setStatus('idle');
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="mt-4 font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm underline decoration-dotted underline-offset-4 hover:text-[rgb(var(--ink))]"
              >
                write another
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="hairline bg-[rgb(var(--bg2))] p-6 sm:p-10" noValidate>
              <div className="mb-6 flex items-center justify-between font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm">
                <span>
                  <span className="accent">TO</span> / {PROFILE.email}
                </span>
                <span>opens your mail app</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="label-mono mb-2 block">name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className={inputCls}
                    autoComplete="name"
                  />
                </label>
                <label className="block">
                  <span className="label-mono mb-2 block">email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ada@analytical.engine"
                    className={inputCls}
                    autoComplete="email"
                  />
                </label>
              </div>

              <label className="mt-4 block">
                <span className="label-mono mb-2 block">message</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Let's build something that shouldn't exist yet."
                  rows={5}
                  className={`${inputCls} resize-y`}
                />
              </label>

              {fieldErr && (
                <p className="mt-4 font-monoed text-[14px] uppercase tracking-[0.1em] text-[rgb(var(--accent-rgb))]" role="alert">
                  400 — {fieldErr}
                </p>
              )}
              <button
                type="submit"
                className="accent-bg mt-6 w-full px-6 py-4 font-monoed text-[14px] font-medium uppercase tracking-[0.16em] text-[rgb(var(--bg))] transition-opacity duration-200 hover:opacity-85 sm:w-auto"
              >
                compose message →
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
