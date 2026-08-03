import { Router } from 'express';
import { BusinessController } from './business.controller';
import { authenticateUser } from '../../common/middlewares/auth.middleware';
import { isBusinessOwner } from '../../common/middlewares/tenant.middleware';
import { validateRequest } from '../../common/middlewares/validate.middleware';
import { createBusinessSchema, updateBusinessSchema } from './business.schema';

const router = Router();

router.use(authenticateUser);

router.post('/', validateRequest({ body: createBusinessSchema }), BusinessController.createBusiness);
router.get('/', BusinessController.getUserBusinesses);
router.get('/:id', isBusinessOwner, BusinessController.getBusinessById);
router.put('/:id', isBusinessOwner, validateRequest({ body: updateBusinessSchema }), BusinessController.updateBusiness);
router.delete('/:id', isBusinessOwner, BusinessController.deleteBusiness);

export default router;
