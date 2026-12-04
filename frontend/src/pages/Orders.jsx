import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { config, getUserId } from '../config.js';

export default function Orders() {
  const userId = getUserId();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`${config.order}/orders?userId=${userId}`)
      .then((r) => setOrders(r.data))
      .catch((e) => setError(e.response?.data?.error || 'Could not load orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading orders...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="orders">
      <h1>My Orders</h1>
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map((o) => (
        <div className="order-card" key={o.id}>
          <h3>Order {o.id.slice(0, 8)}</h3>
          <p>Status: <strong>{o.status}</strong></p>
          <p>Total: ${Number(o.total).toFixed(2)}</p>
          <ul>
            {o.items.map((i, idx) => (
              <li key={idx}>{i.name} x {i.qty} - ${i.price}</li>
            ))}
          </ul>
          <small>{new Date(o.createdAt).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
}
