const express = require('express');
const path = require('path');
const db = require('./db');
const productRoutes = require('./routes/products');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/categories', (req, res) => {
  res.json(db.prepare('SELECT id, name FROM categories ORDER BY name').all());
});
app.use('/api/products', productRoutes);

app.listen(3000, () => console.log('Server på http://localhost:3000'));