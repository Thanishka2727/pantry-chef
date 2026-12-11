const express = require('express');
const { body } = require('express-validator');
const {
  create,
  list,
  remove,
  suggest,
} = require('../controllers/recipeController');
const authMiddleware = require('../middleware/authMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();
const sources = ['ai', 'manual'];

router.use(authMiddleware);

router.param('id', (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return res.status(404).json({ message: 'Recipe not found' });
  }
  return next();
});

router.post(
  '/suggest',
  [
    body().custom((value) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new Error('Request body must be an object');
      }

      const hasItemIds = Object.prototype.hasOwnProperty.call(value, 'itemIds');
      const hasUseAll = Object.prototype.hasOwnProperty.call(value, 'useAll');
      const useAll = value.useAll === true;
      if (
        (hasItemIds && hasUseAll) ||
        (!hasItemIds && !useAll) ||
        (hasUseAll && typeof value.useAll !== 'boolean')
      ) {
        throw new Error('Choose either itemIds or useAll: true');
      }
      return true;
    }),
    body('itemIds')
      .optional()
      .isArray({ min: 1 })
      .withMessage('itemIds must be a non-empty array'),
    body('itemIds.*').isMongoId().withMessage('Each item ID must be valid'),
    body('filters')
      .optional()
      .custom((value) => value !== null && typeof value === 'object' && !Array.isArray(value))
      .withMessage('filters must be an object'),
    body('filters.diet')
      .optional()
      .isIn(['veg', 'nonveg'])
      .withMessage('diet must be veg or nonveg'),
    body('filters.maxTime')
      .optional()
      .isFloat({ gt: 0 })
      .withMessage('maxTime must be greater than 0')
      .bail()
      .toFloat(),
    body('filters.cuisine')
      .optional()
      .isString()
      .withMessage('cuisine must be a string')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('cuisine cannot be empty'),
  ],
  validateMiddleware,
  suggest,
);

router.get('/', list);

router.post(
  '/',
  [
    body('title')
      .isString()
      .withMessage('Title is required')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('Title is required'),
    body('ingredients')
      .isArray({ min: 1 })
      .withMessage('At least one ingredient is required'),
    body('ingredients.*')
      .isString()
      .withMessage('Ingredients must be strings')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('Ingredients cannot be empty'),
    body('steps').isArray({ min: 1 }).withMessage('At least one step is required'),
    body('steps.*')
      .isString()
      .withMessage('Steps must be strings')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('Steps cannot be empty'),
    body('timeMinutes')
      .optional()
      .isFloat({ gt: 0 })
      .withMessage('timeMinutes must be greater than 0')
      .bail()
      .toFloat(),
    body('source').optional().isIn(sources).withMessage('source must be ai or manual'),
  ],
  validateMiddleware,
  create,
);

router.delete('/:id', remove);

module.exports = router;
