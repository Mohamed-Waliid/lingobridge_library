import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user }     = useAuth();
  const [cart, setCart]           = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) { setCart([]); setCartCount(0); return; }
    try {
      setCartLoading(true);
      const { data } = await api.get('/cart');
      setCart(data);
      setCartCount(data.reduce((s, i) => s + i.quantity, 0));
    } catch { setCart([]); setCartCount(0); }
    finally { setCartLoading(false); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (bookId, quantity = 1) => {
    await api.post('/cart', { bookId, quantity });
    await fetchCart();
  };

  const removeFromCart = async (bookId) => {
    await api.delete(`/cart/${bookId}`);
    await fetchCart();
  };

  const updateQuantity = async (bookId, quantity) => {
    await api.put(`/cart/${bookId}`, { quantity });
    await fetchCart();
  };

  const clearCart = async () => {
    await api.delete('/cart');
    await fetchCart();
  };

  const total = cart.reduce((s, i) => s + i.book.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart, cartCount, total, cartLoading,
      addToCart, removeFromCart, updateQuantity, clearCart, fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
