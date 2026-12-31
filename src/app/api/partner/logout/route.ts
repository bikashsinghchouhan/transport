import { NextResponse } from 'next/server';
import { endDriverSession } from '@/lib/partnerAuth';

export async function POST() {
  await endDriverSession();
  return NextResponse.json({ success: true });
}
