import { Request, Response } from 'express';
import { TemplateService } from './template.service';
import { ResponseUtil } from '../../common/utils/response.util';

export class TemplateController {
  static async getTemplateConfig(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const template = await TemplateService.getTemplateConfig(businessId);

    return ResponseUtil.success(res, {
      message: 'Invoice template configuration retrieved successfully',
      data: template,
    });
  }

  static async updateTemplateConfig(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const template = await TemplateService.updateTemplateConfig(businessId, req.body);

    return ResponseUtil.success(res, {
      message: 'Invoice template configuration updated successfully',
      data: template,
    });
  }

  static async resetTemplateConfig(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const template = await TemplateService.resetTemplateConfig(businessId);

    return ResponseUtil.success(res, {
      message: 'Invoice template configuration reset to defaults',
      data: template,
    });
  }
}
