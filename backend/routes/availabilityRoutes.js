const express = require('express');
const router = express.Router();
const { getProviderAvailability, setMyAvailability } = require('../controllers/availabilityController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

router.get('/:providerId', getProviderAvailability);
router.put('/', authenticateUser, authorizeRole('PROVIDER'), setMyAvailability);

module.exports = router;
