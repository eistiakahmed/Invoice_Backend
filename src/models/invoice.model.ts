import mongoose, { Schema, Document } from 'mongoose';
import { InvoiceStatus } from '../common/types/enums';

export interface IInvoiceItem {
  id?: string;
  _id?: any;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  vatRate: number;
  tax: number;
  total: number;
}

export interface IInvoice extends Document {
  id: string;
  businessId: string | mongoose.Types.ObjectId;
  clientId: string | mongoose.Types.ObjectId;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate?: Date;
  currency: string;
  vatEnabled: boolean;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shipping: number;
  adjustment: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  notes?: string;
  terms?: string;
  pdfUrl?: string;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  branchName?: string;
  routingNumber?: string;
  bkashMerchant?: string;
  nagadMerchant?: string;
  transactionId?: string;
  billedBy?: string;
  showBankDetails?: boolean;
  showBIN?: boolean;
  showTIN?: boolean;
  items: IInvoiceItem[];
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceItemSchema = new Schema<IInvoiceItem>(
  {
    description: { type: String, required: true },
    quantity: { type: Number, required: true, default: 1 },
    unitPrice: { type: Number, required: true, default: 0 },
    discount: { type: Number, default: 0 },
    vatRate: { type: Number, default: 15 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true, default: 0 },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

InvoiceItemSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id ? ret._id.toString() : undefined;
    delete ret._id;
    return ret;
  },
});

const InvoiceSchema = new Schema<IInvoice>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
    invoiceNumber: { type: String, required: true },
    status: { type: String, enum: Object.values(InvoiceStatus), default: InvoiceStatus.DRAFT, index: true },
    issueDate: { type: Date, required: true },
    dueDate: { type: Date, default: null },
    currency: { type: String, default: 'BDT' },
    vatEnabled: { type: Boolean, default: true },
    subtotal: { type: Number, default: 0 },
    discountTotal: { type: Number, default: 0 },
    taxTotal: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    adjustment: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    notes: { type: String, default: null },
    terms: { type: String, default: null },
    pdfUrl: { type: String, default: null },
    bankName: { type: String, default: null },
    accountName: { type: String, default: null },
    accountNumber: { type: String, default: null },
    branchName: { type: String, default: null },
    routingNumber: { type: String, default: null },
    bkashMerchant: { type: String, default: null },
    nagadMerchant: { type: String, default: null },
    transactionId: { type: String, default: null },
    billedBy: { type: String, default: null },
    showBankDetails: { type: Boolean, default: true },
    showBIN: { type: Boolean, default: true },
    showTIN: { type: Boolean, default: true },
    items: [InvoiceItemSchema],
  },
  {
    timestamps: true,
  }
);

InvoiceSchema.index({ businessId: 1, invoiceNumber: 1 }, { unique: true });
InvoiceSchema.index({ businessId: 1, status: 1 });

InvoiceSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Invoice = mongoose.model<IInvoice>('Invoice', InvoiceSchema);
