export interface IPosPaymentInput {
  amount: number;
  paymentMethod: 'CASH' | 'CARD' | 'DIGITAL_TRANSFER';
  referenceCode?: string | null;
}

export interface IPosItemInput {
  productId: string;
  productName?: string;
  quantity: number;
  unitPrice: number;
  discountValue?: number;
  serials?: string[];
}

export interface ISalesCheckoutInput {
  customerId?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  shopName?: string | null;
  companyName?: string | null;
  shopPhone?: string | null;
  shopAddress?: string | null;
  shopCity?: string | null;
  discountType?: 'PERCENTAGE' | 'FLAT' | null;
  discountValue?: number;
  taxRate?: number;
  paidAmount: number;
  promiseDate?: string | null;
  invoiceNumber?: string | null;
  items: IPosItemInput[];
  payments?: IPosPaymentInput[];
  currency?: string;
}

export interface ISyncSalesResult {
  processed: number;
  successes: Array<{ invoiceNumber?: string | null; saleId: string }>;
  failures: Array<{ invoiceNumber?: string | null; error: string }>;
}
