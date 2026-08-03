import { z } from 'zod';
import { MediaFileType } from '../../common/types/enums';

export const uploadMediaSchema = z.object({
  fileType: z.nativeEnum(MediaFileType, {
    errorMap: () => ({
      message: 'fileType must be one of: BUSINESS_LOGO, SIGNATURE, STAMP, ATTACHMENT',
    }),
  }),
});

export type UploadMediaDto = z.infer<typeof uploadMediaSchema>;
