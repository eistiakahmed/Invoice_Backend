import { InvoiceService } from '../invoice/invoice.service';
import { PdfTemplateEngine } from './pdf.template-engine';
import { PdfProvider } from '../../common/providers/pdf.provider';

export class PdfService {
  static async generateInvoicePdf(businessId: string, invoiceId: string) {
    const invoice = await InvoiceService.getInvoiceById(businessId, invoiceId);

    const data = {
      invoice,
      client: invoice.client,
      business: invoice.business,
      template: invoice.business.template || {
        theme: 'classic',
        primaryColor: '#2563eb',
        fontFamily: 'Inter',
        layout: 'standard',
        showLogo: true,
        showBIN: true,
        showTIN: true,
        showSignature: true,
        showTerms: true,
        showTax: true,
        showDiscount: true,
      },
    };

    const html = PdfTemplateEngine.compileInvoiceHtml(data);
    const pdfBuffer = await PdfProvider.generatePdfBuffer(html);

    const safeInvoiceNumber = invoice.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Invoice_${safeInvoiceNumber}.pdf`;

    return {
      pdfBuffer,
      filename,
    };
  }
}
