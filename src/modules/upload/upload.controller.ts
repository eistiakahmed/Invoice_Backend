import { Request, Response } from 'express';
import { UploadService } from './upload.service';
import { ResponseUtil } from '../../common/utils/response.util';
import { MediaFileType } from '../../common/types/enums';

export class UploadController {
  static async uploadFile(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const fileType = req.body.fileType as MediaFileType;

    const mediaFile = await UploadService.uploadFile(businessId, fileType, req.file);

    return ResponseUtil.success(res, {
      statusCode: 201,
      message: 'File uploaded successfully',
      data: mediaFile,
    });
  }

  static async getMediaFiles(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const mediaFiles = await UploadService.getMediaFiles(businessId);

    return ResponseUtil.success(res, {
      message: 'Media files retrieved successfully',
      data: mediaFiles,
    });
  }

  static async deleteMediaFile(req: Request, res: Response): Promise<Response> {
    const businessId = req.params.businessId as string;
    const mediaId = req.params.id as string;

    await UploadService.deleteMediaFile(businessId, mediaId);

    return ResponseUtil.success(res, {
      message: 'Media file deleted successfully',
    });
  }
}
