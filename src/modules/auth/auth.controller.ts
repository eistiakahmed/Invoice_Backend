import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ResponseUtil } from '../../common/utils/response.util';
import { env } from '../../config/env.config';

export class AuthController {
  static async register(req: Request, res: Response): Promise<Response> {
    const user = await AuthService.register(req.body);
    return ResponseUtil.success(res, {
      statusCode: 201,
      message: 'User registered successfully',
      data: user,
    });
  }

  static async login(req: Request, res: Response): Promise<Response> {
    const { user, accessToken, refreshToken } = await AuthService.login(req.body);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true, // Always use secure cookies for HTTPS
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return ResponseUtil.success(res, {
      message: 'Logged in successfully',
      data: {
        user,
        accessToken,
        // refreshToken is only stored in httpOnly cookie for security
      },
    });
  }

  static async refresh(req: Request, res: Response): Promise<Response> {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const tokens = await AuthService.refresh(refreshToken);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: true, // Always use secure cookies for HTTPS
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return ResponseUtil.success(res, {
      message: 'Token refreshed successfully',
      data: {
        accessToken: tokens.accessToken,
        // refreshToken is only stored in httpOnly cookie for security
      },
    });
  }

  static async logout(req: Request, res: Response): Promise<Response> {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    await AuthService.logout(refreshToken);
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: true,
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    });

    return ResponseUtil.success(res, {
      message: 'Logged out successfully',
    });
  }
}
