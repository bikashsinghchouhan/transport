// Keeps the header bell and the Registrations page in step.
export const PARTNERS_CHANGED = 'partners:changed';

export function announcePartnersChanged() {
  window.dispatchEvent(new Event(PARTNERS_CHANGED));
}
