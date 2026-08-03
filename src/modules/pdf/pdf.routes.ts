import { Router } from 'express';
import { PdfController } from './pdf.controller';
import { optionalAuthenticateUser } from '../../common/middlewares/auth.middleware';

const router = Router({ mergeParams: true });

router.use(optionalAuthenticateUser);

// GET /api/v1/pdf/invoices/:id or /api/v1/pdf/:id
router.get('/invoices/:id', PdfController.downloadInvoicePdf);
router.get('/:id', PdfController.downloadInvoicePdf);

export default router;
