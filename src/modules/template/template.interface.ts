export interface IInvoiceTemplateResponse {
  id: string;
  businessId: string;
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
  termsText?: string | null;
  notesText?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUpdateTemplateInput {
  theme?: string;
  primaryColor?: string;
  fontFamily?: string;
  layout?: string;
  showLogo?: boolean;
  showBIN?: boolean;
  showTIN?: boolean;
  showSignature?: boolean;
  showTerms?: boolean;
  showTax?: boolean;
  showDiscount?: boolean;
  termsText?: string | null;
  notesText?: string | null;
}
