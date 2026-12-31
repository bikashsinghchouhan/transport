// Adds one sample partner van on a local server: node scripts/seed-partner-van.mjs
// Sample data only. The PIN is for local testing; never use it on the live site.
const BASE = process.env.SEED_BASE_URL || 'http://localhost:3000';
if (!['localhost', '127.0.0.1'].includes(new URL(BASE).hostname)) {
  throw new Error('This seed runs on a local server only.');
}

const van = {
  driverName: 'Sample Driver',
  phone: '9000000000',
  address: 'Sample Address, Ranchi',
  licenseNumber: 'JH0120200000000',
  licenseExpiry: '2030-12-31',
  vehicleType: 'Pickup',
  vehicleModel: 'Mahindra Bolero Pickup',
  registrationNumber: 'JH01ZZ0000',
  capacity: '1.5 ton',
  size: '8 ft x 5 ft',
  bodyType: 'Open',
  baseState: 'Jharkhand',
  baseCity: 'Ranchi',
  serviceAreas: [
    { state: 'Jharkhand', city: 'Ranchi' },
    { state: 'Jharkhand', city: 'Ramgarh' },
  ],
  pin: '246810',
  consent: true,
};

const send = (path, method, body, cookie = '') =>
  fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(body),
  });

const registered = await send('/api/partner/register', 'POST', van);
const result = await registered.json();
console.log('register:', registered.status, result.error || 'saved');

if (result.success) {
  const cookie = registered.headers.get('set-cookie').split(';')[0];
  const status = await send(
    '/api/partner/me',
    'PATCH',
    { status: 'AVAILABLE', currentState: 'Jharkhand', currentCity: 'Ranchi' },
    cookie
  );
  console.log('status:', status.status);
}
