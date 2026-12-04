import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { config, getUserId } from '../config.js';

export default function Cart() {
  const userId = getUserId();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await axios.get(`${config.cart}/cart/${userId}`);
      setCart(r.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Could not load your cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateQty = async (productId, qty) => {
    if (!Number.isInteger(qty) || qty < 1) return;
    try {
      await axios.put(`${config.cart}/cart/${userId}/items/${productId}`, { qty });
      await load();
    } catch (e) {
      setError(e.response?.data?.error || 'Could not update quantity');
    }
  };

  const remove = async (productId) => {
    await axios.delete(`${config.cart}/cart/${userId}/items/${productId}`);
    load();
  };

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!cart || cart.items.length === 0) return (
    <div><h1>Cart</h1><p>Your cart is empty.</p><Link to="/">Continue shopping</Link></div>
  );

  return (
    <div className="cart">
      <h1>Cart</h1>
      <table>
        <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead>
        <tbody>
          {cart.items.map((i) => (
            <tr key={i.productId}>
              <td>{i.name}</td>
              <td>${i.price}</td>
              <td>
                <input type="number" min="1" value={i.qty}
                  onChange={(e) => updateQty(i.productId, Number(e.target.value))} />
              </td>
              <td>${(i.price * i.qty).toFixed(2)}</td>
              <td><button onClick={() => remove(i.productId)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Total: ${cart.total.toFixed(2)}</h2>
      <Link to="/checkout"><button>Checkout</button></Link>
    </div>
  );
}
