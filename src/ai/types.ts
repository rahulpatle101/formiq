// The contract between the interface and any assistant — today a deterministic simulation, later a server-side LLM.
// An assistant may only *describe* UI changes using this closed vocabulary; it can never run code or touch the DOM.
import type { LayoutId, Line, Panel, ProjectState, RequirementKey, Requirements, SceneTarget } from '../state/types.ts';

export type AssistantAction =
  | { type: 'highlight'; itemIds: string[]; reason: string }
  | { type: 'setLayout'; layout: LayoutId }
  | { type: 'setCondition'; condition: Line['condition'] }
  | { type: 'focusScene'; target: SceneTarget }
  | { type: 'compare'; itemIds: [string, string] }
  | { type: 'flagMissing'; fields: RequirementKey[] }
  | { type: 'patchRequirements'; patch: Partial<Requirements> }
  | { type: 'focus'; panel: Panel }
  | { type: 'openEnquiry' };

export type ResponseKind = 'answer' | 'guardrail' | 'fallback';

export interface AssistantResponse {
  kind: ResponseKind;
  intent: string;
  /** Paragraphs, revealed in order. */
  blocks: string[];
  actions: AssistantAction[];
  /** One useful follow-up question, per the brief: ask, never assume. */
  followUp?: string;
  /** Short facts the assistant extracted from the user's own words. */
  noted?: string[];
  suggestions?: string[];
}

export interface AssistantRequest {
  question: string;
  snapshot: ProjectState;
}

export interface ConciergeAdapter {
  /** Shown in the UI. A simulation must say so. */
  readonly label: string;
  readonly live: boolean;
  respond(req: AssistantRequest, signal: AbortSignal): Promise<AssistantResponse>;
}

export class AssistantUnavailableError extends Error {}
