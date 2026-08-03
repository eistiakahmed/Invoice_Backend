import { Request, Response, NextFunction } from 'express';
import { SalesService } from './sales.service';
import { ResponseUtil } from '../../common/utils/response.util';
import { Business } from '../../models/business.model';
import { User } from '../../models/user.model';

export class SalesController {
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

  static async checkout(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await SalesController.resolveBusinessId(req);
      const invoice = await SalesService.checkout(businessId, req.body);

      return ResponseUtil.success(res, {
        statusCode: 201,
        message: 'POS sales checkout processed successfully',
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async syncTransactions(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await SalesController.resolveBusinessId(req);
      const body = req.body;
      const transactions = Array.isArray(body) ? body : [body];

      const result = await SalesService.syncTransactions(businessId, transactions);

      return ResponseUtil.success(res, {
        statusCode: 200,
        message: 'Offline sales transactions synchronized successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getSales(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await SalesController.resolveBusinessId(req);
      const result = await SalesService.getSales(businessId, req.query as any);

      return ResponseUtil.success(res, {
        message: 'Sales records retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getSaleById(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const businessId = await SalesController.resolveBusinessId(req);
      const saleId = req.params.id as string;
      const sale = await SalesService.getSaleById(businessId, saleId);

      return ResponseUtil.success(res, {
        message: 'Sale details retrieved successfully',
        data: sale,
      });
    } catch (error) {
      next(error);
    }
  }
}
