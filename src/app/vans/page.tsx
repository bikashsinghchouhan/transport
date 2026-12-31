import type { Metadata } from 'next';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import connectToDatabase from '@/lib/db';
import PartnerVan from '@/models/PartnerVan';
import { pageMetadata } from '@/lib/seo';
import {
  AVAILABILITY_LABEL,
  STATUS_FRESH_MS,
  VEHICLE_TYPES,
  formatArea,
  toPublicVan,
  type PublicVan,
} from '@/lib/partner';
import { indiaGeoData } from '@/utils/indiaGeoData';
import styles from '@/components/partner/partner.module.css';
import BookButtons from './BookButtons';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: 'Find a Van or Truck Near You | B2 Transport',
  description:
    'Vans, pickups and trucks by state and city, with today’s availability. Book through B2 Transport.',
  path: '/vans',
});

type Filters = { state?: string; city?: string; type?: string; available?: string };

const PUBLIC_FIELDS =
  'vehicleType vehicleModel capacity size bodyType baseState baseCity serviceAreas dailyStatus currentState currentCity statusUpdatedAt';

const exact = (value: string) => new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

async function findVans({ state, city, type, available }: Filters): Promise<PublicVan[] | null> {
  const query: Record<string, any> = { hidden: false };
  const and: Record<string, any>[] = [];
  const fresh = new Date(Date.now() - STATUS_FRESH_MS);

  // A van matches a place if it is based there, serves it, or is there today.
  if (state || city) {
    const base: Record<string, any> = {};
    const area: Record<string, any> = {};
    const current: Record<string, any> = { statusUpdatedAt: { $gte: fresh } };
    if (state) {
      base.baseState = area.state = current.currentState = exact(state);
    }
    if (city) {
      base.baseCity = current.currentCity = exact(city);
      // An empty city means the van serves the whole state.
      area.city = state ? { $in: ['', exact(city)] } : exact(city);
    }
    and.push({ $or: [base, { serviceAreas: { $elemMatch: area } }, current] });
  }
  if (type) query.vehicleType = type;
  if (available === '1') and.push({ dailyStatus: 'AVAILABLE', statusUpdatedAt: { $gte: fresh } });
  if (and.length) query.$and = and;

  try {
    await connectToDatabase();
    const docs = await PartnerVan.find(query)
      .select(PUBLIC_FIELDS)
      .sort({ statusUpdatedAt: -1, createdAt: -1 })
      .limit(200)
      .lean();
    return docs.map((doc) => toPublicVan(doc));
  } catch (error) {
    console.error('Public van list error:', error);
    return null;
  }
}

export default async function VansPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const one = (key: string) => {
    const value = params[key];
    return (typeof value === 'string' ? value : '').trim().slice(0, 60);
  };
  const filters = { state: one('state'), city: one('city'), type: one('type'), available: one('available') };
  const vans = await findVans(filters);

  return (
    <div className={styles.page}>
      <div className={styles.titleRow}>
        <div>
          <h1>Find a van</h1>
          <p className={styles.lead}>
            Vehicles registered with us, with today&apos;s status. All bookings go through B2 Transport.
          </p>
        </div>
        <Link href="/register-van" className="btn-neon">
          <PlusCircle size={18} /> Register your van
        </Link>
      </div>

      <form method="get" className={`glass-panel ${styles.panel}`}>
        <div className={styles.grid}>
          <label>
            <span className="form-label">State</span>
            <select className="form-input" name="state" defaultValue={filters.state}>
              <option value="">All states</option>
              {indiaGeoData.map((s) => <option key={s.state}>{s.state}</option>)}
            </select>
          </label>
          <label>
            <span className="form-label">City / District</span>
            <input className="form-input" name="city" defaultValue={filters.city} placeholder="Ranchi" />
          </label>
          <label>
            <span className="form-label">Van type</span>
            <select className="form-input" name="type" defaultValue={filters.type}>
              <option value="">All types</option>
              {VEHICLE_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <label className={styles.check} style={{ marginTop: 16 }}>
          <input type="checkbox" name="available" value="1" defaultChecked={filters.available === '1'} />
          <span>Available today only</span>
        </label>
        <button className="btn-neon" type="submit">Search</button>{' '}
        <Link href="/vans">Clear</Link>
      </form>

      {vans === null && <p className={styles.error}>Could not load vans. Please try again shortly.</p>}
      {vans?.length === 0 && <p className={styles.lead}>No vans found for this search.</p>}

      <div className={styles.vans}>
        {vans?.map((van) => (
          <article key={van.id} className={`glass-panel ${styles.van}`}>
            <span className={styles.badge} data-status={van.availability}>{AVAILABILITY_LABEL[van.availability]}</span>
            <h2 style={{ fontSize: '1.2rem' }}>{van.vehicleType}</h2>
            <p>{van.vehicleModel} · {van.capacity} · {van.bodyType} body{van.size && ` · ${van.size}`}</p>
            <p><strong>Based in:</strong> {van.baseCity}, {van.baseState}</p>
            {van.currentCity && <p><strong>Now in:</strong> {van.currentCity}, {van.currentState}</p>}
            <p><strong>Serves:</strong> {van.serviceAreas.map(formatArea).join('; ')}</p>
            {van.statusUpdatedAt && (
              <span className={styles.muted}>
                Updated {new Date(van.statusUpdatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
              </span>
            )}
            <div className={styles.actions}>
              <BookButtons
                enquiry={`I want to book a ${van.vehicleType} (${van.vehicleModel}) based in ${van.baseCity}. Ref: ${van.id.slice(-6)}`}
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
