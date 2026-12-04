require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const PORT = process.env.PORT || 4005;
const SERVICE_NAME = 'inventory-service';

function available(qty, reserved) { return qty - reserved; }

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: SERVICE_NAME, timestamp: new Date().toISOString() });
});

app.get('/inventory', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT product_id AS productId, quantity, reserved FROM inventory');
    res.json(rows.map((r) => ({ ...r, available: available(r.quantity, r.reserved) })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch inventory', details: err.message });
  }
});

app.get('/inventory/:productId', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT product_id AS productId, quantity, reserved FROM inventory WHERE product_id = ?', [req.params.productId]);
    if (!rows.length) return res.status(404).json({ error: 'Product not found in inventory' });
    const r = rows[0];
    res.json({ ...r, available: available(r.quantity, r.reserved) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch inventory', details: err.message });
  }
});

app.post('/inventory', async (req, res) => {
  const { productId, quantity } = req.body;
  if (!productId || quantity == null) return res.status(400).json({ error: 'productId and quantity required' });
  try {
    await pool.query(
      'INSERT INTO inventory (product_id, quantity, reserved) VALUES (?,?,0) ON DUPLICATE KEY UPDATE quantity = ?',
      [productId, quantity, quantity]
    );
    const [rows] = await pool.query('SELECT product_id AS productId, quantity, reserved FROM inventory WHERE product_id = ?', [productId]);
    const r = rows[0];
    res.json({ ...r, available: available(r.quantity, r.reserved) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to upsert inventory', details: err.message });
  }
});

app.post('/inventory/reserve', async (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty || qty <= 0) return res.status(400).json({ error: 'productId and positive qty required' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT quantity, reserved FROM inventory WHERE product_id = ? FOR UPDATE', [productId]);
    if (!rows.length) { await conn.rollback(); return res.status(404).json({ error: 'Product not found in inventory' }); }
    const { quantity, reserved } = rows[0];
    if (quantity - reserved < qty) { await conn.rollback(); return res.status(409).json({ error: 'Insufficient stock', available: quantity - reserved }); }
    await conn.query('UPDATE inventory SET reserved = reserved + ? WHERE product_id = ?', [qty, productId]);
    await conn.commit();
    const [updated] = await pool.query('SELECT quantity, reserved FROM inventory WHERE product_id = ?', [productId]);
    const u = updated[0];
    res.json({ success: true, productId, reserved: u.reserved, available: available(u.quantity, u.reserved) });
  } catch (err) {
    try { await conn.rollback(); } catch (e) {}
    res.status(500).json({ error: 'Reserve failed', details: err.message });
  } finally {
    conn.release();
  }
});

app.post('/inventory/release', async (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty || qty <= 0) return res.status(400).json({ error: 'productId and positive qty required' });
  try {
    await pool.query('UPDATE inventory SET reserved = GREATEST(0, reserved - ?) WHERE product_id = ?', [qty, productId]);
    const [rows] = await pool.query('SELECT quantity, reserved FROM inventory WHERE product_id = ?', [productId]);
    if (!rows.length) return res.status(404).json({ error: 'Product not found in inventory' });
    const r = rows[0];
    res.json({ success: true, productId, reserved: r.reserved, available: available(r.quantity, r.reserved) });
  } catch (err) {
    res.status(500).json({ error: 'Release failed', details: err.message });
  }
});

app.post('/inventory/commit', async (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty || qty <= 0) return res.status(400).json({ error: 'productId and positive qty required' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT quantity, reserved FROM inventory WHERE product_id = ? FOR UPDATE', [productId]);
    if (!rows.length) { await conn.rollback(); return res.status(404).json({ error: 'Product not found in inventory' }); }
    const { quantity, reserved } = rows[0];
    if (reserved < qty) { await conn.rollback(); return res.status(409).json({ error: 'No matching reservation' }); }
    await conn.query(
      'UPDATE inventory SET quantity = GREATEST(0, quantity - ?), reserved = reserved - ? WHERE product_id = ?',
      [qty, qty, productId]
    );
    await conn.commit();
    const [updated] = await pool.query('SELECT quantity, reserved FROM inventory WHERE product_id = ?', [productId]);
    const u = updated[0];
    res.json({ success: true, productId, reserved: u.reserved, available: available(u.quantity, u.reserved) });
  } catch (err) {
    try { await conn.rollback(); } catch (e) {}
    res.status(500).json({ error: 'Commit failed', details: err.message });
  } finally {
    conn.release();
  }
});

app.listen(PORT, () => {
  console.log(`${SERVICE_NAME} listening on port ${PORT}`);
});

module.exports = app;
