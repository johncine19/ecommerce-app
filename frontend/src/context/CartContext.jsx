import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = import.meta.env.VITE_API_URL;
const CartContext = createContext(null);

/** Parse localStorage cart or return empty array */
function loadLocalCart() {
  try { return JSON.parse(localStorage.getItem('cart') || '[]'); }
  catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems]   = useState(loadLocalCart);
  const [synced, setSynced] = useState(false);

  // Persist to localStorage on every change
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  /** Fetch server cart and merge with local guest cart */
  const syncWithServer = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await axios.get(`${API}/api/cart`);
      const serverItems = res.data.data || [];
      setItems(serverItems.map(i => ({
        id:             i.id,
        product_id:     i.product_id,
        name:           i.name,
        price:          parseFloat(i.price),
        image_url:      i.image_url,
        stock_quantity: i.stock_quantity,
        quantity:       i.quantity,
      })));
      setSynced(true);
    } catch {
      // silently fail; use local cart
    }
  }, []);

  /** Add item — uses server if logged in, localStorage otherwise */
  const addItem = useCallback(async (product, qty = 1) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await axios.post(`${API}/api/cart`, { product_id: product.id, quantity: qty });
        await syncWithServer();
        toast.success(`${product.name} added to cart!`);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not add item.');
      }
    } else {
      setItems(prev => {
        const existing = prev.find(i => i.product_id === product.id);
        if (existing) {
          return prev.map(i =>
            i.product_id === product.id
              ? { ...i, quantity: Math.min(i.quantity + qty, product.stock_quantity) }
              : i
          );
        }
        return [...prev, {
          id: Date.now(),
          product_id:     product.id,
          name:           product.name,
          price:          parseFloat(product.price),
          image_url:      product.image_url,
          stock_quantity: product.stock_quantity,
          quantity:       qty,
        }];
      });
      toast.success(`${product.name} added to cart!`);
    }
  }, [syncWithServer]);

  /** Update quantity */
  const updateQty = useCallback(async (cartItemId, quantity) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await axios.put(`${API}/api/cart/${cartItemId}`, { quantity });
        setItems(prev => prev.map(i => i.id === cartItemId ? { ...i, quantity } : i));
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not update quantity.');
      }
    } else {
      setItems(prev => prev.map(i => i.id === cartItemId ? { ...i, quantity } : i));
    }
  }, []);

  /** Remove item */
  const removeItem = useCallback(async (cartItemId) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await axios.delete(`${API}/api/cart/${cartItemId}`);
      } catch { /* ignore */ }
    }
    setItems(prev => prev.filter(i => i.id !== cartItemId));
  }, []);

  /** Clear cart locally */
  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems  = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice  = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, totalItems, totalPrice,
      addItem, updateQty, removeItem, clearCart, syncWithServer, synced,
    }}>
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}
