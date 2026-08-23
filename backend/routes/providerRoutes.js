const express = require('express');
const router = express.Router();
const { getProviders, getProviderById, updateProviderProfile } = require('../controllers/providerController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

router.get('/', getProviders);
router.get('/:id', getProviderById);
router.put('/profile', authenticateUser, authorizeRole('PROVIDER'), updateProviderProfile);

module.exports = router;
