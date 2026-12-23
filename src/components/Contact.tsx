import { useState } from 'react';
import { PROFILE, emailLink } from '../lib/content';
import { confirmChord, errorBuzz } from '../lib/audio';
import { ResumeLink } from './ResumeLink';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

export function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [fieldErr, setFieldErr] = useState('');
  const [copyLabel, setCopyLabel] = useState('Copy email');

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copy failed');
    }
    window.setTimeout(() => setCopyLabel('Copy email'), 2000);
  };

  const validate = (): boolean => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFieldErr('Fill in name, email and message.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldErr('Enter a valid email address.');
      return false;
    }
    setFieldErr('');
    return true;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (!validate()) {
      errorBuzz();
      return;
    }
    if (!WEB3FORMS_KEY) {
      errorBuzz();
      setFieldErr('The form is not configured yet. Email me directly instead.');
      setStatus('error');
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          subject: `Portfolio contact: ${name.trim()}`,
          botcheck,
        }),
      });
      const data = (await res.json()) as { success?: boolean; message?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'The message did not send.');
      }
      confirmChord();
      setStatus('sent');
    } catch (err) {
      errorBuzz();
      setFieldErr(err instanceof Error ? err.message : 'The message did not send. Try email directly.');
      setStatus('error');
    }
  };

  const writeLink = emailLink(
    `Portfolio contact: ${name || 'hello'}`,
    `${message}\n\n${name} (${email})`,
  );

  return (
    <section id="contact" className="border-t border-[rgb(var(--ink)/0.1)]">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-10 md:py-28 lg:grid-cols-12 lg:gap-12">
        <div className="reveal lg:col-span-5" data-clearzone>
          <h2 className="font-display text-[clamp(2rem,4.5vw,3.25rem)] font-bold leading-[1] tracking-[-0.03em]">
            Contact
          </h2>
          <p className="mt-4 max-w-[44ch] text-[16px] leading-[1.6] text-[rgb(var(--ink)/0.85)]">
            Hiring for an internship or a 2027 new-grad role, or want to talk about a build? Email
            me directly, or send the form.
          </p>

          <div className="mt-8 flex flex-col items-start gap-3.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <a href={emailLink()} target="_blank" rel="noreferrer" className="link-row">
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="link-row text-[13px] text-[rgb(var(--muted))]"
              >
                {copyLabel}
              </button>
            </div>
            <ResumeLink className="link-row">Download resume</ResumeLink>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="link-row">
              LinkedIn
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="link-row">
              GitHub
            </a>
            <a href={PROFILE.whatsapp} target="_blank" rel="noreferrer" className="link-row">
              WhatsApp
            </a>
            <span className="text-[15px] text-[rgb(var(--muted))]">{PROFILE.phone}</span>
          </div>
        </div>

        <div className="reveal lg:col-span-7">
          {status === 'sent' ? (
            <div className="panel flex min-h-[360px] flex-col items-start justify-center p-7 sm:p-10">
              <p className="font-mono text-[11px] text-[rgb(var(--accent-rgb))]">Delivered</p>
              <h3 className="mt-2 font-display text-[clamp(1.8rem,3.5vw,2.5rem)] font-bold leading-none tracking-[-0.02em]">
                Message sent
              </h3>
              <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.6] text-[rgb(var(--ink)/0.85)]">
                Thanks, {name}. Your message went straight to{' '}
                <span className="font-medium text-[rgb(var(--accent-rgb))]">{PROFILE.email}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus('idle');
                  setName('');
                  setEmail('');
                  setMessage('');
                  setFieldErr('');
                }}
                className="btn btn-secondary mt-8"
              >
                Write another
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="panel p-6 sm:p-8" noValidate>
              <input
                type="checkbox"
                name="botcheck"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
              />
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[16px] font-semibold">Send a message</h3>
                <span className="font-mono text-[11px] text-[rgb(var(--muted))]">
                  Goes to {PROFILE.email}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-[13px] font-medium">Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="field"
                    autoComplete="name"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-[13px] font-medium">Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="field"
                    autoComplete="email"
                  />
                </label>
              </div>

              <label className="mt-4 block">
                <span className="mb-2 block text-[13px] font-medium">Message</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the role or the project."
                  rows={5}
                  className="field resize-y"
                />
              </label>

              {fieldErr && (
                <p className="mt-4 text-[14px] font-medium text-[rgb(var(--accent-rgb))]" role="alert">
                  {fieldErr}{' '}
                  {status === 'error' && (
                    <a
                      href={writeLink}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-4"
                    >
                      Open Gmail
                    </a>
                  )}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="btn btn-primary mt-6 w-full disabled:opacity-60 sm:w-auto"
              >
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
