'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound } from 'lucide-react';
import { useDraft } from '@/lib/useDraft';
import PinInput from '@/components/PinInput';
import PartnerFields, { FormSection } from '@/components/partner/PartnerFields';
import { EMPTY_PARTNER, parsePartnerDetails } from '@/lib/partner';
import styles from '@/components/partner/partner.module.css';

export default function RegisterForm() {
  const router = useRouter();
  const [details, setDetails] = useState(EMPTY_PARTNER);
  const [pin, setPin] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  // Typed details survive a reload or a failed save. The PIN is never stored.
  const draft = useDraft('register-van', details, setDetails);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parsePartnerDetails(details);
    if (!parsed.ok) return setError(parsed.error);

    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/partner/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...details, pin, consent, website }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      draft.clear();
      router.push('/driver?registered=1');
    } catch (err: any) {
      setError(err.message || 'Could not save. Please try again.');
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={styles.form}>
      {draft.restored && (
        <p className={styles.success} role="status">
          Your unsaved details are filled in again.{' '}
          <button
            type="button"
            className={styles.textButton}
            onClick={() => {
              draft.clear();
              setDetails(EMPTY_PARTNER);
            }}
          >
            Clear form
          </button>
        </p>
      )}

      <PartnerFields value={details} onChange={setDetails} />

      <FormSection Icon={KeyRound} title="Your login PIN" hint="Use it with your mobile number to update your status.">
        <div className={styles.grid}>
          <label>
            <span className="form-label">6-digit PIN</span>
            <PinInput value={pin} onChange={setPin} />
          </label>
        </div>
      </FormSection>

      <input
        className={styles.trap}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
      />

      <label className={`${styles.check} ${styles.consent}`}>
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          I agree that B2 Transport may store these details and show my van type, capacity, service
          areas and status on its website. My name, phone number, licence, address and van number are
          not shown publicly. <span className="required-mark">*</span>
        </span>
      </label>

      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={`btn-neon ${styles.submit}`} type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Register my van'}
        {!saving && <ArrowRight size={18} />}
      </button>
      <p className={`${styles.muted} ${styles.centered}`}>
        Already registered? <Link href="/driver">Update your status</Link>.
      </p>
    </form>
  );
}
