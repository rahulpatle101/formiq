// Editable requirement fields, shared by Understanding ("Edit requirements") and the project brief. Commit on blur/Enter
// through the same validated reducer action the assistant uses; an empty field is stored as unknown, never guessed.
import { QUOTE_FIELDS } from '@/state/derive';
import type { RequirementKey, Requirements } from '@/state/types';
import { useStore } from '@/state/store';

export type FieldDef = { key: RequirementKey; kind: 'number' | 'text' | 'select'; suffix?: string; options?: string[]; placeholder?: string };

export const GROUPS: { title: string; fields: FieldDef[] }[] = [
  { title: 'Site', fields: [
    { key: 'floorAreaSqFt', kind: 'number', suffix: 'sq ft' },
    { key: 'clearHeightFt', kind: 'number', suffix: 'ft', placeholder: 'Underside of sprinklers' },
    { key: 'location', kind: 'text', placeholder: 'City, state' },
  ] },
  { title: 'Storage', fields: [
    { key: 'application', kind: 'text', placeholder: 'e.g. palletized dry goods' },
    { key: 'palletSize', kind: 'text', placeholder: 'e.g. 48×40 in' },
    { key: 'palletWeightLb', kind: 'number', suffix: 'lb', placeholder: 'Heaviest expected' },
    { key: 'positionsTarget', kind: 'number', placeholder: 'Pallet positions' },
  ] },
  { title: 'Preferences', fields: [
    { key: 'intent', kind: 'select', options: ['buy', 'sell', 'service'] },
    { key: 'condition', kind: 'select', options: ['new', 'used', 'either'] },
    { key: 'existingManufacturer', kind: 'text', placeholder: 'If adding to existing rack' },
    { key: 'freightInstall', kind: 'select', options: ['required', 'not required', 'unsure'] },
  ] },
  { title: 'Commercial', fields: [
    { key: 'budgetUsd', kind: 'number', suffix: 'USD' },
    { key: 'timeline', kind: 'text', placeholder: 'e.g. within 8 weeks' },
  ] },
];

export const FIELD_LABEL = Object.fromEntries(QUOTE_FIELDS.map((f) => [f.key, f])) as Record<RequirementKey, (typeof QUOTE_FIELDS)[number]>;

export function Field({ f, prefix = 'req' }: { f: FieldDef; prefix?: string }) {
  const { state, dispatch } = useStore();
  const v = state.requirements[f.key];
  const missing = v === null;
  const id = `${prefix}-${f.key}`;
  const commit = (raw: string) => {
    const value = raw.trim() === '' ? null : f.kind === 'number' ? Number(raw) : raw;
    dispatch({ type: 'patchRequirements', patch: { [f.key]: value } as Partial<Requirements>, source: 'user' });
  };
  return (
    <div className="field" data-missing={missing}>
      <label htmlFor={id}>{FIELD_LABEL[f.key].label}{f.suffix ? ` · ${f.suffix}` : ''}</label>
      {f.kind === 'select' ? (
        <select id={id} name={f.key} value={v === null ? '' : String(v)} onChange={(e) => commit(e.target.value)}>
          <option value="">Unknown</option>
          {f.options!.map((o) => <option key={o} value={o}>{o[0].toUpperCase() + o.slice(1)}</option>)}
        </select>
      ) : (
        <input id={id} name={f.key} autoComplete="off" key={`${f.key}-${String(v)}`} type={f.kind === 'number' ? 'number' : 'text'} inputMode={f.kind === 'number' ? 'numeric' : undefined}
          defaultValue={v === null ? '' : String(v)} placeholder={f.placeholder ?? 'Unknown'}
          onBlur={(e) => { if (e.target.value !== (v === null ? '' : String(v))) commit(e.target.value); }}
          onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
      )}
      {missing && <span className="hint">{FIELD_LABEL[f.key].why}</span>}
    </div>
  );
}

export function FieldGroups({ prefix }: { prefix: string }) {
  return (
    <div className="grid gap-6">
      {GROUPS.map((g) => (
        <fieldset key={g.title} className="border-0 p-0 m-0">
          <legend className="label mb-3"><b>{g.title}</b></legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{g.fields.map((f) => <Field key={f.key} f={f} prefix={prefix} />)}</div>
        </fieldset>
      ))}
    </div>
  );
}
