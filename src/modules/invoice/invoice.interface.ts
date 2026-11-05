import { InvoiceStatus } from '../../common/types/enums';
import { IClientResponse } from '../client/client.interface';
import { IBusinessResponse } from '../business/business.interface';

export interface IInvoiceItemData {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  vatRate: number;
  tax: number;
  total: number;
}

export interface IInvoiceResponse {
  id: string;
  businessId: string;
  clientId: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate?: Date | null;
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
  notes?: string | null;
  terms?: string | null;
  pdfUrl?: string | null;
  bankName?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  branchName?: string | null;
  routingNumber?: string | null;
  bkashMerchant?: string | null;
  nagadMerchant?: string | null;
  transactionId?: string | null;
  billedBy?: string | null;
  showBankDetails?: boolean;
  showBIN?: boolean;
  showTIN?: boolean;
  items: IInvoiceItemData[];
  client?: IClientResponse | null;
  business?: IBusinessResponse | null;
  createdAt: Date;
  updatedAt: Date;
  _count?: {
    items: number;
  };
}

export interface IPaginatedInvoicesResponse {
  invoices: IInvoiceResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface IDashboardStatsResponse {
  totalInvoices: number;
  totalRevenue: number;
  totalClients: number;
  totalBusinesses: number;
}
