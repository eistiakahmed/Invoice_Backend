import { Router } from 'express';
import { TemplateController } from './template.controller';
import { authenticateUser } from '../../common/middlewares/auth.middleware';
import { isBusinessOwner } from '../../common/middlewares/tenant.middleware';
import { validateRequest } from '../../common/middlewares/validate.middleware';
import { updateTemplateSchema } from './template.schema';

const router = Router({ mergeParams: true });

router.use(authenticateUser, isBusinessOwner);

router.get('/', TemplateController.getTemplateConfig);
router.put('/', validateRequest({ body: updateTemplateSchema }), TemplateController.updateTemplateConfig);
router.post('/reset', TemplateController.resetTemplateConfig);

export default router;
