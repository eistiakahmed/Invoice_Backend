import { Router } from 'express';
import { SalesController } from './sales.controller';
import { PdfController } from '../pdf/pdf.controller';
import { optionalAuthenticateUser } from '../../common/middlewares/auth.middleware';
import { validateRequest } from '../../common/middlewares/validate.middleware';
import { salesCheckoutSchema, invoiceQuerySchema } from './sales.schema';

const router = Router();

// Sales endpoints use optional auth for POS integrations and public PDF downloads
router.use(optionalAuthenticateUser);

// POST /api/v1/sales/checkout
router.post('/checkout', validateRequest({ body: salesCheckoutSchema }), SalesController.checkout);

// POST /api/v1/sales/sync (bulk sync offline transactions)
router.post('/sync', SalesController.syncTransactions);

// GET /api/v1/sales
router.get('/', validateRequest({ query: invoiceQuerySchema }), SalesController.getSales);

// GET /api/v1/sales/:id
router.get('/:id', SalesController.getSaleById);

// GET /api/v1/sales/:id/pdf
router.get('/:id/pdf', PdfController.downloadInvoicePdf);

export default router;
