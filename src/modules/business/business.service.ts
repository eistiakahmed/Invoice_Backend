import { Business } from '../../models/business.model';
import { InvoiceTemplate } from '../../models/template.model';
import { Client } from '../../models/client.model';
import { Invoice } from '../../models/invoice.model';
import { CreateBusinessDto, UpdateBusinessDto } from './business.schema';
import { NotFoundError } from '../../common/errors/app.error';

export class BusinessService {
  static async createBusiness(userId: string, dto: CreateBusinessDto) {
    const business = await Business.create({
      userId,
      companyName: dto.companyName,
      email: dto.email,
      phone: dto.phone || null,
      website: dto.website || null,
      country: dto.country,
      city: dto.city,
      address: dto.address,
      currency: dto.currency || 'USD',
      taxNumber: dto.taxNumber || null,
      bin: (dto as any).bin || null,
      tin: (dto as any).tin || null,
      registrationNumber: dto.registrationNumber || null,
      bankName: (dto as any).bankName || null,
      accountName: (dto as any).accountName || null,
      accountNumber: (dto as any).accountNumber || null,
      branchName: (dto as any).branchName || null,
      routingNumber: (dto as any).routingNumber || null,
      bkashMerchant: (dto as any).bkashMerchant || null,
      nagadMerchant: (dto as any).nagadMerchant || null,
      logoUrl: dto.logoUrl || null,
      signatureUrl: dto.signatureUrl || null,
      stampUrl: dto.stampUrl || null,
      invoicePrefix: dto.invoicePrefix || 'BILL-',
    });

    // Create default Invoice Template configuration
    await InvoiceTemplate.create({
      businessId: business.id,
      theme: 'classic',
      primaryColor: '#dc2626',
      fontFamily: 'Inter',
      layout: 'standard',
      showLogo: true,
      showSignature: true,
      showTerms: true,
      showTax: true,
      showDiscount: true,
    });

    return business.toJSON();
  }

  static async getUserBusinesses(userId: string) {
    const businesses = await Business.find({ userId }).sort({ createdAt: -1 });

    const result = await Promise.all(
      businesses.map(async (b) => {
        const template = await InvoiceTemplate.findOne({ businessId: b.id });
        const clientCount = await Client.countDocuments({ businessId: b.id, isDeleted: false });
        const invoiceCount = await Invoice.countDocuments({ businessId: b.id });

        const json = b.toJSON();
        return {
          ...json,
          template: template ? template.toJSON() : null,
          _count: {
            clients: clientCount,
            invoices: invoiceCount,
          },
        };
      })
    );

    return result;
  }

  static async getBusinessById(businessId: string) {
    const business = await Business.findById(businessId);

    if (!business) {
      throw new NotFoundError('Business not found');
    }

    const template = await InvoiceTemplate.findOne({ businessId: business.id });
    const clientCount = await Client.countDocuments({ businessId: business.id, isDeleted: false });
    const invoiceCount = await Invoice.countDocuments({ businessId: business.id });

    return {
      ...business.toJSON(),
      template: template ? template.toJSON() : null,
      _count: {
        clients: clientCount,
        invoices: invoiceCount,
      },
    };
  }

  static async updateBusiness(businessId: string, dto: UpdateBusinessDto) {
    const business = await Business.findByIdAndUpdate(businessId, { $set: dto }, { new: true });

    if (!business) {
      throw new NotFoundError('Business not found');
    }

    const template = await InvoiceTemplate.findOne({ businessId: business.id });

    return {
      ...business.toJSON(),
      template: template ? template.toJSON() : null,
    };
  }

  static async deleteBusiness(businessId: string) {
    const business = await Business.findByIdAndDelete(businessId);
    if (business) {
      await InvoiceTemplate.deleteMany({ businessId });
      await Client.deleteMany({ businessId });
      await Invoice.deleteMany({ businessId });
    }
  }
}

