import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import Products from './pages/Products.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Orders from './pages/Orders.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Admin from './pages/Admin.jsx';
import { getUser, clearToken, clearUser } from './config.js';

function RequireAuth({ children }) {
  return getUser() ? children : <Navigate to="/login" replace />;
}
function RequireAdmin({ children }) {
  const u = getUser();
  return u && u.role === 'admin' ? children : <Navigate to="/" replace />;
}

export default function App() {
  const user = getUser();
  const logout = () => { clearToken(); clearUser(); window.location.href = '/'; };
  return (
    <div className="app">
      <nav className="navbar">
        <Link to="/" className="brand">ShopMicro</Link>
        <div className="nav-links">
          <Link to="/">Products</Link>
          {user && <Link to="/cart">Cart</Link>}
          {user && <Link to="/orders">Orders</Link>}
          {user && user.role === 'admin' && <Link to="/admin">Admin</Link>}
        </div>
        <div className="auth-links">
          {user ? (
            <>
              <span className="user">{user.name}</span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Products />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<RequireAuth><Cart /></RequireAuth>} />
          <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
        </Routes>
      </main>
    </div>
  );
}
