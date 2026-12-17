/* eslint-disable react-refresh/only-export-components */
// client/src/context/CartContext.jsx
import { createContext, useContext, useState } from 'react';
import { INITIAL_FRUITS } from '../data/mockData';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([
    { fruit: INITIAL_FRUITS[0], weightKg: 2.0 },
    { fruit: INITIAL_FRUITS[1], weightKg: 1.5 },
    { fruit: INITIAL_FRUITS[2], weightKg: 1.0 },
  ]);
  const [selectedVendors, setSelectedVendors] = useState([]);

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

  const setCustomBasket = (itemsArray) => {
    setCartItems(itemsArray);
  };

  const matrix = cartItems.reduce(
    (acc, { fruit, weightKg }) => {
      const factor = weightKg * 10;
      acc.totalPkr += Math.round(fruit.pricePerKg * weightKg);
      acc.totalKcal += Math.round(fruit.energyKcal * factor);
      acc.totalSugarsG += Number((fruit.naturalFructoseG * factor).toFixed(1));
      acc.vitCQuotaPercent += Math.round(fruit.vitaminCDvPercent * (weightKg * 0.8));
      acc.hydrationMl += Math.round((fruit.hydrationMlPerKg || 800) * weightKg * 0.18);
      return acc;
    },
    { totalPkr: 0, totalKcal: 0, totalSugarsG: 0, vitCQuotaPercent: 0, hydrationMl: 0 }
  );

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
        selectedVendors,
        setSelectedVendors,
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