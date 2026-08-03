import { Request, Response } from 'express';
import { BusinessService } from './business.service';
import { ResponseUtil } from '../../common/utils/response.util';

export class BusinessController {
  static async createBusiness(req: Request, res: Response): Promise<Response> {
    const userId = req.user!.id;
    const business = await BusinessService.createBusiness(userId, req.body);

    return ResponseUtil.success(res, {
      statusCode: 201,
      message: 'Business created successfully',
      data: business,
    });
  }

  static async getUserBusinesses(req: Request, res: Response): Promise<Response> {
    const userId = req.user!.id;
    const businesses = await BusinessService.getUserBusinesses(userId);

    return ResponseUtil.success(res, {
      message: 'User businesses retrieved successfully',
      data: businesses,
    });
  }

  static async getBusinessById(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.id as string;
    const business = await BusinessService.getBusinessById(businessId);

    return ResponseUtil.success(res, {
      message: 'Business details retrieved successfully',
      data: business,
    });
  }

  static async updateBusiness(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.id as string;
    const business = await BusinessService.updateBusiness(businessId, req.body);

    return ResponseUtil.success(res, {
      message: 'Business updated successfully',
      data: business,
    });
  }

  static async deleteBusiness(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.id as string;
    await BusinessService.deleteBusiness(businessId);

    return ResponseUtil.success(res, {
      message: 'Business deleted successfully',
    });
  }
}
