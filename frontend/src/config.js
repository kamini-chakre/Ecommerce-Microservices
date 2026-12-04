export const config = {
  user: '/user',
  product: '/product',
  cart: '/cart',
  order: '/order',
  payment: '/payment',
  inventory: '/inventory',
};
export const getToken = () => localStorage.getItem('token');
export const setToken = (t) => localStorage.setItem('token', t);
export const clearToken = () => localStorage.removeItem('token');

export const getUser = () => {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    clearUser();
    clearToken();
    return null;
  }
};
export const setUser = (u) => localStorage.setItem('user', JSON.stringify(u));
export const clearUser = () => localStorage.removeItem('user');

export const getUserId = () => {
  const u = getUser();
  return u ? u.id : null;
};
