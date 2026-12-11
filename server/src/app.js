const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const errorMiddleware = require('./middleware/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const pantryRoutes = require('./routes/pantryRoutes');
const recipeRoutes = require('./routes/recipeRoutes');

const app = express();

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || origin === process.env.CLIENT_ORIGIN);
  },
}));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/pantry', pantryRoutes);
app.use('/api/recipes', recipeRoutes);

app.use(errorMiddleware);

module.exports = app;
