import { z } from 'zod';
import { InvoiceStatus } from '../../common/types/enums';

export const createInvoiceItemSchema = z.object({
  description: z.string().min(1, 'Line item description is required'),
  quantity: z.number().positive('Quantity must be greater than 0'),
  unitPrice: z.number().min(0, 'Unit price cannot be negative'),
  discount: z.number().min(0, 'Discount cannot be negative').default(0),
  vatRate: z.number().min(0, 'VAT rate % cannot be negative').default(15),
  tax: z.number().min(0, 'Tax cannot be negative').default(0),
});

export const createInvoiceSchema = z
  .object({
    clientId: z.string().min(1, 'Invalid client ID'),
    issueDate: z.string().min(1, 'Issue date is required'),
    dueDate: z.string().optional().nullable().or(z.literal('')),
    currency: z.string().default('BDT'),
    vatEnabled: z.boolean().default(true),
    invoiceNumberType: z.enum(['auto', 'custom']).default('auto'),
    customInvoiceNumber: z.string().optional(),
    status: z
      .union([z.nativeEnum(InvoiceStatus), z.literal('UNPAID')])
      .transform((val) => (val === 'UNPAID' ? InvoiceStatus.SENT : val))
      .default(InvoiceStatus.DRAFT),
    items: z.array(createInvoiceItemSchema).min(1, 'Invoice must have at least one line item'),
    shipping: z.number().min(0).default(0),
    adjustment: z.number().default(0),
    paidAmount: z.number().min(0).default(0),
    notes: z.string().optional(),
    terms: z.string().optional(),
    bankName: z.string().optional(),
    accountName: z.string().optional(),
    accountNumber: z.string().optional(),
    branchName: z.string().optional(),
    routingNumber: z.string().optional(),
    bkashMerchant: z.string().optional(),
    nagadMerchant: z.string().optional(),
    transactionId: z.string().optional(),
    billedBy: z.string().optional(),
    showBankDetails: z.boolean().optional(),
    showBIN: z.boolean().optional(),
    showTIN: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.invoiceNumberType === 'custom' && !data.customInvoiceNumber) {
        return false;
      }
      return true;
    },
    {
      message: 'Custom invoice number is required when invoiceNumberType is set to custom',
      path: ['customInvoiceNumber'],
    }
  );

export const updateInvoiceSchema = z.object({
  clientId: z.string().min(1).optional(),
  issueDate: z.string().optional(),
  dueDate: z.string().optional().nullable().or(z.literal('')),
  currency: z.string().optional(),
  vatEnabled: z.boolean().optional(),
  status: z
    .union([z.nativeEnum(InvoiceStatus), z.literal('UNPAID')])
    .transform((val) => (val === 'UNPAID' ? InvoiceStatus.SENT : val))
    .optional(),
  items: z.array(createInvoiceItemSchema).min(1).optional(),
  shipping: z.number().min(0).optional(),
  adjustment: z.number().optional(),
  paidAmount: z.number().min(0).optional(),
  notes: z.string().optional(),
  terms: z.string().optional(),
  bankName: z.string().optional(),
  accountName: z.string().optional(),
  accountNumber: z.string().optional(),
  branchName: z.string().optional(),
  routingNumber: z.string().optional(),
  bkashMerchant: z.string().optional(),
  nagadMerchant: z.string().optional(),
  transactionId: z.string().optional(),
  billedBy: z.string().optional(),
  showBankDetails: z.boolean().optional(),
  showBIN: z.boolean().optional(),
  showTIN: z.boolean().optional(),
});

export const updateInvoiceStatusSchema = z.object({
  status: z.nativeEnum(InvoiceStatus),
  paidAmount: z.number().min(0).optional(),
});

export const invoiceQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? Math.max(1, parseInt(val, 10)) : 1)),
  limit: z.string().optional().transform((val) => (val ? Math.min(100, Math.max(1, parseInt(val, 10))) : 10)),
  search: z.string().optional().transform((val) => val || undefined),
  status: z
    .string()
    .optional()
    .transform((val) => (val && val !== '' ? val : undefined))
    .pipe(z.nativeEnum(InvoiceStatus).optional()),
  clientId: z
    .string()
    .optional()
    .transform((val) => (val && val !== '' ? val : undefined))
    .pipe(z.string().min(1).optional()),
  startDate: z.string().optional().transform((val) => val || undefined),
  endDate: z.string().optional().transform((val) => val || undefined),
  sortBy: z.enum(['issueDate', 'dueDate', 'createdAt', 'grandTotal', 'invoiceNumber']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const posPaymentSchema = z.object({
  amount: z.number().min(0, 'Payment amount must be >= 0'),
  paymentMethod: z.enum(['CASH', 'CARD', 'DIGITAL_TRANSFER']),
  referenceCode: z.string().nullable().optional(),
});

export const posItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  productName: z.string().optional(),
  quantity: z.number().positive('Quantity must be greater than 0'),
  unitPrice: z.number().min(0, 'Unit price cannot be negative'),
  discountValue: z.number().min(0).default(0),
  serials: z.array(z.string()).optional().default([]),
});

export const salesCheckoutSchema = z.object({
  customerId: z.string().nullable().optional(),
  customerName: z.string().nullable().optional(),
  customerPhone: z.string().nullable().optional(),
  shopName: z.string().nullable().optional(),
  companyName: z.string().nullable().optional(),
  shopPhone: z.string().nullable().optional(),
  shopAddress: z.string().nullable().optional(),
  shopCity: z.string().nullable().optional(),
  discountType: z.enum(['PERCENTAGE', 'FLAT']).nullable().optional(),
  discountValue: z.number().min(0).default(0),
  taxRate: z.number().min(0).default(0),
  paidAmount: z.number().min(0, 'Paid amount is required and must be >= 0'),
  promiseDate: z.string().optional().nullable(),
  invoiceNumber: z.string().optional().nullable(),
  items: z.array(posItemSchema).min(1, 'At least one item is required'),
  payments: z.array(posPaymentSchema).optional().default([]),
  currency: z.string().default('BDT'),
});

export type CreateInvoiceDto = z.infer<typeof createInvoiceSchema>;
export type UpdateInvoiceDto = z.infer<typeof updateInvoiceSchema>;
export type UpdateInvoiceStatusDto = z.infer<typeof updateInvoiceStatusSchema>;
export type InvoiceQueryDto = z.infer<typeof invoiceQuerySchema>;
export type SalesCheckoutDto = z.infer<typeof salesCheckoutSchema>;
