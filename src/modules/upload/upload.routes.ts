import { Router } from 'express';
import { UploadController } from './upload.controller';
import { authenticateUser } from '../../common/middlewares/auth.middleware';
import { isBusinessOwner } from '../../common/middlewares/tenant.middleware';
import { uploadSingleFile } from '../../common/middlewares/upload.middleware';
import { validateRequest } from '../../common/middlewares/validate.middleware';
import { uploadMediaSchema } from './upload.schema';

const router = Router({ mergeParams: true });

router.use(authenticateUser, isBusinessOwner);

router.post(
  '/upload',
  uploadSingleFile,
  validateRequest({ body: uploadMediaSchema }),
  UploadController.uploadFile
);

router.get('/', UploadController.getMediaFiles);
router.delete('/:id', UploadController.deleteMediaFile);

export default router;
