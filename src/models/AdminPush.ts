import mongoose, { Schema, Model } from 'mongoose';

export interface IAdminPushSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  adminId: string;
}

const SubscriptionSchema = new Schema<IAdminPushSubscription>(
  {
    endpoint: { type: String, required: true, unique: true },
    keys: { p256dh: { type: String, required: true }, auth: { type: String, required: true } },
    adminId: { type: String, required: true },
  },
  { timestamps: true }
);

export const AdminPushSubscription: Model<IAdminPushSubscription> =
  mongoose.models.AdminPushSubscription ||
  mongoose.model<IAdminPushSubscription>('AdminPushSubscription', SubscriptionSchema);

export interface IPushKeys {
  _id: string;
  publicKey: string;
  privateKey: string;
}

const KeysSchema = new Schema<IPushKeys>({ _id: String, publicKey: String, privateKey: String });

export const PushKeys: Model<IPushKeys> =
  mongoose.models.PushKeys || mongoose.model<IPushKeys>('PushKeys', KeysSchema);
