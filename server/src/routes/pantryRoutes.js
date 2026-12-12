const express = require('express');
const { body, query } = require('express-validator');
const {
  create,
  expiring,
  getById,
  list,
  remove,
  update,
} = require('../controllers/pantryController');
const authMiddleware = require('../middleware/authMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();
const categories = ['vegetables', 'fruits', 'dairy', 'grains', 'spices', 'other'];
const units = ['g', 'kg', 'ml', 'litre', 'pcs'];

router.use(authMiddleware);

router.param('id', (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return res.status(404).json({ message: 'Pantry item not found' });
  }
  return next();
});

router.get('/expiring', expiring);
router.get(
  '/',
  [
    query('category').optional().isIn(categories).withMessage('Invalid category'),
    query('search')
      .optional()
      .isString()
      .withMessage('Search must be a string')
      .bail()
      .trim(),
  ],
  validateMiddleware,
  list,
);

router.post(
  '/',
  [
    body('name')
      .isString()
      .withMessage('Name is required')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('Name is required'),
    body('quantity')
      .isFloat({ gt: 0 })
      .withMessage('Quantity must be greater than 0')
      .bail()
      .toFloat(),
    body('unit').optional().isIn(units).withMessage('Invalid unit'),
    body('category').optional().isIn(categories).withMessage('Invalid category'),
    body('expiryDate')
      .optional({ nullable: true })
      .isISO8601()
      .withMessage('Expiry date must be a valid date')
      .bail()
      .toDate(),
  ],
  validateMiddleware,
  create,
);

router.get('/:id', getById);

router.put(
  '/:id',
  [
    body('name')
      .optional()
      .isString()
      .withMessage('Name must be a string')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('Name is required'),
    body('quantity')
      .optional()
      .isFloat({ gt: 0 })
      .withMessage('Quantity must be greater than 0')
      .bail()
      .toFloat(),
    body('unit').optional().isIn(units).withMessage('Invalid unit'),
    body('category').optional().isIn(categories).withMessage('Invalid category'),
    body('expiryDate')
      .optional({ nullable: true })
      .isISO8601()
      .withMessage('Expiry date must be a valid date')
      .bail()
      .toDate(),
  ],
  validateMiddleware,
  update,
);

router.delete('/:id', remove);

module.exports = router;
