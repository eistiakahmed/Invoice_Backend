import mongoose, { Schema, Document } from 'mongoose';

export interface IClient extends Document {
  id: string;
  businessId: string | mongoose.Types.ObjectId;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  country: string;
  city: string;
  address: string;
  bin?: string;
  tin?: string;
  notes?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema = new Schema<IClient>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    name: { type: String, required: true, trim: true },
    company: { type: String, default: null },
    email: { type: String, required: true, trim: true },
    phone: { type: String, default: null },
    country: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    bin: { type: String, default: null },
    tin: { type: String, default: null },
    notes: { type: String, default: null },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

ClientSchema.index({ businessId: 1, email: 1 });

ClientSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Client = mongoose.model<IClient>('Client', ClientSchema);
