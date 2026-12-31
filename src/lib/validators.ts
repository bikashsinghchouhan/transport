// One set of input rules, used by the forms and by the APIs.

export const PHONE_MESSAGE = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
export const EMAIL_MESSAGE = 'Enter a valid email address, like name@example.com.';
export const NAME_MESSAGE = 'Enter a name using letters only.';
export const LICENSE_MESSAGE = 'Enter a valid driving licence number, like JH0120190038411.';
export const REGISTRATION_MESSAGE = 'Enter a valid van number, like JH01AB1234.';
export const CAPACITY_MESSAGE = 'Enter the capacity as a number with a unit, like 750 kg or 1.5 ton.';

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
// Letters of any language (with their marks), spaces, dot, apostrophe, hyphen.
const NAME = new RegExp("^\\p{L}[\\p{L}\\p{M} .'-]{1,59}$", 'u');
// State code, RTO code, then the year and serial digits.
const LICENSE = /^[A-Z]{2}\d{2}\d{7,12}$/;
// State series (JH01AB1234) or Bharat series (22BH1234AA).
const REGISTRATION = /^([A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}|\d{2}BH\d{4}[A-Z]{1,2})$/;
const CAPACITY = /^\d+(\.\d+)?\s*(kg|kgs|quintal|t|ton|tons|tonne|tonnes)?$/i;

const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** Returns a 10-digit Indian mobile number, or '' if it is not one. */
export function normalizePhone(value: unknown): string {
  const raw = str(value);
  if (!/^\+?[\d\s()-]+$/.test(raw)) return '';
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : '';
}

/** What a mobile box shows while typing or pasting: digits only, without +91, at most 10. */
export function toMobileInput(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (value.trim().startsWith('+91') || (digits.length === 12 && digits.startsWith('91'))) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export const isValidEmail = (value: unknown) => str(value).length <= 254 && EMAIL.test(str(value));
export const isValidName = (value: unknown) => NAME.test(str(value));
export const isValidCapacity = (value: unknown) => CAPACITY.test(str(value));

export const normalizeLicense = (value: unknown) => str(value).toUpperCase().replace(/[\s/-]/g, '');
export const isValidLicense = (value: unknown) => LICENSE.test(normalizeLicense(value));

export const normalizeRegistration = (value: unknown) => str(value).toUpperCase().replace(/[^A-Z0-9]/g, '');
export const isValidRegistration = (value: unknown) => REGISTRATION.test(normalizeRegistration(value));

/** For an input's onChange: the browser then blocks submit and shows the message. */
export function markValidity(input: HTMLInputElement, valid: (value: string) => boolean, message: string) {
  input.setCustomValidity(!input.value || valid(input.value) ? '' : message);
}
