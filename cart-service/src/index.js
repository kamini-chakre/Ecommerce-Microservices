require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const PORT = process.env.PORT || 4002;
const SERVICE_NAME = 'cart-service';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:4001';
const INVENTORY_SERVICE_URL = process.env.INVENTORY_SERVICE_URL || 'http://localhost:4005';

async function getOrCreateCart(userId) {
  const [rows] = await pool.query('SELECT id FROM carts WHERE user_id = ?', [userId]);
  if (rows.length) return rows[0].id;
  const id = uuidv4();
  await pool.query('INSERT INTO carts (id, user_id) VALUES (?,?)', [id, userId]);
  return id;
}

async function fetchCart(userId) {
  const cartId = await getOrCreateCart(userId);
  const [items] = await pool.query(
    'SELECT ci.product_id AS productId, ci.qty, ci.price, p.name, p.image FROM cart_items ci LEFT JOIN products p ON p.id = ci.product_id WHERE ci.cart_id = ?',
    [cartId]
  );
  const total = items.reduce((s, i) => s + Number(i.price) * i.qty, 0);
  return { userId, cartId, items, total };
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: SERVICE_NAME, timestamp: new Date().toISOString() });
});

app.get('/cart/:userId', async (req, res) => {
  try {
    const cart = await fetchCart(req.params.userId);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cart', details: err.message });
  }
});

app.post('/cart/:userId/items', async (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty || qty <= 0) return res.status(400).json({ error: 'productId and positive qty required' });
  try {
    const { data: product } = await axios.get(`${PRODUCT_SERVICE_URL}/products/${productId}`);
    const cartId = await getOrCreateCart(req.params.userId);
    const [existing] = await pool.query('SELECT id, qty FROM cart_items WHERE cart_id = ? AND product_id = ?', [cartId, productId]);
    const requestedQty = (existing.length ? existing[0].qty : 0) + qty;
    const { data: inventory } = await axios.get(`${INVENTORY_SERVICE_URL}/inventory/${productId}`);
    if (requestedQty > inventory.available) {
      return res.status(409).json({ error: `Only ${inventory.available} items available` });
    }
    if (existing.length) {
      await pool.query('UPDATE cart_items SET qty = qty + ? WHERE id = ?', [qty, existing[0].id]);
    } else {
      await pool.query(
        'INSERT INTO cart_items (id, cart_id, product_id, qty, price) VALUES (?,?,?,?,?)',
        [uuidv4(), cartId, productId, qty, product.price]
      );
    }
    const cart = await fetchCart(req.params.userId);
    res.json(cart);
  } catch (err) {
    const status = err.response ? err.response.status : 502;
    res.status(status).json({ error: 'Failed to add to cart', details: err.response ? err.response.data : err.message });
  }
});

app.put('/cart/:userId/items/:productId', async (req, res) => {
  const { qty } = req.body;
  if (qty == null || qty < 0) return res.status(400).json({ error: 'qty >= 0 required' });
  try {
    const cartId = await getOrCreateCart(req.params.userId);
    if (qty === 0) {
      await pool.query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [cartId, req.params.productId]);
    } else {
      const { data: inventory } = await axios.get(`${INVENTORY_SERVICE_URL}/inventory/${req.params.productId}`);
      if (qty > inventory.available) {
        return res.status(409).json({ error: `Only ${inventory.available} items available` });
      }
      const [result] = await pool.query('UPDATE cart_items SET qty = ? WHERE cart_id = ? AND product_id = ?', [qty, cartId, req.params.productId]);
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Item not in cart' });
    }
    const cart = await fetchCart(req.params.userId);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart', details: err.message });
  }
});

app.delete('/cart/:userId/items/:productId', async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.params.userId);
    await pool.query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [cartId, req.params.productId]);
    const cart = await fetchCart(req.params.userId);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove item', details: err.message });
  }
});

app.delete('/cart/:userId', async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.params.userId);
    await pool.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
    const cart = await fetchCart(req.params.userId);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear cart', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`${SERVICE_NAME} listening on port ${PORT}`);
});

module.exports = app;
