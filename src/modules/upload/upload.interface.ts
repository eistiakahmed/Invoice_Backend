import { MediaFileType } from '../../common/types/enums';

export interface IMediaFileResponse {
  id: string;
  businessId: string;
  fileType: MediaFileType;
  fileUrl: string;
  publicId: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: Date;
}
