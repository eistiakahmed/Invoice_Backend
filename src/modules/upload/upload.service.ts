import { MediaFileType } from '../../common/types/enums';
import { MediaFile } from '../../models/media.model';
import { Business } from '../../models/business.model';
import { StorageProvider } from '../../common/providers/storage.provider';
import { BadRequestError, NotFoundError } from '../../common/errors/app.error';

export class UploadService {
  static async uploadFile(businessId: string, fileType: MediaFileType, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestError('No file provided in form-data');
    }

    const folder = `ntechedge_invoices/businesses/${businessId}/${fileType.toLowerCase()}`;
    const resourceType = file.mimetype === 'application/pdf' ? 'raw' : 'image';

    const { fileUrl, publicId } = await StorageProvider.uploadBuffer(file.buffer, folder, resourceType);

    const mediaFile = await MediaFile.create({
      businessId,
      fileType,
      fileUrl,
      publicId,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    });

    if (fileType === MediaFileType.BUSINESS_LOGO) {
      await Business.findByIdAndUpdate(businessId, { logoUrl: fileUrl });
    } else if (fileType === MediaFileType.SIGNATURE) {
      await Business.findByIdAndUpdate(businessId, { signatureUrl: fileUrl });
    } else if (fileType === MediaFileType.STAMP) {
      await Business.findByIdAndUpdate(businessId, { stampUrl: fileUrl });
    }

    return mediaFile.toJSON();
  }

  static async getMediaFiles(businessId: string) {
    const docs = await MediaFile.find({ businessId }).sort({ createdAt: -1 });
    return docs.map((d) => d.toJSON());
  }

  static async deleteMediaFile(businessId: string, mediaId: string) {
    const mediaFile = await MediaFile.findOne({ _id: mediaId, businessId });

    if (!mediaFile) {
      throw new NotFoundError('Media file not found');
    }

    const resourceType = mediaFile.mimeType === 'application/pdf' ? 'raw' : 'image';

    await StorageProvider.deleteFile(mediaFile.publicId, resourceType);
    await MediaFile.findByIdAndDelete(mediaId);
  }
}
