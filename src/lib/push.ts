import webpush from 'web-push';
import connectToDatabase from './db';
import { AdminPushSubscription, PushKeys } from '@/models/AdminPush';

// Keys come from the environment if set. Otherwise they are generated once and
// kept in the database, so a new server needs no extra setup.
export async function getVapidKeys(): Promise<{ publicKey: string; privateKey: string }> {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;
  if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
    return { publicKey: VAPID_PUBLIC_KEY, privateKey: VAPID_PRIVATE_KEY };
  }

  await connectToDatabase();
  const generated = webpush.generateVAPIDKeys();
  const stored = await PushKeys.findOneAndUpdate(
    { _id: 'vapid' },
    { $setOnInsert: generated },
    { upsert: true, returnDocument: 'after' }
  ).lean();

  return { publicKey: stored!.publicKey, privateKey: stored!.privateKey };
}

export interface PushMessage {
  title: string;
  body: string;
  url: string;
}

/** Sends to every subscribed admin device and returns how many accepted it. */
export async function notifyAdmins(message: PushMessage): Promise<number> {
  await connectToDatabase();
  const subscriptions = await AdminPushSubscription.find().lean();
  if (subscriptions.length === 0) return 0;

  const { publicKey, privateKey } = await getVapidKeys();
  const vapidDetails = {
    subject: process.env.VAPID_SUBJECT || 'mailto:support@b2transport.in',
    publicKey,
    privateKey,
  };

  const results = await Promise.all(
    subscriptions.map(async ({ endpoint, keys }) => {
      try {
        await webpush.sendNotification({ endpoint, keys }, JSON.stringify(message), {
          vapidDetails,
          TTL: 24 * 60 * 60,
          // Deliver at once, even when the phone is locked and saving power.
          urgency: 'high',
          timeout: 10000,
        });
        return true;
      } catch (error: any) {
        // 404 and 410 mean the browser dropped this subscription for good.
        if (error?.statusCode === 404 || error?.statusCode === 410) {
          await AdminPushSubscription.deleteOne({ endpoint });
        } else {
          console.error('Push notification failed:', error?.statusCode || error?.message);
        }
        return false;
      }
    })
  );

  return results.filter(Boolean).length;
}
