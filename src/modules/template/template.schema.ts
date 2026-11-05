import { z } from 'zod';

const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

export const updateTemplateSchema = z.object({
  theme: z.enum(['classic', 'modern', 'minimal', 'elegant', 'sidebar', 'pos', 'dukan', 'ecommerce', 'studio', 'cashmemo']).optional(),
  primaryColor: z
    .string()
    .regex(hexColorRegex, 'Primary color must be a valid hex color code (e.g. #3B82F6)')
    .optional(),
  fontFamily: z.enum(['Inter', 'Roboto', 'Outfit', 'Open Sans', 'Courier']).optional(),
  layout: z.enum(['standard', 'compact', 'split']).optional(),
  showLogo: z.boolean().optional(),
  showBIN: z.boolean().optional(),
  showTIN: z.boolean().optional(),
  showSignature: z.boolean().optional(),
  showTerms: z.boolean().optional(),
  showTax: z.boolean().optional(),
  showDiscount: z.boolean().optional(),
  showBankDetails: z.boolean().optional(),
  termsText: z.string().optional(),
  notesText: z.string().optional(),
});

export type UpdateTemplateDto = z.infer<typeof updateTemplateSchema>;
