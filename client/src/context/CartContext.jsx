/* eslint-disable react-refresh/only-export-components */
// client/src/context/CartContext.jsx
import { createContext, useContext, useState } from 'react';
import { INITIAL_FRUITS } from '../data/mockData';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // Default pre-filled items matching your Screenshot 4 so you can test immediately
  const [cartItems, setCartItems] = useState([
    { fruit: INITIAL_FRUITS[0], weightKg: 2.0 }, // Sindhri Mangoes 2.0 kg
    { fruit: INITIAL_FRUITS[1], weightKg: 1.5 }, // Blood Red Oranges 1.5 kg
    { fruit: INITIAL_FRUITS[2], weightKg: 1.0 }, // Multan Farm Guavas 1.0 kg
  ]);

  const addToCart = (fruit, weightKg = 1.0) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.fruit.id === fruit.id);
      if (existing) {
        return prev.map((item) =>
          item.fruit.id === fruit.id
            ? { ...item, weightKg: Number((item.weightKg + weightKg).toFixed(1)) }
            : item
        );
      }
      return [...prev, { fruit, weightKg }];
    });
  };

  const updateWeight = (fruitId, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.fruit.id === fruitId
            ? { ...item, weightKg: Number((item.weightKg + delta).toFixed(1)) }
            : item
        )
        .filter((item) => item.weightKg > 0)
    );
  };

  const removeFromCart = (fruitId) => {
    setCartItems((prev) => prev.filter((item) => item.fruit.id !== fruitId));
  };

  const clearCart = () => setCartItems([]);

  // Replace entire basket (Used by AI Health Companion)
  const setCustomBasket = (itemsArray) => {
    setCartItems(itemsArray);
  };

  // Real-time AI Nutrition Basket Matrix Calculations (per 100g -> * 10 per kg)
  const matrix = cartItems.reduce(
    (acc, { fruit, weightKg }) => {
      const factor = weightKg * 10; // 1 kg = 1000g = 10 x 100g
      acc.totalPkr += Math.round(fruit.pricePerKg * weightKg);
      acc.totalKcal += Math.round(fruit.energyKcal * factor);
      acc.totalSugarsG += Number((fruit.naturalFructoseG * factor).toFixed(1));
      acc.vitCQuotaPercent += Math.round(fruit.vitaminCDvPercent * (weightKg * 0.8));
      acc.hydrationMl += Math.round((fruit.hydrationMlPerKg || 800) * weightKg * 0.18);
      return acc;
    },
    { totalPkr: 0, totalKcal: 0, totalSugarsG: 0, vitCQuotaPercent: 0, hydrationMl: 0 }
  );

  // Dynamic AI Health Score (out of 100)
  const liveScore =
    cartItems.length === 0
      ? 0
      : Math.min(99, Math.max(78, Math.round(90 + cartItems.length * 1.5)));

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateWeight,
        removeFromCart,
        clearCart,
        setCustomBasket,
        matrix: {
          ...matrix,
          totalSugarsG: Math.round(matrix.totalSugarsG),
          liveScore,
        },
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);