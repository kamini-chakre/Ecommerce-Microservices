import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { config, getUser, getUserId } from '../config.js';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await axios.get(`${config.product}/products/${id}`);
        setProduct(p.data);
        try {
          const inv = await axios.get(`${config.inventory}/inventory/${id}`);
          setInventory(inv.data);
        } catch (e) {}
      } catch (e) {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const addToCart = async () => {
    const user = getUser();
    if (!user) { navigate('/login'); return; }
    if (!Number.isInteger(qty) || qty < 1) {
      alert('Please enter a valid quantity');
      return;
    }
    if (inventory && qty > inventory.available) {
      alert(`Only ${inventory.available} items available`);
      return;
    }
    setAdding(true);
    try {
      await axios.post(`${config.cart}/cart/${getUserId()}/items`, { productId: id, qty });
      alert('Added to cart');
    } catch (e) {
      alert('Failed: ' + (e.response?.data?.error || e.message));
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!product) return <p>Product not found.</p>;

  return (
    <div className="product-detail">
      <img src={product.image} alt={product.name} />
      <div>
        <h1>{product.name}</h1>
        <p className="price">${product.price}</p>
        <p>{product.description}</p>
        <p>Category: {product.category}</p>
        {inventory && <p>Stock available: {inventory.available}</p>}
        <input type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
        <button onClick={addToCart} disabled={adding}>{adding ? 'Adding...' : 'Add to Cart'}</button>
      </div>
    </div>
  );
}
