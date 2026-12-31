'use client';

import { PHONE_MESSAGE, toMobileInput } from '@/lib/validators';
import styles from './PhoneInput.module.css';

/** Indian mobile box: fixed +91 on the left, exactly 10 digits. */
export default function PhoneInput({
  value,
  onChange,
  required = true,
  id,
}: {
  value: string;
  onChange: (digits: string) => void;
  required?: boolean;
  id?: string;
}) {
  return (
    <span className={styles.box}>
      <span className={styles.prefix}>+91</span>
      <input
        id={id}
        className={styles.input}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="10-digit mobile"
        pattern="[6-9][0-9]{9}"
        title={PHONE_MESSAGE}
        required={required}
        value={toMobileInput(value)}
        onChange={(e) => onChange(toMobileInput(e.target.value))}
      />
    </span>
  );
}
