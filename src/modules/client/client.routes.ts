import { Router } from 'express';
import { ClientController } from './client.controller';
import { authenticateUser } from '../../common/middlewares/auth.middleware';
import { isBusinessOwner } from '../../common/middlewares/tenant.middleware';
import { validateRequest } from '../../common/middlewares/validate.middleware';
import { createClientSchema, updateClientSchema, clientQuerySchema } from './client.schema';

const router = Router({ mergeParams: true });

router.use(authenticateUser, isBusinessOwner);

router.post('/', validateRequest({ body: createClientSchema }), ClientController.createClient);
router.get('/', validateRequest({ query: clientQuerySchema }), ClientController.getClients);
router.get('/:clientId', ClientController.getClientById);
router.put('/:clientId', validateRequest({ body: updateClientSchema }), ClientController.updateClient);
router.delete('/:clientId', ClientController.deleteClient);

export default router;
