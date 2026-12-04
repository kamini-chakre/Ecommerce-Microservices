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

const PORT = process.env.PORT || 4004;
const SERVICE_NAME = 'payment-service';

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: SERVICE_NAME, timestamp: new Date().toISOString() });
});

app.get('/payments', async (req, res) => {
  try {
    const { orderId } = req.query;
    let sql = 'SELECT id, order_id AS orderId, amount, method, status, reason, transaction_id AS transactionId, created_at AS createdAt FROM payments';
    const params = [];
    if (orderId) { sql += ' WHERE order_id = ?'; params.push(orderId); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch payments', details: err.message });
  }
});

app.get('/payments/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, order_id AS orderId, amount, method, status, reason, transaction_id AS transactionId, created_at AS createdAt FROM payments WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Payment not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch payment', details: err.message });
  }
});

app.post('/payments', async (req, res) => {
  const { orderId, amount, method, cardNumber } = req.body;
  if (!orderId || amount == null) return res.status(400).json({ error: 'orderId and amount required' });

  const card = cardNumber || '';
  let status = 'success';
  let reason = null;
  if (amount <= 0) { status = 'failed'; reason = 'Invalid amount'; }
  else if (card.endsWith('0000')) { status = 'failed'; reason = 'Card declined'; }
  else if (method && !['card', 'upi', 'netbanking', 'cod'].includes(method)) { status = 'failed'; reason = 'Unsupported payment method'; }

  const id = uuidv4();
  const transactionId = status === 'success' ? `TXN-${Date.now()}` : null;
  try {
    await pool.query(
      'INSERT INTO payments (id, order_id, amount, method, status, reason, transaction_id) VALUES (?,?,?,?,?,?,?)',
      [id, orderId, amount, method || 'card', status, reason, transactionId]
    );
    const [rows] = await pool.query('SELECT id, order_id AS orderId, amount, method, status, reason, transaction_id AS transactionId, created_at AS createdAt FROM payments WHERE id = ?', [id]);
    const httpStatus = status === 'success' ? 201 : 402;
    res.status(httpStatus).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Payment processing failed', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`${SERVICE_NAME} listening on port ${PORT}`);
});

module.exports = app;
