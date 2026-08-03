import { cloudinary } from '../../config/cloudinary.config';
import { BadRequestError } from '../errors/app.error';

export interface UploadResult {
  fileUrl: string;
  publicId: string;
}

export class StorageProvider {
  static async uploadBuffer(
    buffer: Buffer,
    folder: string,
    resourceType: 'image' | 'raw' | 'auto' = 'auto'
  ): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
        },
        (error, result) => {
          if (error || !result) {
            return reject(new BadRequestError(`Cloudinary upload failed: ${error?.message || 'Unknown error'}`));
          }
          resolve({
            fileUrl: result.secure_url,
            publicId: result.public_id,
          });
        }
      );

      uploadStream.end(buffer);
    });
  }

  static async deleteFile(publicId: string, resourceType: 'image' | 'raw' | 'auto' = 'auto'): Promise<void> {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }
}
