'use client';

import { useId, useState } from 'react';
import { indiaGeoData } from '@/utils/indiaGeoData';
import { formatArea, type ServiceArea } from '@/lib/partner';
import styles from './partner.module.css';

/** State dropdown plus city box. The city box suggests districts but accepts any town. */
export function StateCity({
  state,
  city,
  onChange,
  stateLabel = 'State',
  cityLabel = 'City / District',
  required = false,
}: {
  state: string;
  city: string;
  onChange: (state: string, city: string) => void;
  stateLabel?: string;
  cityLabel?: string;
  required?: boolean;
}) {
  const listId = useId();
  const districts = indiaGeoData.find((s) => s.state === state)?.districts ?? [];

  return (
    <>
      <label>
        <span className="form-label">{stateLabel}</span>
        <select className="form-input" required={required} value={state} onChange={(e) => onChange(e.target.value, '')}>
          <option value="">Choose state</option>
          {indiaGeoData.map((s) => (
            <option key={s.state} value={s.state}>{s.state}</option>
          ))}
        </select>
      </label>
      <label>
        <span className="form-label">{cityLabel}</span>
        <input
          className="form-input"
          list={listId}
          required={required}
          value={city}
          maxLength={60}
          placeholder="Pick or type"
          onChange={(e) => onChange(state, e.target.value)}
        />
        <datalist id={listId}>
          {districts.map((d) => <option key={d} value={d} />)}
        </datalist>
      </label>
    </>
  );
}

export function ServiceAreaPicker({
  areas,
  onChange,
}: {
  areas: ServiceArea[];
  onChange: (areas: ServiceArea[]) => void;
}) {
  const [draft, setDraft] = useState<ServiceArea>({ state: 'Jharkhand', city: '' });

  const add = () => {
    const next = { state: draft.state, city: draft.city.trim() };
    const exists = areas.some((a) => formatArea(a).toLowerCase() === formatArea(next).toLowerCase());
    if (next.state && !exists) onChange([...areas, next]);
    setDraft({ state: draft.state, city: '' });
  };

  return (
    <div>
      <div className={styles.row}>
        <StateCity
          state={draft.state}
          city={draft.city}
          cityLabel="Service city (empty = whole state)"
          onChange={(state, city) => setDraft({ state, city })}
        />
        <button type="button" className="btn-secondary" onClick={add} disabled={!draft.state}>
          Add area
        </button>
      </div>
      <div className={styles.chips}>
        {areas.length === 0 && <span className={styles.muted}>No service area added yet.</span>}
        {areas.map((area, i) => (
          <span key={formatArea(area)} className={styles.chip}>
            {formatArea(area)}
            <button
              type="button"
              aria-label={`Remove ${formatArea(area)}`}
              onClick={() => onChange(areas.filter((_, x) => x !== i))}
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
