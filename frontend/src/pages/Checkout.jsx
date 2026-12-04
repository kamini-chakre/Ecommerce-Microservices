import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { config, getUserId } from '../config.js';

export default function Checkout() {
  const userId = getUserId();
  const navigate = useNavigate();
  const [method, setMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState(null);
  const [cartLoading, setCartLoading] = useState(true);

  React.useEffect(() => {
    axios.get(`${config.cart}/cart/${userId}`)
      .then((r) => setCart(r.data))
      .catch(() => setStatus({ ok: false, message: 'Could not load cart' }))
      .finally(() => setCartLoading(false));
  }, [userId]);

  const placeOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const r = await axios.post(`${config.order}/orders`, { userId, paymentMethod: method, cardNumber });
      setStatus({ ok: true, order: r.data });
      setTimeout(() => navigate('/orders'), 1500);
    } catch (e) {
      setStatus({ ok: false, message: e.response?.data?.error || e.message, order: e.response?.data?.order });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout">
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <form onSubmit={placeOrder}>
          <label>Payment Method</label>
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
            <option value="netbanking">Net Banking</option>
            <option value="cod">Cash on Delivery</option>
          </select>
          {method === 'card' && (
            <>
              <label>Card Number</label>
              <input value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} placeholder="4111111111111111" />
              <small>Use a card ending in 0000 to simulate failure.</small>
            </>
          )}
          <button type="submit" disabled={loading || cartLoading || !cart?.items?.length}>
            {loading ? 'Processing...' : 'Place Order'}
          </button>
        </form>
        <aside className="checkout-summary">
          <h2>Order Summary</h2>
          {cartLoading ? <p>Loading...</p> : cart?.items?.map((item) => (
            <div key={item.productId}>
              <span>{item.name} x {item.qty}</span>
              <strong>${(Number(item.price) * item.qty).toFixed(2)}</strong>
            </div>
          ))}
          <div><strong>Total</strong><strong>${cart ? Number(cart.total).toFixed(2) : '0.00'}</strong></div>
        </aside>
      </div>
      {status && (
        <div className={status.ok ? 'success' : 'error'}>
          {status.ok ? `Order placed! Status: ${status.order.status}` : `Failed: ${status.message}`}
        </div>
      )}
    </div>
  );
}
