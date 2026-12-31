'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ServiceAreaPicker, StateCity } from '@/components/partner/LocationFields';
import { AVAILABILITY_LABEL, type Availability, type ServiceArea } from '@/lib/partner';
import PinInput from '@/components/PinInput';
import PhoneInput from '@/components/PhoneInput';
import styles from '@/components/partner/partner.module.css';

interface Van {
  driverName: string;
  vehicleType: string;
  vehicleModel: string;
  registrationNumber: string;
  serviceAreas: ServiceArea[];
  currentState: string;
  currentCity: string;
  availability: Availability;
  statusUpdatedAt: string | null;
  hidden: boolean;
}

export default function DriverPanel({ registered }: { registered: boolean }) {
  const [van, setVan] = useState<Van | null>(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [place, setPlace] = useState({ state: '', city: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const show = (next: Van) => {
    setVan(next);
    setPlace({ state: next.currentState, city: next.currentCity });
  };

  const load = async () => {
    try {
      const res = await fetch('/api/partner/me');
      const data = await res.json();
      if (data.success) show(data.van);
    } catch {
      setError('Could not connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const request = async (url: string, method: string, body?: object) => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      return data;
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await request('/api/partner/login', 'POST', { phone, pin })) {
      setPin('');
      await load();
    }
  };

  const signOut = async () => {
    if (await request('/api/partner/logout', 'POST')) setVan(null);
  };

  const update = async (body: object, done: string) => {
    const data = await request('/api/partner/me', 'PATCH', body);
    if (data) {
      show(data.van);
      setMessage(done);
    }
  };

  if (loading) return <p className={styles.lead}>Loading…</p>;

  if (!van) {
    return (
      <form onSubmit={signIn} className={`glass-panel ${styles.panel}`}>
        <div className={styles.grid}>
          <label>
            <span className="form-label">Mobile number</span>
            <PhoneInput value={phone} onChange={setPhone} />
          </label>
          <label>
            <span className="form-label">6-digit PIN</span>
            <PinInput value={pin} onChange={setPin} />
          </label>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className="btn-neon" type="submit" disabled={saving} style={{ marginTop: 16 }}>Sign in</button>
        <p className={styles.muted} style={{ marginTop: 14 }}>
          Forgot your PIN? Call B2 Transport. New here? <Link href="/register-van">Register your van</Link>.
        </p>
      </form>
    );
  }

  const setStatus = (status: 'AVAILABLE' | 'BUSY') =>
    update(
      { status, currentState: place.state, currentCity: place.city },
      `Saved. You are now ${AVAILABILITY_LABEL[status]} in ${place.city}.`
    );

  return (
    <>
      {registered && <p className={styles.success}>Registration saved. Now set today&apos;s status.</p>}
      <section className={`glass-panel ${styles.panel}`}>
        <h2>{van.driverName}: {van.vehicleModel} ({van.registrationNumber})</h2>
        <span className={styles.badge} data-status={van.availability}>{AVAILABILITY_LABEL[van.availability]}</span>
        {van.statusUpdatedAt && (
          <p className={styles.muted}>Last update: {new Date(van.statusUpdatedAt).toLocaleString('en-IN')}</p>
        )}
        {van.hidden && <p className={styles.error}>Your van is hidden from the website. Call B2 Transport.</p>}

        <div className={styles.grid} style={{ marginTop: 16 }}>
          <StateCity
            required
            stateLabel="Where are you now? (state)"
            cityLabel="City / district"
            state={place.state}
            city={place.city}
            onChange={(state, city) => setPlace({ state, city })}
          />
        </div>
        <div className={styles.statusButtons}>
          {(['AVAILABLE', 'BUSY'] as const).map((status) => (
            <button
              key={status}
              type="button"
              disabled={saving}
              data-active={van.availability === status ? status : undefined}
              onClick={() => setStatus(status)}
            >
              {AVAILABILITY_LABEL[status]}
            </button>
          ))}
        </div>
        {message && <p className={styles.success} role="status">{message}</p>}
        {error && <p className={styles.error} role="alert">{error}</p>}
      </section>

      <section className={`glass-panel ${styles.panel}`}>
        <h2>Service areas</h2>
        <ServiceAreaPicker areas={van.serviceAreas} onChange={(serviceAreas) => setVan({ ...van, serviceAreas })} />
        <button
          className="btn-secondary"
          style={{ marginTop: 16 }}
          disabled={saving}
          onClick={() => update({ serviceAreas: van.serviceAreas }, 'Service areas saved.')}
        >
          Save service areas
        </button>
      </section>

      <button className="btn-secondary" onClick={signOut} disabled={saving}>Sign out</button>
    </>
  );
}
