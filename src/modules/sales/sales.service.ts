import { InvoiceService } from '../invoice/invoice.service';
import { SalesCheckoutDto, InvoiceQueryDto } from '../invoice/invoice.schema';
import { ISyncSalesResult } from './sales.interface';

export class SalesService {
  static async checkout(businessId: string, dto: SalesCheckoutDto) {
    return InvoiceService.createSalesCheckout(businessId, dto);
  }

  static async syncTransactions(businessId: string, transactions: SalesCheckoutDto[]): Promise<ISyncSalesResult> {
    const successes: Array<{ invoiceNumber?: string | null; saleId: string }> = [];
    const failures: Array<{ invoiceNumber?: string | null; error: string }> = [];

    for (const txData of transactions) {
      try {
        const invoice = await InvoiceService.createSalesCheckout(businessId, txData);
        successes.push({
          invoiceNumber: invoice.invoiceNumber,
          saleId: invoice.id,
        });
      } catch (err: any) {
        failures.push({
          invoiceNumber: txData?.invoiceNumber || null,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return {
      processed: transactions.length,
      successes,
      failures,
    };
  }

  static async getSales(businessId: string, query: InvoiceQueryDto) {
    return InvoiceService.getInvoices(businessId, query);
  }

  static async getSaleById(businessId: string, saleId: string) {
    return InvoiceService.getInvoiceById(businessId, saleId);
  }
}

