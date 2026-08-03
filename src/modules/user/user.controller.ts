import { Request, Response } from 'express';
import { UserService } from './user.service';
import { ResponseUtil } from '../../common/utils/response.util';

export class UserController {
  static async getProfile(req: Request, res: Response): Promise<Response> {
    const userId = req.user!.id;
    const user = await UserService.getProfile(userId);

    return ResponseUtil.success(res, {
      message: 'User profile retrieved successfully',
      data: user,
    });
  }

  static async updateProfile(req: Request, res: Response): Promise<Response> {
    const userId = req.user!.id;
    const user = await UserService.updateProfile(userId, req.body);

    return ResponseUtil.success(res, {
      message: 'User profile updated successfully',
      data: user,
    });
  }
}
