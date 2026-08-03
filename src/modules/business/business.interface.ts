import { IInvoiceTemplateResponse } from '../template/template.interface';

export interface IBusinessCount {
  clients: number;
  invoices: number;
}

export interface IBusinessResponse {
  id: string;
  userId: string;
  companyName: string;
  email: string;
  phone?: string | null;
  website?: string | null;
  country: string;
  city: string;
  address: string;
  currency: string;
  taxNumber?: string | null;
  bin?: string | null;
  tin?: string | null;
  registrationNumber?: string | null;
  bankName?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  branchName?: string | null;
  routingNumber?: string | null;
  bkashMerchant?: string | null;
  nagadMerchant?: string | null;
  logoUrl?: string | null;
  signatureUrl?: string | null;
  stampUrl?: string | null;
  invoicePrefix: string;
  currentInvoiceNumber: number;
  createdAt: Date;
  updatedAt: Date;
  template?: IInvoiceTemplateResponse | null;
  _count?: IBusinessCount;
}

export interface ICreateBusinessInput {
  companyName: string;
  email: string;
  phone?: string;
  website?: string;
  country: string;
  city: string;
  address: string;
  currency?: string;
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
  invoicePrefix?: string;
}
