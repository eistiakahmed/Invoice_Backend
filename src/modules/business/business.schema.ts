import { z } from 'zod';

export const createBusinessSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  email: z.string().email('Invalid business email address'),
  phone: z.string().optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  country: z.string().min(1, 'Country is required'),
  city: z.string().min(1, 'City is required'),
  address: z.string().min(1, 'Address is required'),
  currency: z.string().default('BDT'),
  taxNumber: z.string().optional(),
  bin: z.string().optional(),
  tin: z.string().optional(),
  registrationNumber: z.string().optional(),
  bankName: z.string().optional(),
  accountName: z.string().optional(),
  accountNumber: z.string().optional(),
  branchName: z.string().optional(),
  routingNumber: z.string().optional(),
  bkashMerchant: z.string().optional(),
  nagadMerchant: z.string().optional(),
  logoUrl: z.string().url('Invalid logo URL').optional().or(z.literal('')),
  signatureUrl: z.string().url('Invalid signature URL').optional().or(z.literal('')),
  stampUrl: z.string().url('Invalid stamp URL').optional().or(z.literal('')),
  invoicePrefix: z.string().default('BILL-'),
});

export const updateBusinessSchema = createBusinessSchema.partial().extend({
  currentInvoiceNumber: z.number().int().min(1).optional(),
});

export type CreateBusinessDto = z.infer<typeof createBusinessSchema>;
export type UpdateBusinessDto = z.infer<typeof updateBusinessSchema>;
