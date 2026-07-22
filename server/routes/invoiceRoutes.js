const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.use(authMiddleware);

router.get('/', invoiceController.getAllInvoices);
router.get('/:id', invoiceController.getInvoiceById);
router.post('/', requireRole('ADMIN'), invoiceController.createInvoice);
router.put('/:id', requireRole('ADMIN'), invoiceController.updateInvoice);
router.delete('/:id', requireRole('ADMIN'), invoiceController.deleteInvoice);

module.exports = router;
