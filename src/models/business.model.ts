import mongoose, { Schema, Document } from 'mongoose';

export interface IBusiness extends Document {
  id: string;
  userId: string | mongoose.Types.ObjectId;
  companyName: string;
  email: string;
  phone?: string;
  website?: string;
  country: string;
  city: string;
  address: string;
  currency: string;
  taxNumber?: string;
  bin?: string;
  tin?: string;
  registrationNumber?: string;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  branchName?: string;
  routingNumber?: string;
  bkashMerchant?: string;
  nagadMerchant?: string;
  logoUrl?: string;
  signatureUrl?: string;
  stampUrl?: string;
  invoicePrefix: string;
  currentInvoiceNumber: number;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessSchema = new Schema<IBusiness>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, default: null },
    website: { type: String, default: null },
    country: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    currency: { type: String, default: 'BDT' },
    taxNumber: { type: String, default: null },
    bin: { type: String, default: null },
    tin: { type: String, default: null },
    registrationNumber: { type: String, default: null },
    bankName: { type: String, default: null },
    accountName: { type: String, default: null },
    accountNumber: { type: String, default: null },
    branchName: { type: String, default: null },
    routingNumber: { type: String, default: null },
    bkashMerchant: { type: String, default: null },
    nagadMerchant: { type: String, default: null },
    logoUrl: { type: String, default: null },
    signatureUrl: { type: String, default: null },
    stampUrl: { type: String, default: null },
    invoicePrefix: { type: String, default: 'BILL-' },
    currentInvoiceNumber: { type: Number, default: 1 },
  },
  {
    timestamps: true,
  }
);

BusinessSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Business = mongoose.model<IBusiness>('Business', BusinessSchema);
