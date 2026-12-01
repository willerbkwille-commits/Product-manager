const express = require('express');
const db = require('../db');

const router = express.Router();

function validate(body) {
  const { name, sku, price, description } = body ?? {};

  for (const [field, value] of Object.entries({ name, sku, description })) {
    if (typeof value !== 'string' || value.trim() === '') {
      return `${field} krävs`;
    }
  }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
  const p = Number(price);
  if (!Number.isFinite(p) || p <= 0) {
    return 'price måste vara ett positivt tal';
  }

  return null;
}

router.get('/', (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY id').all();
  res.json(products);
});

router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Produkten hittades inte' });
  res.json(product);
});

router.post('/', (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });

  const { name, sku, price, description } = req.body;
  try {
    const result = db
      .prepare('INSERT INTO products (name, sku, price, description) VALUES (?, ?, ?, ?)')
      .run(name.trim(), sku.trim(), Number(price), description.trim());

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'SKU används redan' });
    }
    console.error(err);
    res.status(500).json({ error: 'Serverfel' });
  }
});

router.put('/:id', (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });

  const { name, sku, price, description } = req.body;
  try {
    const result = db
      .prepare('UPDATE products SET name = ?, sku = ?, price = ?, description = ? WHERE id = ?')
      .run(name.trim(), sku.trim(), Number(price), description.trim(), req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Produkten hittades inte' });
    }
    res.json(db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id));
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'SKU används redan' });
    }
    console.error(err);
    res.status(500).json({ error: 'Serverfel' });
  }
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Produkten hittades inte' });
  }
  res.status(204).end();
});

module.exports = router;