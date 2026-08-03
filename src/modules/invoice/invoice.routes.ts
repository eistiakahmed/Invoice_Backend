import { Router } from 'express';
import { InvoiceController } from './invoice.controller';
import { PdfController } from '../pdf/pdf.controller';
import { authenticateUser } from '../../common/middlewares/auth.middleware';
import { isBusinessOwner } from '../../common/middlewares/tenant.middleware';
import { validateRequest } from '../../common/middlewares/validate.middleware';
import { createInvoiceSchema, updateInvoiceSchema, updateInvoiceStatusSchema, invoiceQuerySchema, salesCheckoutSchema } from './invoice.schema';

const router = Router({ mergeParams: true });

router.use(authenticateUser, isBusinessOwner);

router.post('/', validateRequest({ body: createInvoiceSchema }), InvoiceController.createInvoice);
router.post('/pos', validateRequest({ body: salesCheckoutSchema }), InvoiceController.createSalesCheckout);
router.post('/checkout', validateRequest({ body: salesCheckoutSchema }), InvoiceController.createSalesCheckout);
router.get('/', validateRequest({ query: invoiceQuerySchema }), InvoiceController.getInvoices);
router.get('/stats', InvoiceController.getStats);
router.get('/:id', InvoiceController.getInvoiceById);
router.get('/:id/pdf', PdfController.downloadInvoicePdf);
router.put('/:id', validateRequest({ body: updateInvoiceSchema }), InvoiceController.updateInvoice);
router.patch('/:id/status', validateRequest({ body: updateInvoiceStatusSchema }), InvoiceController.updateInvoiceStatus);
router.delete('/:id', InvoiceController.deleteInvoice);

export default router;
