import { Request, Response, NextFunction } from 'express';
import { InvoiceService } from './invoice.service';
import { ResponseUtil } from '../../common/utils/response.util';
import { Business } from '../../models/business.model';
import { User } from '../../models/user.model';
import { Invoice } from '../../models/invoice.model';
import { Client } from '../../models/client.model';
import { InvoiceStatus } from '../../common/types/enums';

export class InvoiceController {
  private static async resolveBusinessId(req: Request): Promise<string> {
    let businessId = (req.params.businessId || req.body?.businessId) as string;

    if (!businessId && req.user?.id) {
      const userBusiness = await Business.findOne({ userId: req.user.id });
      if (userBusiness) {
        businessId = userBusiness.id;
      } else {
        const defaultBusiness = await Business.create({
          userId: req.user.id,
          companyName: 'My Business Workspace',
          email: req.user.email || 'business@pos.local',
          country: 'Bangladesh',
          city: 'Dhaka',
          address: 'Main Store Address',
          currency: 'BDT',
        });
        businessId = defaultBusiness.id;
      }
    }

    if (!businessId) {
      const existingBiz = await Business.findOne();
      if (existingBiz) {
        businessId = existingBiz.id;
      } else {
        let systemUser = await User.findOne({ email: 'system@pos.local' });
        if (!systemUser) {
          systemUser = await User.create({
            email: 'system@pos.local',
            passwordHash: '$2b$10$SystemUserPasswordPlaceholderToken',
            firstName: 'Dukaan',
            lastName: 'System',
          });
        }
        const createdBiz = await Business.create({
          userId: systemUser.id,
          companyName: 'Dukaan Digital Store',
          email: 'info@dukaandigital.local',
          country: 'Bangladesh',
          city: 'Dhaka',
          address: 'Dhaka, Bangladesh',
          currency: 'BDT',
        });
        businessId = createdBiz.id;
      }
    }

    return businessId;
  }

  static async createInvoice(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await InvoiceController.resolveBusinessId(req);
      const invoice = await InvoiceService.createInvoice(businessId, req.body);

      return ResponseUtil.success(res, {
        statusCode: 201,
        message: 'Invoice created successfully',
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createSalesCheckout(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await InvoiceController.resolveBusinessId(req);
      const invoice = await InvoiceService.createSalesCheckout(businessId, req.body);

      return ResponseUtil.success(res, {
        statusCode: 201,
        message: 'POS sales checkout processed successfully',
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async syncSalesTransactions(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await InvoiceController.resolveBusinessId(req);
      const body = req.body;
      const transactions = Array.isArray(body) ? body : [body];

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

      return ResponseUtil.success(res, {
        statusCode: 200,
        message: 'Offline sales transactions synchronized successfully',
        data: {
          processed: transactions.length,
          successes,
          failures,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getInvoices(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await InvoiceController.resolveBusinessId(req);
      const result = await InvoiceService.getInvoices(businessId, req.query as any);

      return ResponseUtil.success(res, {
        message: 'Invoices retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getInvoiceById(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await InvoiceController.resolveBusinessId(req);
      const invoiceId = req.params.id as string;
      const invoice = await InvoiceService.getInvoiceById(businessId, invoiceId);

      return ResponseUtil.success(res, {
        message: 'Invoice details retrieved successfully',
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateInvoice(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = req.params.businessId as string;
      const invoiceId = req.params.id as string;
      const invoice = await InvoiceService.updateInvoice(businessId, invoiceId, req.body);

      return ResponseUtil.success(res, {
        message: 'Invoice updated successfully',
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateInvoiceStatus(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = req.params.businessId as string;
      const invoiceId = req.params.id as string;
      const invoice = await InvoiceService.updateInvoiceStatus(businessId, invoiceId, req.body);

      return ResponseUtil.success(res, {
        message: 'Invoice status updated successfully',
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteInvoice(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = req.params.businessId as string;
      const invoiceId = req.params.id as string;
      await InvoiceService.deleteInvoice(businessId, invoiceId);

      return ResponseUtil.success(res, {
        message: 'Invoice deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  static async getStats(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await InvoiceController.resolveBusinessId(req);

      const [totalInvoices, revenueAggregate, totalClients, totalBusinesses] = await Promise.all([
        Invoice.countDocuments({ businessId }),
        Invoice.aggregate([
          {
            $match: {
              businessId: new (require('mongoose').Types.ObjectId)(businessId),
              status: { $in: [InvoiceStatus.PAID, InvoiceStatus.PARTIALLY_PAID] },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$paidAmount' },
            },
          },
        ]),
        Client.countDocuments({ businessId, isDeleted: false }),
        Business.countDocuments({ userId: req.user?.id || '' }),
      ]);

      const totalRevenue = revenueAggregate.length > 0 ? revenueAggregate[0].total : 0;

      return ResponseUtil.success(res, {
        message: 'Dashboard statistics retrieved successfully',
        data: {
          totalInvoices,
          totalRevenue,
          totalClients,
          totalBusinesses,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
