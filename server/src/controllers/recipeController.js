const mongoose = require('mongoose');
const PantryItem = require('../models/PantryItem');
const SavedRecipe = require('../models/SavedRecipe');
const { suggestRecipes } = require('../services/aiService');

const recipeFields = ['title', 'ingredients', 'steps', 'timeMinutes', 'source'];

function isValidRecipeId(id) {
  return mongoose.isValidObjectId(id) && /^[a-f\d]{24}$/i.test(id);
}

function pickRecipeFields(body = {}) {
  return recipeFields.reduce((fields, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      fields[field] = body[field];
    }

    return fields;
  }, {});
}

function getFilters(filters = {}) {
  const result = {};
  for (const field of ['diet', 'maxTime', 'cuisine']) {
    if (Object.prototype.hasOwnProperty.call(filters, field)) {
      result[field] = filters[field];
    }
  }
  return result;
}

async function suggest(req, res, next) {
  try {
    const filter = { user: req.user.id };
    if (req.body.useAll !== true) {
      filter._id = { $in: req.body.itemIds };
    }

    const pantryItems = await PantryItem.find(filter).select('name expiryDate');
    const expiryThreshold = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const ingredients = pantryItems.map((item) => item.name);

    if (ingredients.length === 0) {
      return res.status(400).json({ message: 'No pantry ingredients available' });
    }

    const expiringIngredients = pantryItems
      .filter((item) => item.expiryDate && item.expiryDate <= expiryThreshold)
      .map((item) => item.name);

    let recipes;
    try {
      recipes = await suggestRecipes({
        ingredients,
        expiringIngredients,
        filters: getFilters(req.body.filters),
      });
    } catch {
      return res.status(502).json({
        message: 'Recipe suggestions are unavailable right now',
      });
    }

    return res.json({ recipes });
  } catch (err) {
    return next(err);
  }
}

async function list(req, res, next) {
  try {
    const recipes = await SavedRecipe.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    return res.json({ recipes });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const recipe = await SavedRecipe.create({
      ...pickRecipeFields(req.body),
      userId: req.user.id,
    });
    return res.status(201).json({ recipe });
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  if (!isValidRecipeId(req.params.id)) {
    return res.status(404).json({ message: 'Recipe not found' });
  }

  try {
    const recipe = await SavedRecipe.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    return res.json({ message: 'Recipe deleted' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, list, remove, suggest };
