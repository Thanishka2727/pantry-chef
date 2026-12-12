const PantryItem = require('../models/PantryItem');

const itemFields = ['name', 'quantity', 'unit', 'category', 'expiryDate'];

function isValidItemId(id) {
  return /^[a-f\d]{24}$/i.test(id);
}

function pickItemFields(body = {}) {
  return itemFields.reduce((fields, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      fields[field] = body[field];
    }

    return fields;
  }, {});
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function list(req, res, next) {
  try {
    const filter = { user: req.user.id };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.search) {
      filter.name = { $regex: escapeRegex(req.query.search), $options: 'i' };
    }

    const items = await PantryItem.find(filter).sort({ createdAt: -1 });
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

async function expiring(req, res, next) {
  try {
    const end = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const items = await PantryItem.find({
      user: req.user.id,
      expiryDate: { $lte: end },
    }).sort({ expiryDate: 1 });

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const item = await PantryItem.create({
      ...pickItemFields(req.body),
      user: req.user.id,
    });

    return res.status(201).json({ item });
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  if (!isValidItemId(req.params.id)) {
    return res.status(404).json({ message: 'Pantry item not found' });
  }

  try {
    const item = await PantryItem.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!item) {
      return res.status(404).json({ message: 'Pantry item not found' });
    }

    return res.json({ item });
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  if (!isValidItemId(req.params.id)) {
    return res.status(404).json({ message: 'Pantry item not found' });
  }

  try {
    const item = await PantryItem.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: pickItemFields(req.body) },
      { new: true, runValidators: true },
    );

    if (!item) {
      return res.status(404).json({ message: 'Pantry item not found' });
    }

    return res.json({ item });
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  if (!isValidItemId(req.params.id)) {
    return res.status(404).json({ message: 'Pantry item not found' });
  }

  try {
    const item = await PantryItem.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!item) {
      return res.status(404).json({ message: 'Pantry item not found' });
    }

    return res.json({ message: 'Pantry item deleted' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, expiring, getById, list, remove, update };
