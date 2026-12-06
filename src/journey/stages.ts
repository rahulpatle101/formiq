// Which scene an assistant answer belongs in. The assistant can be asked anything at any point; when its answer changes
// the layout, prices or the enquiry, the workspace moves forward to the scene where that change is visible.
import { STAGES, type JourneyStage } from '../state/types.ts';

interface StepLike { action?: { type: string }; focus?: string; openEnquiry?: boolean }

const idx = (s: JourneyStage) => STAGES.indexOf(s);

export function stageFor(steps: StepLike[], current: JourneyStage): JourneyStage | null {
  let want: JourneyStage | null = null;
  const atLeast = (s: JourneyStage) => { if (!want || idx(s) > idx(want)) want = s; };
  for (const s of steps) {
    if (s.openEnquiry) atLeast('brief');
    const t = s.action?.type;
    if (s.focus === 'charts' || s.focus === 'compare' || s.focus === 'shortlist') atLeast('refine');
    if (s.focus === 'scene') atLeast('discovery');
    if (t === 'setCondition' || t === 'setConditions' || t === 'setPresetCondition') atLeast('refine');
    else if (t === 'setLayout' || t === 'focusScene' || t === 'highlight' || t === 'select' || t === 'setQty' || t === 'toggleIncluded' || t === 'compare') atLeast('discovery');
    else if (t === 'flagMissing' || t === 'patchRequirements') atLeast('understanding');
  }
  return want && idx(want) > idx(current) ? want : null;
}
