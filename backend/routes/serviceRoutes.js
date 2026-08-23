const express = require('express');
const router = express.Router();
const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

router.get('/', getServices);
router.get('/:id', getServiceById);
router.post('/', authenticateUser, authorizeRole('PROVIDER'), createService);
router.put('/:id', authenticateUser, authorizeRole('PROVIDER', 'ADMIN'), updateService);
router.delete('/:id', authenticateUser, authorizeRole('PROVIDER', 'ADMIN'), deleteService);

module.exports = router;
