import { Request, Response } from 'express';
import { ClientService } from './client.service';
import { ResponseUtil } from '../../common/utils/response.util';

export class ClientController {
  static async createClient(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const client = await ClientService.createClient(businessId, req.body);

    return ResponseUtil.success(res, {
      statusCode: 201,
      message: 'Client created successfully',
      data: client,
    });
  }

  static async getClients(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const result = await ClientService.getClients(businessId, req.query as any);

    return ResponseUtil.success(res, {
      message: 'Clients retrieved successfully',
      data: result,
    });
  }

  static async getClientById(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const clientId = req.params.clientId as string;
    const client = await ClientService.getClientById(businessId, clientId);

    return ResponseUtil.success(res, {
      message: 'Client details retrieved successfully',
      data: client,
    });
  }

  static async updateClient(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const clientId = req.params.clientId as string;
    const client = await ClientService.updateClient(businessId, clientId, req.body);

    return ResponseUtil.success(res, {
      message: 'Client updated successfully',
      data: client,
    });
  }

  static async deleteClient(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const clientId = req.params.clientId as string;
    await ClientService.deleteClient(businessId, clientId);

    return ResponseUtil.success(res, {
      message: 'Client deleted successfully',
    });
  }
}
