// Round 4 (2026-12-06): hero value proposition. Founder approved angle 3; its strings now live in src/content/copy.ts
// (arrival.title, arrival.sub, arrival.proof). This file keeps the three angles as the record shown on /art-direction/.
// Rules as in copy.ts: buyer words, no AI-led claims, no promised times, every figure computed from the sample data.

export type HeroAngleId = '1' | '2' | '3';

export interface HeroAngle {
  id: HeroAngleId;
  name: string;
  /** The buyer need this angle leads with. */
  need: string;
  title: readonly [string, string];
  sub: string;
  risk: string;
}

export const HERO_ANGLES: Record<HeroAngleId, HeroAngle> = {
  '1': {
    id: '1',
    name: 'See it before you call',
    need: 'A price and a picture now, without a sales call first.',
    title: ['See your racking layout and a rough cost', 'before you talk to anyone.'],
    sub: 'Two layouts in 3D, new and used steel. Answer what you know; the rest stays open.',
    risk: 'The longest headline. “Rough cost” has to stay clearly labelled as a sample estimate.',
  },
  '2': {
    id: '2',
    name: 'New or used, side by side',
    need: 'Know whether used racking is worth it.',
    title: ['New or used racking?', 'See both, priced side by side.'],
    sub: 'Same layout, two estimates, and what each price leaves out.',
    risk: 'Narrower: says less about getting the quote itself.',
  },
  '3': {
    id: '3',
    name: 'One brief, a real quote',
    need: 'Get a quote without rounds of follow-up questions.',
    title: ['Get a racking quote', 'without the back-and-forth.'],
    sub: 'Answer what you know. See the layout, a rough cost and what’s still open, then send one brief.',
    risk: 'The least visual; doesn’t point at the 3D.',
  },
};

export const APPROVED: HeroAngleId = '3';
