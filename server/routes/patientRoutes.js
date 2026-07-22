const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.use(authMiddleware);

// Basic CRUD routes (getAll/getById remain open to PATIENT; the controller filters by ownership)
router.get('/', patientController.getAllPatients);
router.get('/:id', patientController.getPatientById);
router.post('/', requireRole('ADMIN'), patientController.createPatient);
router.put('/:id', requireRole('ADMIN'), patientController.updatePatient);
router.delete('/:id', requireRole('ADMIN'), patientController.deletePatient);

// Additional routes
router.delete('/:id/soft', requireRole('ADMIN'), patientController.softDeletePatient);
router.post('/:id/restore', requireRole('ADMIN'), patientController.restorePatient);
router.get('/debug/all', requireRole('ADMIN'), patientController.debugGetAll);

module.exports = router;