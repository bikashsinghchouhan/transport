import {
  CAPACITY_MESSAGE,
  LICENSE_MESSAGE,
  NAME_MESSAGE,
  PHONE_MESSAGE,
  REGISTRATION_MESSAGE,
  isValidCapacity,
  isValidLicense,
  isValidName,
  isValidRegistration,
  normalizeLicense,
  normalizePhone,
  normalizeRegistration,
} from './validators';

export { normalizePhone, normalizeRegistration };

// Rules and shapes for outside ("partner") vans. Kept free of server imports so
// the forms, the APIs and the tests all use the same checks.

export const VEHICLE_TYPES = [
  '3-Wheeler',
  'Tata Ace / Chota Hathi',
  'Pickup',
  'Van',
  'Tempo / 407',
  '14 ft Truck',
  '17 ft Truck',
  'Larger Truck',
  'Other',
];

export const BODY_TYPES = ['Open', 'Closed'];

// A daily status older than this is shown as "Not updated today".
export const STATUS_FRESH_MS = 24 * 60 * 60 * 1000;

/** An empty city means the whole state. */
export interface ServiceArea {
  state: string;
  city: string;
}

export interface PartnerDetails {
  driverName: string;
  phone: string;
  altPhone: string;
  address: string;
  licenseNumber: string;
  licenseExpiry: string; // YYYY-MM-DD
  vehicleType: string;
  vehicleModel: string;
  registrationNumber: string;
  capacity: string;
  size: string;
  bodyType: string;
  baseState: string;
  baseCity: string;
  serviceAreas: ServiceArea[];
}

export const EMPTY_PARTNER: PartnerDetails = {
  driverName: '',
  phone: '',
  altPhone: '',
  address: '',
  licenseNumber: '',
  licenseExpiry: '',
  vehicleType: '',
  vehicleModel: '',
  registrationNumber: '',
  capacity: '',
  size: '',
  bodyType: 'Open',
  baseState: 'Jharkhand',
  baseCity: '',
  serviceAreas: [],
};

export type DailyStatus = 'AVAILABLE' | 'BUSY';
export type Availability = DailyStatus | 'NOT_UPDATED';

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  AVAILABLE: 'Available',
  BUSY: 'Busy',
  NOT_UPDATED: 'Not updated today',
};

const text = (value: unknown, max = 100): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';

export function isValidPin(value: unknown): value is string {
  return typeof value === 'string' && /^\d{6}$/.test(value);
}

export function cleanServiceAreas(value: unknown): ServiceArea[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const areas: ServiceArea[] = [];
  for (const item of value.slice(0, 50)) {
    const state = text(item?.state, 60);
    const city = text(item?.city, 60);
    const key = `${state}|${city}`.toLowerCase();
    if (!state || seen.has(key)) continue;
    seen.add(key);
    areas.push({ state, city });
  }
  return areas;
}

export function parsePartnerDetails(
  input: unknown
): { ok: true; data: PartnerDetails } | { ok: false; error: string } {
  const body = (input ?? {}) as Record<string, unknown>;
  const data: PartnerDetails = {
    driverName: text(body.driverName),
    phone: normalizePhone(body.phone),
    altPhone: normalizePhone(body.altPhone),
    address: text(body.address, 250),
    licenseNumber: normalizeLicense(text(body.licenseNumber, 30)),
    licenseExpiry: text(body.licenseExpiry, 10),
    vehicleType: text(body.vehicleType),
    vehicleModel: text(body.vehicleModel),
    registrationNumber: normalizeRegistration(body.registrationNumber),
    capacity: text(body.capacity, 40),
    size: text(body.size, 60),
    bodyType: text(body.bodyType, 10),
    baseState: text(body.baseState, 60),
    baseCity: text(body.baseCity, 60),
    serviceAreas: cleanServiceAreas(body.serviceAreas),
  };

  const fail = (error: string) => ({ ok: false as const, error });

  if (!isValidName(data.driverName)) return fail(NAME_MESSAGE);
  if (!data.phone) return fail(PHONE_MESSAGE);
  if (text(body.altPhone) && !data.altPhone) return fail('The alternate mobile number is not valid.');
  if (!data.address) return fail('Enter the driver address.');
  if (!isValidLicense(data.licenseNumber)) return fail(LICENSE_MESSAGE);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.licenseExpiry) || Number.isNaN(Date.parse(data.licenseExpiry))) {
    return fail('Enter the licence expiry date.');
  }
  if (!VEHICLE_TYPES.includes(data.vehicleType)) return fail('Choose the van type.');
  if (!data.vehicleModel) return fail('Enter the van model.');
  if (!isValidRegistration(data.registrationNumber)) return fail(REGISTRATION_MESSAGE);
  if (!isValidCapacity(data.capacity)) return fail(CAPACITY_MESSAGE);
  if (!BODY_TYPES.includes(data.bodyType)) return fail('Choose open or closed body.');
  if (!data.baseState || !data.baseCity) return fail('Choose the home state and city.');
  if (data.serviceAreas.length === 0) return fail('Add at least one service area.');

  return { ok: true, data };
}

export function availabilityOf(
  status: DailyStatus | null | undefined,
  updatedAt: Date | string | null | undefined,
  now = Date.now()
): Availability {
  if (!status || !updatedAt) return 'NOT_UPDATED';
  return now - new Date(updatedAt).getTime() < STATUS_FRESH_MS ? status : 'NOT_UPDATED';
}

export interface PublicVan {
  id: string;
  vehicleType: string;
  vehicleModel: string;
  capacity: string;
  size: string;
  bodyType: string;
  baseState: string;
  baseCity: string;
  serviceAreas: ServiceArea[];
  currentState: string;
  currentCity: string;
  availability: Availability;
  statusUpdatedAt: string | null;
}

// Allow-list: only the fields named here can ever reach the public page.
export function toPublicVan(doc: any, now = Date.now()): PublicVan {
  const availability = availabilityOf(doc.dailyStatus, doc.statusUpdatedAt, now);
  return {
    id: String(doc._id),
    vehicleType: doc.vehicleType,
    vehicleModel: doc.vehicleModel,
    capacity: doc.capacity,
    size: doc.size || '',
    bodyType: doc.bodyType,
    baseState: doc.baseState,
    baseCity: doc.baseCity,
    serviceAreas: (doc.serviceAreas || []).map((a: ServiceArea) => ({ state: a.state, city: a.city })),
    currentState: availability === 'NOT_UPDATED' ? '' : doc.currentState || '',
    currentCity: availability === 'NOT_UPDATED' ? '' : doc.currentCity || '',
    availability,
    statusUpdatedAt: doc.statusUpdatedAt ? new Date(doc.statusUpdatedAt).toISOString() : null,
  };
}

export function formatArea(area: ServiceArea): string {
  return area.city ? `${area.city}, ${area.state}` : `All of ${area.state}`;
}
