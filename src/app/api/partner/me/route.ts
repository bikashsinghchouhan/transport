import { NextResponse } from 'next/server';
import PartnerVan from '@/models/PartnerVan';
import { availabilityOf, cleanServiceAreas } from '@/lib/partner';
import { getSessionVan } from '@/lib/partnerAuth';

export const dynamic = 'force-dynamic';

const unauthorized = () =>
  NextResponse.json({ success: false, error: 'Please sign in.' }, { status: 401 });

const view = (van: any) => ({
  driverName: van.driverName,
  vehicleType: van.vehicleType,
  vehicleModel: van.vehicleModel,
  registrationNumber: van.registrationNumber,
  serviceAreas: van.serviceAreas.map((a: any) => ({ state: a.state, city: a.city })),
  currentState: van.currentState || van.baseState,
  currentCity: van.currentCity || van.baseCity,
  availability: availabilityOf(van.dailyStatus, van.statusUpdatedAt),
  statusUpdatedAt: van.statusUpdatedAt,
  hidden: van.hidden,
});

export async function GET() {
  const van = await getSessionVan();
  if (!van) return unauthorized();
  return NextResponse.json({ success: true, van: view(van) });
}

export async function PATCH(req: Request) {
  try {
    const van = await getSessionVan();
    if (!van) return unauthorized();

    const body = await req.json().catch(() => ({}));
    const set: Record<string, unknown> = {};
    const push: Record<string, unknown> = {};

    if (body.status !== undefined) {
      const state = String(body.currentState || '').trim().slice(0, 60);
      const city = String(body.currentCity || '').trim().slice(0, 60);
      if (!['AVAILABLE', 'BUSY'].includes(body.status) || !state || !city) {
        return NextResponse.json(
          { success: false, error: 'Choose your state, city and status.' },
          { status: 400 }
        );
      }
      const at = new Date();
      Object.assign(set, {
        dailyStatus: body.status,
        currentState: state,
        currentCity: city,
        statusUpdatedAt: at,
      });
      // Keep the latest 365 updates.
      push.statusHistory = { $each: [{ status: body.status, state, city, at }], $slice: -365 };
    }

    if (body.serviceAreas !== undefined) {
      const areas = cleanServiceAreas(body.serviceAreas);
      if (areas.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Keep at least one service area.' },
          { status: 400 }
        );
      }
      set.serviceAreas = areas;
    }

    const updated = await PartnerVan.findByIdAndUpdate(
      van._id,
      { $set: set, ...(push.statusHistory ? { $push: push } : {}) },
      { returnDocument: 'after' }
    );
    return NextResponse.json({ success: true, van: view(updated) });
  } catch (error) {
    console.error('Driver update error:', error);
    return NextResponse.json(
      { success: false, error: 'Could not save. Please try again.' },
      { status: 500 }
    );
  }
}
