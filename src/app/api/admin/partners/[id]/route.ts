import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { isValidObjectId } from 'mongoose';
import connectToDatabase from '@/lib/db';
import PartnerVan from '@/models/PartnerVan';
import { getAuthAdmin } from '@/lib/auth';
import { isValidPin, parsePartnerDetails } from '@/lib/partner';

export const dynamic = 'force-dynamic';

const fail = (error: string, status = 400) =>
  NextResponse.json({ success: false, error }, { status });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAuthAdmin(req))) return fail('Unauthorized', 401);
  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return fail('Registration not found', 404);
    const body = await req.json().catch(() => ({}));

    const set: Record<string, unknown> = {};
    const inc: Record<string, number> = {};

    if (body.details !== undefined) {
      const parsed = parsePartnerDetails(body.details);
      if (!parsed.ok) return fail(parsed.error);
      Object.assign(set, parsed.data);
      set.adminNotes = String(body.details.adminNotes || '').trim().slice(0, 1000);
    }
    if (typeof body.hidden === 'boolean') set.hidden = body.hidden;
    if (body.seenByAdmin === true) set.seenByAdmin = true;
    if (body.newPin !== undefined) {
      if (!isValidPin(body.newPin)) return fail('The new PIN must be 6 digits.');
      set.pinHash = await bcrypt.hash(body.newPin, 10);
      set.failedPinAttempts = 0;
      set.pinLockedUntil = null;
      inc.pinVersion = 1;
    }

    await connectToDatabase();
    const updated = await PartnerVan.findByIdAndUpdate(
      id,
      { $set: set, ...(inc.pinVersion ? { $inc: inc } : {}) },
      { returnDocument: 'after', runValidators: true }
    );
    if (!updated) return fail('Registration not found', 404);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error?.code === 11000) return fail('Another registration has this mobile or van number.', 409);
    console.error('Update partner error:', error);
    return fail('Failed to update registration', 500);
  }
}
