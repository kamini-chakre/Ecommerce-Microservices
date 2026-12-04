import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { config, getUser, getUserId } from '../config.js';

export default function Products() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [adding, setAdding] = useState(null);

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category) params.category = category;
      if (search) params.search = search;
      const r = await axios.get(`${config.product}/products`, { params });
      setProducts(r.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [category]);

  const submitSearch = (e) => { e.preventDefault(); load(); };

  const addToCart = async (productId) => {
    const user = getUser();
    if (!user) { navigate('/login'); return; }
    setAdding(productId);
    try {
      await axios.post(`${config.cart}/cart/${getUserId()}/items`, { productId, qty: 1 });
      alert('Added to cart');
    } catch (e) {
      alert('Failed to add to cart: ' + (e.response?.data?.error || e.message));
    } finally {
      setAdding(null);
    }
  };

  if (loading) return <p>Loading products...</p>;
  if (error) return <p className="error">Error: {error}</p>;

  return (
    <div className="products">
      <h1>Products</h1>
      <form onSubmit={submitSearch} className="filters">
        <input placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit">Search</button>
      </form>
      <div className="grid">
        {products.length === 0 && <p>No products match your search.</p>}
        {products.map((p) => (
          <div className="card" key={p.id}>
            <Link to={`/product/${p.id}`}><img src={p.image} alt={p.name} /></Link>
            <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
            <p className="desc">{p.description}</p>
            <p className="price">${p.price}</p>
            <p className="cat">{p.category}</p>
            <button onClick={() => addToCart(p.id)} disabled={adding === p.id}>
              {adding === p.id ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
