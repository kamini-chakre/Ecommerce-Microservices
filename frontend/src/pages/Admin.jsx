import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { config } from '../config.js';

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', image: '', quantity: 0 });
  const [tab, setTab] = useState('products');
  const [message, setMessage] = useState('');

  const loadProducts = async () => {
    const r = await axios.get(`${config.product}/products`);
    setProducts(r.data);
  };
  const loadOrders = async () => {
    const r = await axios.get(`${config.order}/orders`);
    setOrders(r.data);
  };
  const loadInventory = async () => {
    const r = await axios.get(`${config.inventory}/inventory`);
    setInventory(r.data);
  };

  useEffect(() => { loadProducts(); loadOrders(); loadInventory(); }, []);

  const createProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${config.product}/products`, { ...form, price: Number(form.price), quantity: Number(form.quantity) });
      setForm({ name: '', description: '', price: '', category: '', image: '', quantity: 0 });
      setMessage('Product created');
      await Promise.all([loadProducts(), loadInventory()]);
    } catch (e) {
      setMessage(e.response?.data?.error || 'Could not create product');
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete product?')) return;
    await axios.delete(`${config.product}/products/${id}`);
    loadProducts();
  };

  const updateOrderStatus = async (id, status) => {
    await axios.put(`${config.order}/orders/${id}/status`, { status });
    loadOrders();
  };

  return (
    <div className="admin">
      <h1>Admin Dashboard</h1>
      <div className="tabs">
        <button onClick={() => setTab('products')}>Products</button>
        <button onClick={() => setTab('orders')}>Orders</button>
        <button onClick={() => setTab('inventory')}>Inventory</button>
      </div>
      {message && <p className={message.includes('created') ? 'success' : 'error'}>{message}</p>}

      {tab === 'products' && (
        <div>
          <h2>Add Product</h2>
          <form onSubmit={createProduct} className="admin-form">
            <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input placeholder="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            <input placeholder="Initial stock" type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <button type="submit">Create</button>
          </form>
          <h2>Products</h2>
          <table>
            <thead><tr><th>Name</th><th>Price</th><th>Category</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>${p.price}</td>
                  <td>{p.category}</td>
                  <td><button onClick={() => deleteProduct(p.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div>
          <h2>Orders</h2>
          <table>
            <thead><tr><th>ID</th><th>User</th><th>Total</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id.slice(0, 8)}</td>
                  <td>{o.userId}</td>
                  <td>${Number(o.total).toFixed(2)}</td>
                  <td>{o.status}</td>
                  <td>
                    <select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)}>
                      <option value="pending">pending</option>
                      <option value="paid">paid</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'inventory' && (
        <div>
          <h2>Inventory</h2>
          <table>
            <thead><tr><th>Product ID</th><th>Total</th><th>Reserved</th><th>Available</th></tr></thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item.productId}>
                  <td>{item.productId}</td>
                  <td>{item.quantity}</td>
                  <td>{item.reserved}</td>
                  <td>{item.available}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
