// Shared pieces of every scene: the numbered heading and the CTA bar (one dominant action, one quiet alternative).
import type { ReactNode } from 'react';
import { STAGES, type JourneyStage } from '@/state/types';

export const STAGE_LABEL: Record<JourneyStage, string> = {
  arrival: 'Welcome',
  intake: 'Your needs',
  understanding: 'Summary',
  discovery: 'Options',
  refine: 'Fine-tune',
  brief: 'Project brief',
};

export const stageNo = (s: JourneyStage) => String(STAGES.indexOf(s) + 1).padStart(2, '0');

export function SceneHead({ stage, title, sub, id }: { stage: JourneyStage; title: ReactNode; sub?: ReactNode; id: string }) {
  return (
    <header className="scene-head">
      <p className="label" data-reveal>{stageNo(stage)} / <b>{STAGE_LABEL[stage]}</b></p>
      <h2 id={id} className="scene-title" tabIndex={-1} data-scene-title data-reveal>{title}</h2>
      {sub && <p className="scene-sub" data-reveal>{sub}</p>}
    </header>
  );
}

interface Cta { label: string; onClick: () => void; disabled?: boolean; item?: string; quiet?: boolean }

export function CtaBar({ primary, secondary, note }: { primary?: Cta; secondary?: Cta; note?: ReactNode }) {
  return (
    <div className="cta-bar" data-reveal>
      {secondary && (
        <button type="button" className="btn btn-ghost cta-secondary" onClick={secondary.onClick} disabled={secondary.disabled} data-cta={secondary.item ?? 'secondary'}>{secondary.label}</button>
      )}
      <span className="flex-1" />
      {note && <span className="cta-note">{note}</span>}
      {primary && (
        <button type="button" className={`btn cta-primary ${primary.quiet ? '' : 'btn-primary'}`} onClick={primary.onClick} disabled={primary.disabled} data-cta={primary.item ?? 'primary'}>
          {primary.label}{!primary.quiet && <span aria-hidden className="cta-arrow">→</span>}
        </button>
      )}
    </div>
  );
}
