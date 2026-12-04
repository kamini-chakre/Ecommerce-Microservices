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

const PORT = process.env.PORT || 4003;
const SERVICE_NAME = 'order-service';
const CART_SERVICE_URL = process.env.CART_SERVICE_URL || 'http://localhost:4002';
const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || 'http://localhost:4004';
const INVENTORY_SERVICE_URL = process.env.INVENTORY_SERVICE_URL || 'http://localhost:4005';

async function fetchOrderWithItems(orderId) {
  const [orders] = await pool.query('SELECT id, user_id AS userId, total, status, payment_method AS paymentMethod, payment_id AS paymentId, transaction_id AS transactionId, created_at AS createdAt FROM orders WHERE id = ?', [orderId]);
  if (!orders.length) return null;
  const order = orders[0];
  const [items] = await pool.query('SELECT product_id AS productId, name, qty, price FROM order_items WHERE order_id = ?', [orderId]);
  order.items = items;
  return order;
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: SERVICE_NAME, timestamp: new Date().toISOString() });
});

app.get('/orders', async (req, res) => {
  try {
    const { userId } = req.query;
    let sql = 'SELECT id, user_id AS userId, total, status, payment_method AS paymentMethod, payment_id AS paymentId, transaction_id AS transactionId, created_at AS createdAt FROM orders';
    const params = [];
    if (userId) { sql += ' WHERE user_id = ?'; params.push(userId); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    for (const o of rows) {
      const [items] = await pool.query('SELECT product_id AS productId, name, qty, price FROM order_items WHERE order_id = ?', [o.id]);
      o.items = items;
    }
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
  }
});

app.get('/orders/:id', async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order', details: err.message });
  }
});

app.post('/orders', async (req, res) => {
  const { userId, paymentMethod, cardNumber } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId required' });

  let cart;
  try {
    const { data } = await axios.get(`${CART_SERVICE_URL}/cart/${userId}`);
    cart = data;
  } catch (err) {
    return res.status(502).json({ error: 'Failed to fetch cart', details: err.message });
  }
  if (!cart.items || cart.items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const reserved = [];
  try {
    for (const item of cart.items) {
      await axios.post(`${INVENTORY_SERVICE_URL}/inventory/reserve`, { productId: item.productId, qty: item.qty });
      reserved.push(item);
    }
  } catch (err) {
    for (const item of reserved) {
      try { await axios.post(`${INVENTORY_SERVICE_URL}/inventory/release`, { productId: item.productId, qty: item.qty }); } catch (e) {}
    }
    const status = err.response ? err.response.status : 502;
    return res.status(status).json({ error: 'Inventory reservation failed', details: err.response ? err.response.data : err.message });
  }

  const orderId = uuidv4();
  const method = paymentMethod || 'card';
  try {
    await pool.query(
      'INSERT INTO orders (id, user_id, total, status, payment_method) VALUES (?,?,?,?,?)',
      [orderId, userId, cart.total, 'pending', method]
    );
    for (const item of cart.items) {
      await pool.query(
        'INSERT INTO order_items (id, order_id, product_id, name, qty, price) VALUES (?,?,?,?,?,?)',
        [uuidv4(), orderId, item.productId, item.name, item.qty, item.price]
      );
    }
  } catch (err) {
    for (const item of cart.items) {
      try { await axios.post(`${INVENTORY_SERVICE_URL}/inventory/release`, { productId: item.productId, qty: item.qty }); } catch (e) {}
    }
    return res.status(500).json({ error: 'Failed to create order', details: err.message });
  }

  let payment;
  try {
    const { data } = await axios.post(`${PAYMENT_SERVICE_URL}/payments`, {
      orderId,
      amount: cart.total,
      method,
      cardNumber,
    });
    payment = data;
  } catch (err) {
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', ['payment_error', orderId]);
    for (const item of cart.items) {
      try { await axios.post(`${INVENTORY_SERVICE_URL}/inventory/release`, { productId: item.productId, qty: item.qty }); } catch (e) {}
    }
    const status = err.response ? err.response.status : 502;
    const order = await fetchOrderWithItems(orderId);
    return res.status(status).json({ error: 'Payment processing failed', order, details: err.response ? err.response.data : err.message });
  }

  if (payment.status === 'success') {
    await pool.query('UPDATE orders SET status = ?, payment_id = ?, transaction_id = ? WHERE id = ?', ['paid', payment.id, payment.transactionId, orderId]);
    for (const item of cart.items) {
      try { await axios.post(`${INVENTORY_SERVICE_URL}/inventory/commit`, { productId: item.productId, qty: item.qty }); } catch (e) {}
    }
    try { await axios.delete(`${CART_SERVICE_URL}/cart/${userId}`); } catch (e) {}
  } else {
    await pool.query('UPDATE orders SET status = ?, payment_id = ? WHERE id = ?', ['payment_failed', payment.id, orderId]);
    for (const item of cart.items) {
      try { await axios.post(`${INVENTORY_SERVICE_URL}/inventory/release`, { productId: item.productId, qty: item.qty }); } catch (e) {}
    }
  }

  const order = await fetchOrderWithItems(orderId);
  res.status(payment.status === 'success' ? 201 : 402).json(order);
});

app.put('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'status required' });
  try {
    const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Order not found' });
    const order = await fetchOrderWithItems(req.params.id);
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`${SERVICE_NAME} listening on port ${PORT}`);
});

module.exports = app;
