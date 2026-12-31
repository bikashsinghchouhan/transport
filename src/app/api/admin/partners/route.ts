import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import PartnerVan from '@/models/PartnerVan';
import { getAuthAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// Marks every registration as read.
export async function PATCH(req: Request) {
  if (!(await getAuthAdmin(req))) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    await connectToDatabase();
    await PartnerVan.updateMany({ seenByAdmin: false }, { seenByAdmin: true });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Mark read error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  if (!(await getAuthAdmin(req))) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    await connectToDatabase();

    // The header bell only needs the unread count and the latest few.
    if (new URL(req.url).searchParams.get('feed') === '1') {
      const [count, items] = await Promise.all([
        PartnerVan.countDocuments({ seenByAdmin: false }),
        PartnerVan.find()
          .select('driverName vehicleType baseCity baseState seenByAdmin createdAt')
          .sort({ createdAt: -1 })
          .limit(8)
          .lean(),
      ]);
      return NextResponse.json({ success: true, count, items });
    }

    const partners = await PartnerVan.find()
      .select('-pinHash -pinVersion -failedPinAttempts -pinLockedUntil -statusHistory')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, partners });
  } catch (error) {
    console.error('List partners error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load registrations' }, { status: 500 });
  }
}
