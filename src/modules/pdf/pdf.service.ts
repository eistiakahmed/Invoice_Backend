import { InvoiceService } from '../invoice/invoice.service';
import { TemplateService } from '../template/template.service';
import { PdfTemplateEngine } from './pdf.template-engine';
import { PdfProvider } from '../../common/providers/pdf.provider';

export class PdfService {
  static async generateInvoicePdf(businessId: string, invoiceId: string) {
    const invoice = await InvoiceService.getInvoiceById(businessId, invoiceId);

    let templateConfig: any = (invoice as any).business?.template;
    if (!templateConfig && businessId) {
      templateConfig = await TemplateService.getTemplateConfig(businessId);
    }
    if (!templateConfig) {
      templateConfig = TemplateService.DEFAULT_TEMPLATE;
    }

    const showBankDetails =
      (invoice as any).showBankDetails !== undefined && (invoice as any).showBankDetails !== null
        ? Boolean((invoice as any).showBankDetails)
        : (templateConfig.showBankDetails !== undefined ? Boolean(templateConfig.showBankDetails) : true);

    const showBIN =
      (invoice as any).showBIN !== undefined && (invoice as any).showBIN !== null
        ? Boolean((invoice as any).showBIN)
        : (templateConfig.showBIN !== undefined ? Boolean(templateConfig.showBIN) : true);

    const showTIN =
      (invoice as any).showTIN !== undefined && (invoice as any).showTIN !== null
        ? Boolean((invoice as any).showTIN)
        : (templateConfig.showTIN !== undefined ? Boolean(templateConfig.showTIN) : true);

    const effectiveTemplate = {
      ...templateConfig,
      showBankDetails,
      showBIN,
      showTIN,
    };

    const data = {
      invoice,
      client: invoice.client,
      business: invoice.business,
      template: effectiveTemplate,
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
