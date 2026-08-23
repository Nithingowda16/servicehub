const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.post('/', authenticateUser, authorizeRole('ADMIN'), createCategory);
router.put('/:id', authenticateUser, authorizeRole('ADMIN'), updateCategory);
router.delete('/:id', authenticateUser, authorizeRole('ADMIN'), deleteCategory);

module.exports = router;
