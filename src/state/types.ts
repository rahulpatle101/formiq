import type { CategoryId, Condition } from '../data/equipment.ts';

/** Structured enquiry requirements. `null` always means "unknown" — never silently assumed. */
export interface Requirements {
  intent: 'buy' | 'sell' | 'service' | null;
  floorAreaSqFt: number | null;
  clearHeightFt: number | null;
  location: string | null;
  application: string | null;
  palletSize: string | null;
  palletWeightLb: number | null;
  positionsTarget: number | null;
  condition: 'new' | 'used' | 'either' | null;
  existingManufacturer: string | null;
  budgetUsd: number | null;
  freightInstall: 'required' | 'not required' | 'unsure' | null;
  timeline: string | null;
}
export type RequirementKey = keyof Requirements;

export interface Line {
  qty: number;
  condition: Condition;
  included: boolean;
}

export type LayoutId = 'selective' | 'density';
export type Panel = 'overview' | 'scene' | 'charts' | 'shortlist' | 'compare' | 'enquiry';
/** Where the scene camera frames, when the assistant points at something. */
export type SceneTarget = 'overview' | 'selective' | 'density' | 'both' | 'staging';
/** A rack in the scene: which kind and its index within that kind. */
export interface RackRef { kind: 'sel' | 'lane' | 'cant'; index: number }

export interface Highlight {
  itemIds: string[];
  categories: CategoryId[];
  reason: string;
  /** Changes on every highlight so the same items can pulse again. */
  token: number;
}

export interface ChangeEvent {
  source: 'ai' | 'user';
  summary: string;
  token: number;
}

export type EnquiryStatus = 'closed' | 'editing' | 'sending' | 'sent';

/** The six scenes of the hero journey, in order. */
export type JourneyStage = 'arrival' | 'intake' | 'understanding' | 'discovery' | 'refine' | 'brief';
export const STAGES: JourneyStage[] = ['arrival', 'intake', 'understanding', 'discovery', 'refine', 'brief'];

/** What Undo restores. */
export interface Snapshot {
  lines: Record<string, Line>;
  layout: LayoutId;
  condition: 'new' | 'used';
  edited: boolean;
  requirements: Requirements;
  label: string;
  source: 'ai' | 'user';
}

export interface ProjectState {
  requirements: Requirements;
  lines: Record<string, Line>;
  /** Scene preset (geometry). */
  layout: LayoutId;
  /** Price preset (new/used steel) — changes cost and finish, never geometry. */
  condition: 'new' | 'used';
  /** Line items edited away from the preset. */
  edited: boolean;
  selected: RackRef | null;
  sceneFocus: { target: SceneTarget; token: number } | null;
  highlight: Highlight | null;
  compare: [string, string];
  /** Fields the assistant has flagged as needed before a quote. */
  flagged: RequirementKey[];
  enquiry: { status: EnquiryStatus; notes: string };
  lastChange: ChangeEvent | null;
  /** Fields that changed most recently, so the UI can mark them. */
  touched: RequirementKey[];
  /** Where the customer is in the hero journey, and the furthest scene they have reached. */
  journey: { stage: JourneyStage; reached: JourneyStage; example: boolean };
  /** Guided intake progress: which question is showing and what was answered (ids from journey/intake.ts). */
  intake: { step: number; answers: Partial<Record<'store' | 'access' | 'condition', string>> };
  /** Undo stack, newest last. */
  history: Snapshot[];
}
