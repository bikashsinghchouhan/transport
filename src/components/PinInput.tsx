'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import styles from './PhoneInput.module.css';

/** 6-digit PIN box with a button to show or hide the digits. */
export default function PinInput({ value, onChange }: { value: string; onChange: (digits: string) => void }) {
  const [visible, setVisible] = useState(false);

  return (
    <span className={styles.box}>
      <input
        className={styles.input}
        type={visible ? 'text' : 'password'}
        inputMode="numeric"
        autoComplete="off"
        pattern="[0-9]{6}"
        title="Enter 6 digits."
        maxLength={6}
        required
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
      />
      <button
        type="button"
        className={styles.eye}
        aria-label={visible ? 'Hide PIN' : 'Show PIN'}
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </span>
  );
}
