'use client';

import { useEffect, useState } from 'react';
import { Check, ChevronDown, Copy, EyeOff, Search, Truck, Users, Zap } from 'lucide-react';
import { indiaGeoData } from '@/utils/indiaGeoData';
import PartnerFields from '@/components/partner/PartnerFields';
import {
  AVAILABILITY_LABEL,
  availabilityOf,
  formatArea,
  type DailyStatus,
  type PartnerDetails,
} from '@/lib/partner';
import admin from '@/app/admin/admin.module.css';
import { PARTNERS_CHANGED, announcePartnersChanged } from './partnerEvents';
import styles from './registrations.module.css';

interface Partner extends PartnerDetails {
  _id: string;
  dailyStatus: DailyStatus | null;
  currentState: string;
  currentCity: string;
  statusUpdatedAt: string | null;
  hidden: boolean;
  adminNotes?: string;
  seenByAdmin: boolean;
  createdAt: string;
}

const date = (value: string | null) => (value ? new Date(value).toLocaleString('en-IN') : 'Never');

export default function Registrations({ focusId, onFocused }: { focusId: string; onFocused: () => void }) {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [state, setState] = useState('');
  const [visibility, setVisibility] = useState('');
  const [openId, setOpenId] = useState('');
  const [editing, setEditing] = useState<(PartnerDetails & { adminNotes: string }) | null>(null);
  const [newPin, setNewPin] = useState('');
  const [copied, setCopied] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/partners');
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setPartners(data.partners);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    window.addEventListener(PARTNERS_CHANGED, load);
    return () => window.removeEventListener(PARTNERS_CHANGED, load);
  }, []);

  const patch = async (id: string, body: object, done = '') => {
    setError('');
    setMessage('');
    try {
      const res = await fetch(`/api/admin/partners/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      await load();
      announcePartnersChanged();
      setMessage(done);
      return true;
    } catch (err: any) {
      setError(err.message || 'Update failed');
      return false;
    }
  };

  const toggle = async (partner: Partner) => {
    const opening = openId !== partner._id;
    setOpenId(opening ? partner._id : '');
    setEditing(null);
    setNewPin('');
    setMessage('');
    setError('');
    if (opening && !partner.seenByAdmin) await patch(partner._id, { seenByAdmin: true });
  };

  // Open the van picked in the header bell, once it is in the list.
  useEffect(() => {
    const partner = partners.find((p) => p._id === focusId);
    if (!partner) return;
    setSearch('');
    setState('');
    setVisibility('');
    if (openId !== partner._id) toggle(partner);
    onFocused();
    setTimeout(() => document.getElementById(`van-${focusId}`)?.scrollIntoView({ block: 'nearest' }), 50);
  }, [focusId, partners]);

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/register-van`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const availableToday = partners.filter(
    (p) => availabilityOf(p.dailyStatus, p.statusUpdatedAt) === 'AVAILABLE'
  ).length;
  const stats = [
    { label: 'Total vans', value: partners.length, Icon: Users },
    { label: 'Available today', value: availableToday, Icon: Zap },
    { label: 'Hidden', value: partners.filter((p) => p.hidden).length, Icon: EyeOff },
  ];

  const needle = search.trim().toLowerCase();
  const shown = partners.filter(
    (p) =>
      (!state || p.baseState === state || p.serviceAreas.some((a) => a.state === state)) &&
      (!visibility || (visibility === 'hidden') === p.hidden) &&
      (!needle ||
        [p.driverName, p.phone, p.registrationNumber, p.vehicleType, p.vehicleModel, p.baseCity]
          .join(' ')
          .toLowerCase()
          .includes(needle))
  );

  const row = (label: string, value: React.ReactNode) => (
    <div className={styles.detail}>
      <span>{label}</span>
      <strong>{value || '-'}</strong>
    </div>
  );

  return (
    <div className={styles.wrap}>
      <div className={styles.stats}>
        {stats.map(({ label, value, Icon }) => (
          <div key={label} className={styles.stat}>
            <span className={styles.statIcon}><Icon size={18} /></span>
            <span>
              <strong>{value}</strong>
              <span>{label}</span>
            </span>
          </div>
        ))}
      </div>

      <div className={styles.toolbar}>
        <label className={styles.searchBox}>
          <Search size={16} />
          <input
            aria-label="Search"
            placeholder="Search name, mobile, van number, city"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select aria-label="State" className={styles.select} value={state} onChange={(e) => setState(e.target.value)}>
          <option value="">All states</option>
          {indiaGeoData.map((s) => <option key={s.state}>{s.state}</option>)}
        </select>
        <select aria-label="Visibility" className={styles.select} value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          <option value="">All vans</option>
          <option value="visible">On website</option>
          <option value="hidden">Hidden</option>
        </select>
        <button type="button" className={styles.ghost} onClick={copyLink}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Copied' : 'Copy registration link'}
        </button>
      </div>

      {error && <div className={admin.errorAlert} role="alert">{error}</div>}
      {message && <div className={admin.successAlert} role="status">{message}</div>}

      {loading && <div className={styles.empty}>Loading…</div>}
      {!loading && shown.length === 0 && (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}><Truck size={28} /></span>
          <strong>{partners.length ? 'No van matches these filters' : 'No registrations yet'}</strong>
          <p>
            {partners.length
              ? 'Try a different search or state.'
              : 'Share the registration link with van owners. New vans appear here and on the website at once.'}
          </p>
        </div>
      )}

      {shown.map((p) => {
        const open = openId === p._id;
        const availability = availabilityOf(p.dailyStatus, p.statusUpdatedAt);
        return (
          <div key={p._id} id={`van-${p._id}`} className={styles.card}>
            <button type="button" className={styles.summary} onClick={() => toggle(p)} aria-expanded={open}>
              <span className={styles.avatar}><Truck size={18} /></span>
              <span className={styles.summaryText}>
                <strong>
                  {p.driverName}
                  {!p.seenByAdmin && <em className={styles.newTag}>New</em>}
                  {p.hidden && <em className={styles.hiddenTag}>Hidden</em>}
                </strong>
                <span>{p.vehicleType} · {p.registrationNumber} · {p.baseCity}, {p.baseState}</span>
              </span>
              <span className={styles.pill} data-status={availability}>{AVAILABILITY_LABEL[availability]}</span>
              <ChevronDown size={18} className={styles.chevron} />
            </button>

            {open && !editing && (
              <div className={styles.body}>
                <div className={styles.details}>
                {row('Mobile', <a href={`tel:+91${p.phone}`}>{p.phone}</a>)}
                {row('Alternate mobile', p.altPhone)}
                {row('Address', p.address)}
                {row('Licence', `${p.licenseNumber} (expires ${p.licenseExpiry})`)}
                {row('Van', `${p.vehicleModel}, ${p.capacity}, ${p.bodyType} body${p.size ? `, ${p.size}` : ''}`)}
                {row('Home', `${p.baseCity}, ${p.baseState}`)}
                {row('Service areas', p.serviceAreas.map(formatArea).join('; '))}
                {row('Last location', p.currentCity && `${p.currentCity}, ${p.currentState}`)}
                {row('Last status', p.dailyStatus && `${AVAILABILITY_LABEL[p.dailyStatus]}, ${date(p.statusUpdatedAt)}`)}
                {row('Registered', date(p.createdAt))}
                {row('Admin notes', p.adminNotes)}
                </div>

                <div className={styles.actions}>
                  <button type="button" className={styles.ghost} onClick={() => setEditing({ ...p, adminNotes: p.adminNotes || '' })}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.ghost}
                    onClick={() => patch(p._id, { hidden: !p.hidden }, p.hidden ? 'Van is back on the website.' : 'Van is hidden from the website.')}
                  >
                    {p.hidden ? 'Show on website' : 'Hide from website'}
                  </button>
                  <input
                    className="form-input"
                    style={{ width: 170 }}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="New 6-digit PIN"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  />
                  <button
                    type="button"
                    className={styles.ghost}
                    disabled={newPin.length !== 6}
                    onClick={async () => {
                      if (await patch(p._id, { newPin }, 'PIN changed. Tell the driver the new PIN.')) setNewPin('');
                    }}
                  >
                    Reset PIN
                  </button>
                </div>
              </div>
            )}

            {open && editing && (
              <form
                className={styles.body}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await patch(p._id, { details: editing }, 'Saved.')) setEditing(null);
                }}
              >
                <PartnerFields value={editing} onChange={(next) => setEditing({ ...editing, ...next })} />
                <label style={{ display: 'block', margin: '1rem 0' }}>
                  <span className="form-label">Admin notes (private)</span>
                  <textarea
                    className="form-input"
                    rows={3}
                    maxLength={1000}
                    value={editing.adminNotes}
                    onChange={(e) => setEditing({ ...editing, adminNotes: e.target.value })}
                  />
                </label>
                <button type="submit" className={admin.actionBtn}>Save changes</button>{' '}
                <button type="button" className={admin.actionBtn} onClick={() => setEditing(null)}>Cancel</button>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}
