import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/db';
import PartnerVan from '@/models/PartnerVan';
import { isValidPin, normalizePhone } from '@/lib/partner';
import { startDriverSession } from '@/lib/partnerAuth';
import { clientIp, isRateLimited } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

const fail = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status });

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const phone = normalizePhone(body?.phone);
    if (!phone || !isValidPin(body?.pin)) return fail('Enter your mobile number and 6-digit PIN.', 400);

    if (isRateLimited(`login:${clientIp(req)}`, 20, LOCK_MS)) {
      return fail('Too many attempts. Try again in 15 minutes.', 429);
    }

    await connectToDatabase();
    const van = await PartnerVan.findOne({ phone });
    if (!van) return fail('Wrong mobile number or PIN.', 401);

    if (van.pinLockedUntil && van.pinLockedUntil.getTime() > Date.now()) {
      return fail('Too many wrong PINs. Try again in 15 minutes.', 429);
    }

    if (!(await bcrypt.compare(body.pin, van.pinHash))) {
      const attempts = van.failedPinAttempts + 1;
      const locked = attempts >= MAX_ATTEMPTS;
      await PartnerVan.updateOne(
        { _id: van._id },
        {
          failedPinAttempts: locked ? 0 : attempts,
          pinLockedUntil: locked ? new Date(Date.now() + LOCK_MS) : null,
        }
      );
      return fail('Wrong mobile number or PIN.', 401);
    }

    await PartnerVan.updateOne({ _id: van._id }, { failedPinAttempts: 0, pinLockedUntil: null });
    await startDriverSession(String(van._id), van.pinVersion);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Driver login error:', error);
    return fail('Could not sign in. Please try again.', 500);
  }
}
