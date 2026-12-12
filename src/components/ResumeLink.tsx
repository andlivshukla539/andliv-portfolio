import type { ReactNode } from 'react';

/* One place to find the CV: any .pdf in src/assets becomes the résumé link.
   Doing it at build time means a missing file renders no button at all —
   the SPA fallback can never answer the link with the homepage. */
const PDFS = import.meta.glob('../assets/*.pdf', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const HREF = Object.values(PDFS)[0];

export function ResumeLink({ className, children }: { className?: string; children: ReactNode }) {
  if (!HREF) return null;
  return (
    <a href={HREF} download className={className} title="Download résumé (PDF)">
      {children}
    </a>
  );
}
