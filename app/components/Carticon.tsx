'use client';
import Link from 'next/link';
import { useCart } from './CartContext';

/**
 * CartIcon – dùng trong navbar thay thế <Link href="/cart">
 * Click icon mở CartDrawer. Badge hiện số lượng sản phẩm.
 */
export default function CartIcon() {
  const { totalItems, openCart } = useCart();

  return (
    <>
      <button className="cart-icon-btn" onClick={openCart} aria-label="Mở giỏ hàng">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
        {totalItems > 0 && (
          <span className="cart-badge">{totalItems > 99 ? '99+' : totalItems}</span>
        )}
      </button>

      <style jsx>{`
        .cart-icon-btn {
          position: relative;
          background: none; border: none; cursor: pointer;
          color: #0a0a0a; display: flex; align-items: center;
          padding: 0; transition: color 0.2s;
        }
        .cart-icon-btn:hover { color: #c8a96e; }
        .cart-badge {
          position: absolute;
          top: -6px; right: -8px;
          background: #c8a96e; color: #fff;
          font-size: 9px; font-weight: 700;
          min-width: 16px; height: 16px;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          padding: 0 3px;
          line-height: 1;
        }
      `}</style>
    </>
  );
}
