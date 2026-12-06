// The pallet spaces as a rod field: one rod ≈ 3 spaces in the sketch. Tall bright rods are pallets a forklift can
// reach directly; short dim rods sit behind another pallet (drive-in lanes). So "more spaces, less reach" is visible
// at a glance. Decorative (aria-hidden): the same numbers are in the headline and its live region.
import { useEffect, useRef } from 'react';
import { int } from '@/lib/format';

const PER_ROD = 3;

export function RodField({ positions, selectivity }: { positions: number; selectivity: number }) {
  const total = Math.ceil(positions / PER_ROD);
  const reach = Math.round(total * selectivity);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; }, []);

  return (
    <div className="rods-wrap" aria-hidden>
      <div className="rods">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`rod ${i < reach ? 'is-reach' : 'is-deep'}`} style={{ ['--i' as string]: mounted.current ? Math.max(0, i - (total - 30)) : i }} />
        ))}
      </div>
      <p className="rods-key">
        <span><i className="rod-k is-reach" />{int(Math.round(positions * selectivity))} within reach</span>
        {reach < total && <span><i className="rod-k is-deep" />{int(positions - Math.round(positions * selectivity))} behind another pallet</span>}
        <span className="text-ink-3">1 rod ≈ {PER_ROD} spaces · sketch, not a capacity</span>
      </p>
    </div>
  );
}
