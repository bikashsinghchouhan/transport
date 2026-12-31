import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import connectToDatabase from './db';
import PartnerVan from '@/models/PartnerVan';

const COOKIE = 'driver_token';
const MAX_AGE = 30 * 24 * 60 * 60;

// A different key from the admin one, so a driver token can never pass as admin.
const SECRET = `${process.env.JWT_SECRET || 'super_secret_admin_jwt_key_2026_b2transport'}:driver`;

export async function startDriverSession(id: string, pinVersion: number) {
  const token = jwt.sign({ id, pinVersion }, SECRET, { expiresIn: MAX_AGE });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: MAX_AGE,
    path: '/',
  });
}

export async function endDriverSession() {
  (await cookies()).delete(COOKIE);
}

export async function getSessionVan() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { id, pinVersion } = jwt.verify(token, SECRET) as { id: string; pinVersion: number };
    await connectToDatabase();
    const van = await PartnerVan.findById(id);
    // A PIN reset by the admin signs out existing sessions.
    return van && van.pinVersion === pinVersion ? van : null;
  } catch {
    return null;
  }
}
