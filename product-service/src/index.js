require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { v4: uuidv4 } = require('uuid');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const PORT = process.env.PORT || 4001;
const SERVICE_NAME = 'product-service';

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: SERVICE_NAME, timestamp: new Date().toISOString() });
});

app.get('/products', async (req, res) => {
  try {
    const { category, search } = req.query;
    let sql = 'SELECT * FROM products';
    const params = [];
    const conditions = [];
    if (category) { conditions.push('category = ?'); params.push(category); }
    if (search) { conditions.push('name LIKE ?'); params.push(`%${search}%`); }
    if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ');
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products', details: err.message });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product', details: err.message });
  }
});

app.post('/products', async (req, res) => {
  const { name, description, price, category, image, quantity } = req.body;
  if (!name || price == null) return res.status(400).json({ error: 'name and price required' });
  try {
    const id = uuidv4();
    await pool.query(
      'INSERT INTO products (id,name,description,price,category,image) VALUES (?,?,?,?,?,?)',
      [id, name, description || '', price, category || 'General', image || '']
    );
    if (quantity != null) {
      await pool.query(
        'INSERT INTO inventory (product_id, quantity, reserved) VALUES (?,?,0) ON DUPLICATE KEY UPDATE quantity=?',
        [id, Math.max(0, Number(quantity) || 0), Math.max(0, Number(quantity) || 0)]
      );
    }
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product', details: err.message });
  }
});

app.put('/products/:id', async (req, res) => {
  const { name, description, price, category, image } = req.body;
  try {
    const [existing] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ error: 'Product not found' });
    const p = existing[0];
    await pool.query(
      'UPDATE products SET name=?,description=?,price=?,category=?,image=? WHERE id=?',
      [name ?? p.name, description ?? p.description, price ?? p.price, category ?? p.category, image ?? p.image, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product', details: err.message });
  }
});

app.delete('/products/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Product not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`${SERVICE_NAME} listening on port ${PORT}`);
});

module.exports = app;
