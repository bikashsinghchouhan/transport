import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { AdminPushSubscription } from '@/models/AdminPush';
import { getAuthAdmin } from '@/lib/auth';
import { getVapidKeys, notifyAdmins } from '@/lib/push';

export const dynamic = 'force-dynamic';

const unauthorized = () => NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
const failed = (error: unknown) => {
  console.error('Admin push error:', error);
  return NextResponse.json({ success: false, error: 'Notification request failed' }, { status: 500 });
};

export async function GET(req: Request) {
  if (!(await getAuthAdmin(req))) return unauthorized();
  try {
    const { publicKey } = await getVapidKeys();
    return NextResponse.json({ success: true, publicKey });
  } catch (error) {
    return failed(error);
  }
}

// Body with a subscription saves this device; { test: true } sends a test alert.
export async function POST(req: Request) {
  const admin = await getAuthAdmin(req);
  if (!admin) return unauthorized();
  try {
    const body = await req.json().catch(() => ({}));

    if (body.test) {
      const sent = await notifyAdmins({
        title: 'Test alert',
        body: 'Van registration alerts are working.',
        url: '/admin/registrations',
      });
      return NextResponse.json({ success: true, sent });
    }

    const { endpoint, keys } = body.subscription || {};
    if (!String(endpoint).startsWith('https://') || !keys?.p256dh || !keys?.auth) {
      return NextResponse.json({ success: false, error: 'Invalid subscription' }, { status: 400 });
    }
    await connectToDatabase();
    await AdminPushSubscription.updateOne(
      { endpoint },
      { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth }, adminId: admin.id },
      { upsert: true }
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return failed(error);
  }
}

export async function DELETE(req: Request) {
  if (!(await getAuthAdmin(req))) return unauthorized();
  try {
    const { endpoint } = await req.json().catch(() => ({}));
    await connectToDatabase();
    await AdminPushSubscription.deleteOne({ endpoint: String(endpoint) });
    return NextResponse.json({ success: true });
  } catch (error) {
    return failed(error);
  }
}
