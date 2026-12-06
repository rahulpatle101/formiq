// Holds the two sheets in a portal on <body>. On screen it is a preview dialog (scaled to fit); in print it is the
// only thing on the page (sheets.css), so "Download PDF" is just the browser's print → Save as PDF, with selectable
// text and no extra library. It stays mounted (hidden) while the brief is open so Cmd/Ctrl+P prints the sheets too.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Line } from '@/state/types';
import { COPY } from '@/content/copy';
import { BriefSheets } from './BriefSheets';
import type { BriefModel } from './model';
import './sheets.css';

const SHEET_W = 1056; // 11in at 96 px/in

export function SheetPreview({ open, onClose, onDownload, b, lines, snapshot, date }: {
  open: boolean; onClose: () => void; onDownload: () => void; b: BriefModel; lines: Record<string, Line>; snapshot: string | null; date: string;
}) {
  const scroll = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useLayoutEffect(() => {
    const el = scroll.current;
    if (!el || !open) return;
    const fit = () => setZoom(Math.min(1, (el.clientWidth - 32) / SHEET_W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  // Modal behaviour: focus in, Escape out, Tab stays inside, focus returns to whatever opened it.
  useEffect(() => {
    if (!open) return;
    // Return focus to the "Preview sheets" button that opens this (or whatever had focus, if it isn't there).
    const back = document.querySelector<HTMLElement>('[data-cta="preview"]') ?? (document.activeElement as HTMLElement | null);
    dialog.current?.querySelector<HTMLElement>('[data-sheet-close]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if (e.key !== 'Tab' || !dialog.current) return;
      const f = [...dialog.current.querySelectorAll<HTMLElement>('button, [tabindex="0"]')];
      if (!f.length) return;
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); back?.focus?.(); };
  }, [open, onClose]);

  return createPortal(
    <div ref={dialog} className="sheets-root" data-open={open} role="dialog" aria-modal="true" aria-labelledby="sheets-title" aria-hidden={!open}>
      <div className="sheets-bar">
        <h2 id="sheets-title">{COPY.brief.title}</h2>
        <p className="label hide-md">2 sheets · 11 × 8.5 in landscape · {b.reference}</p>
        <span className="flex-1" />
        <span className="cta-note hide-md">{COPY.brief.take.printHint}</span>
        <button type="button" className="btn btn-sm" data-cta="sheet-download" onClick={onDownload}>{COPY.brief.take.download}</button>
        <button type="button" className="btn btn-ghost btn-sm" data-sheet-close onClick={onClose}>Close</button>
      </div>
      <div ref={scroll} className="sheets-scroll" tabIndex={0} aria-label="Sheet preview">
        <div style={{ zoom }} className="sheets-stack">
          <BriefSheets b={b} lines={lines} snapshot={snapshot} date={date} />
        </div>
      </div>
    </div>,
    // The film provides a host inside its own layer stack so captions and brand stay on top; the app uses <body>.
    document.querySelector('[data-sheet-host]') ?? document.body,
  );
}
