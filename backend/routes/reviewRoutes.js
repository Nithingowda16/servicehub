const express = require('express');
const router = express.Router();
const { createReview, getProviderReviews } = require('../controllers/reviewController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

router.get('/provider/:id', getProviderReviews);
router.post('/', authenticateUser, authorizeRole('CUSTOMER'), createReview);

module.exports = router;
