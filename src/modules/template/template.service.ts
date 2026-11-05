import { InvoiceTemplate } from '../../models/template.model';
import { UpdateTemplateDto } from './template.schema';

export class TemplateService {
  static readonly DEFAULT_TEMPLATE = {
    theme: 'classic',
    primaryColor: '#dc2626',
    fontFamily: 'Inter',
    layout: 'standard',
    showLogo: true,
    showBIN: true,
    showTIN: true,
    showSignature: true,
    showTerms: true,
    showTax: true,
    showDiscount: true,
    showBankDetails: true,
  };

  static async getTemplateConfig(businessId: string) {
    let template = await InvoiceTemplate.findOne({ businessId });

    if (!template) {
      template = await InvoiceTemplate.create({
        businessId,
        ...this.DEFAULT_TEMPLATE,
      });
    }

    return template.toJSON();
  }

  static async updateTemplateConfig(businessId: string, dto: UpdateTemplateDto) {
    let template = await InvoiceTemplate.findOneAndUpdate(
      { businessId },
      { $set: dto },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return template.toJSON();
  }

  static async resetTemplateConfig(businessId: string) {
    let template = await InvoiceTemplate.findOneAndUpdate(
      { businessId },
      {
        $set: {
          ...this.DEFAULT_TEMPLATE,
          termsText: null,
          notesText: null,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return template.toJSON();
  }
}
