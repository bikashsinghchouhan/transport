import { describe, expect, it } from 'vitest';
import {
  availabilityOf,
  cleanServiceAreas,
  normalizePhone,
  parsePartnerDetails,
  toPublicVan,
  STATUS_FRESH_MS,
} from './partner';

const valid = {
  driverName: 'Test Driver',
  phone: '+91 98765 43210',
  address: 'Main Road',
  licenseNumber: 'jh0120200000001',
  licenseExpiry: '2030-01-01',
  vehicleType: 'Pickup',
  vehicleModel: 'Bolero Pickup',
  registrationNumber: 'jh-01 ab 1234',
  capacity: '1.5 ton',
  bodyType: 'Open',
  baseState: 'Jharkhand',
  baseCity: 'Ranchi',
  serviceAreas: [{ state: 'Jharkhand', city: 'Ranchi' }],
};

describe('partner vans', () => {
  it('normalizes phone numbers and rejects bad ones', () => {
    expect(normalizePhone('+91 98765-43210')).toBe('9876543210');
    expect(normalizePhone('09876543210')).toBe('9876543210');
    expect(normalizePhone('12345')).toBe('');
  });

  it('accepts a complete registration and cleans it', () => {
    const result = parsePartnerDetails(valid);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.registrationNumber).toBe('JH01AB1234');
      expect(result.data.phone).toBe('9876543210');
    }
  });

  it('requires a service area', () => {
    expect(parsePartnerDetails({ ...valid, serviceAreas: [] }).ok).toBe(false);
  });

  it('removes repeated service areas', () => {
    expect(
      cleanServiceAreas([
        { state: 'Jharkhand', city: 'Ranchi' },
        { state: 'jharkhand', city: 'ranchi' },
        { state: 'Bihar', city: '' },
      ])
    ).toHaveLength(2);
  });

  it('expires an old daily status', () => {
    const now = Date.now();
    expect(availabilityOf('AVAILABLE', new Date(now - 1000), now)).toBe('AVAILABLE');
    expect(availabilityOf('AVAILABLE', new Date(now - STATUS_FRESH_MS - 1), now)).toBe('NOT_UPDATED');
    expect(availabilityOf(null, null, now)).toBe('NOT_UPDATED');
  });

  it('never exposes private fields publicly', () => {
    const view = toPublicVan({ ...valid, _id: '1', pinHash: 'secret', altPhone: '9123456780' });
    const json = JSON.stringify(view);
    for (const secret of ['Test Driver', '98765', '9123456780', 'Main Road', 'jh0120200000001', 'ab 1234', 'secret']) {
      expect(json).not.toContain(secret);
    }
  });
});
