'use client';

import { MapPin, Route, Truck, UserRound, type LucideIcon } from 'lucide-react';
import { BODY_TYPES, VEHICLE_TYPES, type PartnerDetails } from '@/lib/partner';
import { ServiceAreaPicker, StateCity } from './LocationFields';
import PhoneInput from '@/components/PhoneInput';
import * as rules from '@/lib/validators';
import styles from './partner.module.css';

type TextKey = Exclude<keyof PartnerDetails, 'serviceAreas'>;

export function FormSection({
  Icon,
  title,
  hint,
  required,
  children,
}: {
  Icon: LucideIcon;
  title: string;
  hint: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={`glass-panel ${styles.panel}`}>
      <div className={styles.sectionHead}>
        <span className={styles.sectionIcon}><Icon size={20} /></span>
        <div>
          <h2>
            {title}
            {required && <span className="required-mark"> *</span>}
          </h2>
          <p>{hint}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** The driver and van fields, shared by registration and admin editing. */
export default function PartnerFields({
  value,
  onChange,
}: {
  value: PartnerDetails;
  onChange: (value: PartnerDetails) => void;
}) {
  const set = (patch: Partial<PartnerDetails>) => onChange({ ...value, ...patch });

  const phone = (key: 'phone' | 'altPhone', label: string, required = true) => (
    <label>
      <span className="form-label">{label}</span>
      <PhoneInput value={value[key]} required={required} onChange={(digits) => set({ [key]: digits })} />
    </label>
  );

  const input = (
    key: TextKey,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
    check?: [(value: string) => boolean, string]
  ) => (
    <label>
      <span className="form-label">{label}</span>
      <input
        className="form-input"
        required
        {...props}
        value={value[key]}
        onChange={(e) => {
          if (check) rules.markValidity(e.target, ...check);
          set({ [key]: e.target.value });
        }}
      />
    </label>
  );

  const select = (key: TextKey, label: string, options: string[]) => (
    <label>
      <span className="form-label">{label}</span>
      <select className="form-input" required value={value[key]} onChange={(e) => set({ [key]: e.target.value })}>
        <option value="">Choose</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <>
      <FormSection Icon={UserRound} title="Driver details" hint="Kept private. Never shown on the website.">
        <div className={styles.grid}>
          {input('driverName', 'Driver name', { maxLength: 60 }, [rules.isValidName, rules.NAME_MESSAGE])}
          {phone('phone', 'Mobile number')}
          {phone('altPhone', 'Alternate mobile (optional)', false)}
          {input('address', 'Address', { maxLength: 250 })}
          {input('licenseNumber', 'Driving licence number', { placeholder: 'JH0120190038411', maxLength: 20 }, [rules.isValidLicense, rules.LICENSE_MESSAGE])}
          {input('licenseExpiry', 'Licence expiry date', { type: 'date' })}
        </div>
      </FormSection>

      <FormSection Icon={Truck} title="Van details" hint="Customers see the type, model and capacity.">
        <div className={styles.grid}>
          {select('vehicleType', 'Van type', VEHICLE_TYPES)}
          {input('vehicleModel', 'Model', { placeholder: 'Bolero Pickup' })}
          {input('registrationNumber', 'Van number', { placeholder: 'JH01AB1234', maxLength: 15 }, [rules.isValidRegistration, rules.REGISTRATION_MESSAGE])}
          {input('capacity', 'Load capacity', { placeholder: '1.5 ton' }, [rules.isValidCapacity, rules.CAPACITY_MESSAGE])}
          {input('size', 'Body size (optional)', { placeholder: '8 ft x 5 ft', required: false })}
          {select('bodyType', 'Body', BODY_TYPES)}
        </div>
      </FormSection>

      <FormSection Icon={MapPin} title="Home location" hint="Where your van is usually based.">
        <div className={styles.grid}>
          <StateCity
            required
            stateLabel="Home state"
            cityLabel="Home city / district"
            state={value.baseState}
            city={value.baseCity}
            onChange={(baseState, baseCity) => set({ baseState, baseCity })}
          />
        </div>
      </FormSection>

      <FormSection Icon={Route} required title="Service areas" hint="Add every city or state where you take bookings.">
        <ServiceAreaPicker areas={value.serviceAreas} onChange={(serviceAreas) => set({ serviceAreas })} />
      </FormSection>
    </>
  );
}
