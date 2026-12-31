import { NextResponse, after } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/db';
import PartnerVan from '@/models/PartnerVan';
import { isValidPin, parsePartnerDetails } from '@/lib/partner';
import { startDriverSession } from '@/lib/partnerAuth';
import { clientIp, isRateLimited } from '@/lib/rateLimit';
import { notifyAdmins } from '@/lib/push';

export const dynamic = 'force-dynamic';

const fail = (error: string, status = 400) =>
  NextResponse.json({ success: false, error }, { status });

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return fail('Invalid request.');

    // Honeypot: people never see this field, form-filling bots do.
    if (body.website) return fail('Registration failed.');

    const parsed = parsePartnerDetails(body);
    if (!parsed.ok) return fail(parsed.error);
    if (!isValidPin(body.pin)) return fail('Choose a 6-digit PIN.');
    if (body.consent !== true) return fail('Please accept the consent to continue.');

    if (isRateLimited(`register:${clientIp(req)}`, 5, 60 * 60 * 1000)) {
      return fail('Too many registrations from this network. Try again later.', 429);
    }

    await connectToDatabase();
    const van = await PartnerVan.create({
      ...parsed.data,
      pinHash: await bcrypt.hash(body.pin, 10),
      consentAt: new Date(),
    });

    await startDriverSession(String(van._id), van.pinVersion);

    const { vehicleType, baseCity, baseState } = parsed.data;
    after(() =>
      notifyAdmins({
        title: 'New van registered',
        body: `${vehicleType} in ${baseCity}, ${baseState}`,
        url: '/admin/registrations',
      }).catch((error) => console.error('Admin alert failed:', error))
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error?.code === 11000) {
      return fail('This mobile number or van number is already registered.', 409);
    }
    console.error('Partner registration error:', error);
    return fail('Could not save the registration. Please try again.', 500);
  }
}
