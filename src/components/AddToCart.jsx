"use client";

import { useContext, useState, useEffect } from "react";
import { CartContext } from "./CartContext";

export default function AddToCart({ product, children }) {
  const { cart, setCart } = useContext(CartContext);
  const [quantity, setQuantity] = useState(0);

  // Đồng bộ quantity với cart trong context
  useEffect(() => {
    const productInCart = cart.find((p) => p._id === product._id);
    setQuantity(productInCart ? productInCart.quantity : 0);
  }, [cart, product._id]);

  // Cập nhật cart khi quantity thay đổi
  useEffect(() => {
    let newCart = [...cart];
    const index = newCart.findIndex((p) => p._id === product._id);

    if (quantity > 0) {
      if (index >= 0) {
        newCart[index].quantity = quantity;
      } else {
        newCart.push({ ...product, quantity });
      }
    } else {
      if (index >= 0) {
        newCart.splice(index, 1);
      }
    }

    setCart(newCart);
    // KHÔNG cần gọi localStorage ở đây nữa,
    // CartProvider sẽ tự động đồng bộ cart -> localStorage
  }, [quantity]);

  if (quantity === 0) {
    return (
      <button className="btn btn-dark" onClick={() => setQuantity(1)}>
        {children}
      </button>
    );
  } else {
    return (
      <div className="input-group">
        <div className="btn btn-dark" onClick={() => setQuantity(quantity - 1)}>
          -
        </div>
        <input
          type="number"
          value={quantity}
          min="0"
          className="text-center"
          style={{ width: "60px" }}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
        />
        <div className="btn btn-dark" onClick={() => setQuantity(quantity + 1)}>
          +
        </div>
      </div>
    );
  }
}
