import { describe, expect, it } from 'vitest';
import {
  isValidCapacity,
  isValidEmail,
  isValidLicense,
  isValidName,
  isValidRegistration,
  normalizePhone,
  toMobileInput,
} from './validators';

describe('input validators', () => {
  it('accepts only 10-digit Indian mobiles', () => {
    expect(normalizePhone('9876543210')).toBe('9876543210');
    expect(normalizePhone('+91 98765 43210')).toBe('9876543210');
    for (const bad of ['987654321', '98765432100', '5876543210', 'abc9876543210', '']) {
      expect(normalizePhone(bad)).toBe('');
    }
  });

  it('cleans what is typed or pasted into a mobile box', () => {
    expect(toMobileInput('+91 98765-43210')).toBe('9876543210');
    expect(toMobileInput('09876543210')).toBe('9876543210');
    expect(toMobileInput('98a76')).toBe('9876');
    // A number starting with 91 keeps it, even if an extra digit is typed.
    expect(toMobileInput('91234567890')).toBe('9123456789');
  });

  it('checks email, name, licence, van number and capacity', () => {
    expect(isValidEmail('a.b@example.co.in')).toBe(true);
    for (const bad of ['a@b', 'a b@c.com', '@x.com', 'a@x..com']) expect(isValidEmail(bad)).toBe(false);
    expect(isValidName("Ram O'Neil")).toBe(true);
    expect(isValidName('रमेश महतो')).toBe(true);
    expect(isValidName('Ram123')).toBe(false);
    expect(isValidLicense('JH01 2019 0038411')).toBe(true);
    expect(isValidLicense('ABC123')).toBe(false);
    expect(isValidRegistration('JH 01 AX 1024')).toBe(true);
    expect(isValidRegistration('22BH1234AA')).toBe(true);
    expect(isValidRegistration('123456')).toBe(false);
    expect(isValidCapacity('1.5 ton')).toBe(true);
    expect(isValidCapacity('big')).toBe(false);
  });
});
