import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoiceTemplate extends Document {
  id: string;
  businessId: string | mongoose.Types.ObjectId;
  theme: string;
  primaryColor: string;
  fontFamily: string;
  layout: string;
  showLogo: boolean;
  showBIN: boolean;
  showTIN: boolean;
  showSignature: boolean;
  showTerms: boolean;
  showTax: boolean;
  showDiscount: boolean;
  showBankDetails: boolean;
  termsText?: string;
  notesText?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceTemplateSchema = new Schema<IInvoiceTemplate>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, unique: true, index: true },
    theme: { type: String, default: 'classic' },
    primaryColor: { type: String, default: '#dc2626' },
    fontFamily: { type: String, default: 'Inter' },
    layout: { type: String, default: 'standard' },
    showLogo: { type: Boolean, default: true },
    showBIN: { type: Boolean, default: true },
    showTIN: { type: Boolean, default: true },
    showSignature: { type: Boolean, default: true },
    showTerms: { type: Boolean, default: true },
    showTax: { type: Boolean, default: true },
    showDiscount: { type: Boolean, default: true },
    showBankDetails: { type: Boolean, default: true },
    termsText: { type: String, default: null },
    notesText: { type: String, default: null },
  },
  {
    timestamps: true,
  }
);

InvoiceTemplateSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const InvoiceTemplate = mongoose.model<IInvoiceTemplate>('InvoiceTemplate', InvoiceTemplateSchema);
