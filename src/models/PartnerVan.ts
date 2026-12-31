import mongoose, { Schema, Model } from 'mongoose';
import type { DailyStatus, ServiceArea } from '@/lib/partner';

export interface IPartnerVan {
  driverName: string;
  phone: string;
  altPhone: string;
  address: string;
  licenseNumber: string;
  licenseExpiry: string;
  vehicleType: string;
  vehicleModel: string;
  registrationNumber: string;
  capacity: string;
  size: string;
  bodyType: string;
  baseState: string;
  baseCity: string;
  serviceAreas: ServiceArea[];
  dailyStatus: DailyStatus | null;
  currentState: string;
  currentCity: string;
  statusUpdatedAt: Date | null;
  statusHistory: { status: DailyStatus; state: string; city: string; at: Date }[];
  /** Hidden by the admin: kept in the database, not shown publicly. */
  hidden: boolean;
  adminNotes: string;
  seenByAdmin: boolean;
  consentAt: Date;
  pinHash: string;
  pinVersion: number;
  failedPinAttempts: number;
  pinLockedUntil: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const required = { type: String, required: true, trim: true };
const optional = { type: String, default: '', trim: true };

const PartnerVanSchema = new Schema<IPartnerVan>(
  {
    driverName: required,
    phone: { ...required, unique: true },
    altPhone: optional,
    address: required,
    licenseNumber: required,
    licenseExpiry: required,
    vehicleType: required,
    vehicleModel: required,
    registrationNumber: { ...required, unique: true },
    capacity: required,
    size: optional,
    bodyType: required,
    baseState: required,
    baseCity: required,
    serviceAreas: [{ _id: false, state: required, city: optional }],
    dailyStatus: { type: String, enum: ['AVAILABLE', 'BUSY', null], default: null },
    currentState: optional,
    currentCity: optional,
    statusUpdatedAt: { type: Date, default: null },
    statusHistory: [{ _id: false, status: String, state: String, city: String, at: Date }],
    hidden: { type: Boolean, default: false },
    adminNotes: optional,
    seenByAdmin: { type: Boolean, default: false },
    consentAt: { type: Date, required: true },
    pinHash: { type: String, required: true },
    pinVersion: { type: Number, default: 0 },
    failedPinAttempts: { type: Number, default: 0 },
    pinLockedUntil: { type: Date, default: null },
  },
  { timestamps: true }
);

const PartnerVan: Model<IPartnerVan> =
  mongoose.models.PartnerVan || mongoose.model<IPartnerVan>('PartnerVan', PartnerVanSchema);

export default PartnerVan;
