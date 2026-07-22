const express = require('express');
const router = express.Router();
const cancellationController = require('../controllers/cancellationController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', cancellationController.getAllCancellations);
router.post('/', cancellationController.createCancellation);
router.put('/:id', cancellationController.updateCancellation);
router.delete('/:id', cancellationController.deleteCancellation);

module.exports = router;