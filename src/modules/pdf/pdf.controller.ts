import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { PdfService } from './pdf.service';
import { InvoiceService } from '../invoice/invoice.service';
import { Invoice } from '../../models/invoice.model';
import { Business } from '../../models/business.model';
import { User } from '../../models/user.model';

const isValidObjectId = (str: string): boolean => {
  return mongoose.Types.ObjectId.isValid(str);
};

export class PdfController {
  static async downloadInvoicePdf(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const invoiceId = req.params.id as string;
      let businessId = req.params.businessId as string;

      const whereCondition = isValidObjectId(invoiceId)
        ? { _id: invoiceId }
        : { invoiceNumber: invoiceId };

      let existingInvoice: any = await Invoice.findOne(whereCondition);

      // On-Demand Auto-Sync Fallback: If invoice was created in external API prior to integration
      if (!existingInvoice) {
        try {
          const DUKAN_API_BASE = process.env.DUKAN_API_URL || 'http://localhost:5000/api/v1';
          const token = req.headers.authorization || (req.query.token ? `Bearer ${req.query.token}` : '');
          const dukanRes = await fetch(`${DUKAN_API_BASE}/sales/${invoiceId}`, {
            headers: token ? { 'Authorization': token } : {}
          });
          if (dukanRes.ok) {
            const dukanData = await dukanRes.json();
            const sale = dukanData?.data || dukanData?.sale;
            if (sale) {
              let bId = businessId;
              if (!bId && req.user?.id) {
                const uBiz = await Business.findOne({ userId: req.user.id });
                bId = uBiz?.id;
              }
              if (!bId) {
                const firstBiz = await Business.findOne();
                if (firstBiz) {
                  bId = firstBiz.id;
                } else {
                  const firstUser = await User.findOne();
                  if (firstUser) {
                    const created = await Business.create({
                      userId: firstUser.id,
                      companyName: 'Dukaan Store',
                      email: firstUser.email || 'business@pos.local',
                      country: 'Bangladesh',
                      city: 'Dhaka',
                      address: 'Main Store Address',
                      currency: 'BDT',
                    });
                    bId = created.id;
                  }
                }
              }

              if (bId) {
                existingInvoice = await InvoiceService.createSalesCheckout(bId, {
                  invoiceNumber: sale.invoiceNumber,
                  customerId: sale.customerId,
                  discountValue: Number(sale.discountValue || 0),
                  discountType: sale.discountType || 'FLAT',
                  taxRate: Number(sale.taxRate || 0),
                  paidAmount: Number(sale.paidAmount || 0),
                  currency: 'BDT',
                  items: (sale.items || []).map((it: any) => ({
                    productId: it.productId || it.id || 'prod-1',
                    productName: it.product?.name || 'Product Item',
                    quantity: Number(it.quantity || 1),
                    unitPrice: Number(it.unitPrice || 0),
                    discountValue: Number(it.discountValue || 0),
                    serials: (it.serials || []).map((s: any) => s.serialNumber || s)
                  })),
                  payments: (sale.payments || []).map((p: any) => ({
                    amount: Number(p.amount || 0),
                    paymentMethod: p.paymentMethod || 'CASH',
                    referenceCode: p.referenceCode
                  }))
                });
              }
            }
          }
        } catch (importErr) {
          console.warn('Auto-import invoice from DukanDigit fallback skipped:', importErr);
        }
      }

      if (existingInvoice) {
        businessId = existingInvoice.businessId;
      }

      if (!businessId && req.user?.id) {
        const userBusiness = await Business.findOne({ userId: req.user.id });
        if (userBusiness) {
          businessId = userBusiness.id;
        }
      }

      const { pdfBuffer, filename } = await PdfService.generateInvoicePdf(businessId || '', existingInvoice?.id || invoiceId);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      res.setHeader('Content-Length', pdfBuffer.length);

      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }
}
