'use client';
import { useCart } from './CartContext';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, totalPrice, clearCart } = useCart();

  const shipping = totalPrice >= 500000 ? 0 : 30000;
  const grandTotal = totalPrice + shipping;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`drawer-backdrop ${isOpen ? 'visible' : ''}`}
        onClick={closeCart}
      />

      {/* Drawer */}
      <aside className={`cart-drawer ${isOpen ? 'open' : ''}`} aria-label="Giỏ hàng">

        {/* Header */}
        <div className="drawer-header">
          <div className="drawer-title">
            <span>Giỏ hàng</span>
            {items.length > 0 && (
              <span className="drawer-count">{items.reduce((s, i) => s + i.quantity, 0)}</span>
            )}
          </div>
          <button className="drawer-close" onClick={closeCart} aria-label="Đóng">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Content */}
        {items.length === 0 ? (
          <div className="drawer-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <p>Giỏ hàng trống</p>
            <button className="drawer-cta-outline" onClick={closeCart}>Tiếp tục mua sắm</button>
          </div>
        ) : (
          <>
            <ul className="drawer-items">
              {items.map(item => {
                const key = `${item.id}-${item.size ?? ''}`;
                return (
                  <li key={key} className="drawer-item">
                    <div className="item-img-wrap">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="item-img" />
                      ) : (
                        <div className="item-img-placeholder">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
                            <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                            <polyline points="21 15 16 10 5 21"/>
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="item-details">
                      <div className="item-top">
                        <p className="item-name">{item.name}</p>
                        <button
                          className="item-remove"
                          onClick={() => removeItem(item.id, item.size)}
                          aria-label="Xóa sản phẩm"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </button>
                      </div>

                      {(item.size || item.color) && (
                        <p className="item-meta">
                          {item.size && <span>Size: {item.size}</span>}
                          {item.color && <span>Màu: {item.color}</span>}
                        </p>
                      )}

                      <div className="item-bottom">
                        <div className="qty-control">
                          <button onClick={() => updateQuantity(item.id, item.size, -1)} aria-label="Giảm">−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.size, 1)} aria-label="Tăng">+</button>
                        </div>
                        <div className="item-prices">
                          <span className="item-price">{(item.price * item.quantity).toLocaleString()}đ</span>
                          {item.originalPrice && (
                            <span className="item-original">{(item.originalPrice * item.quantity).toLocaleString()}đ</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Summary */}
            <div className="drawer-summary">
              <div className="summary-row">
                <span>Tạm tính</span>
                <span>{totalPrice.toLocaleString()}đ</span>
              </div>
              <div className="summary-row">
                <span>Vận chuyển</span>
                <span className={shipping === 0 ? 'free' : ''}>
                  {shipping === 0 ? 'Miễn phí' : `${shipping.toLocaleString()}đ`}
                </span>
              </div>
              {shipping > 0 && (
                <p className="shipping-hint">
                  Thêm {(500000 - totalPrice).toLocaleString()}đ để được miễn phí vận chuyển
                </p>
              )}
              <div className="summary-total">
                <span>Tổng cộng</span>
                <span>{grandTotal.toLocaleString()}đ</span>
              </div>

              <a href="/checkout" className="drawer-cta">Tiến hành thanh toán</a>
              <a href="/cart" className="drawer-cta-outline" onClick={closeCart}>Xem giỏ hàng đầy đủ</a>
              <button className="drawer-clear" onClick={clearCart}>Xóa tất cả</button>
            </div>
          </>
        )}
      </aside>

      <style jsx>{`
        .drawer-backdrop {
          position: fixed; inset: 0;
          background: rgba(0,0,0,0.4);
          z-index: 199;
          opacity: 0; pointer-events: none;
          transition: opacity 0.3s;
          backdrop-filter: blur(2px);
        }
        .drawer-backdrop.visible { opacity: 1; pointer-events: auto; }

        .cart-drawer {
          position: fixed;
          top: 0; right: 0; bottom: 0;
          width: min(420px, 100vw);
          background: #fafafa;
          z-index: 200;
          display: flex;
          flex-direction: column;
          transform: translateX(100%);
          transition: transform 0.35s cubic-bezier(.4,0,.2,1);
          box-shadow: -8px 0 40px rgba(0,0,0,0.12);
        }
        .cart-drawer.open { transform: translateX(0); }

        .drawer-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid #e8e8e8;
          flex-shrink: 0;
        }
        .drawer-title {
          display: flex; align-items: center; gap: 10px;
          font-size: 13px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
          color: #0a0a0a;
        }
        .drawer-count {
          background: #c8a96e; color: #fff;
          font-size: 10px; font-weight: 700;
          width: 20px; height: 20px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
        .drawer-close {
          color: #888; background: none; border: none; cursor: pointer;
          display: flex; padding: 4px;
          transition: color 0.2s;
        }
        .drawer-close:hover { color: #0a0a0a; }

        /* Empty */
        .drawer-empty {
          flex: 1; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 16px;
          padding: 40px;
        }
        .drawer-empty p { font-size: 14px; color: #999; }

        /* Items list */
        .drawer-items {
          flex: 1; overflow-y: auto;
          list-style: none; margin: 0; padding: 0;
        }
        .drawer-items::-webkit-scrollbar { width: 4px; }
        .drawer-items::-webkit-scrollbar-track { background: transparent; }
        .drawer-items::-webkit-scrollbar-thumb { background: #e0e0e0; border-radius: 2px; }

        .drawer-item {
          display: flex; gap: 14px;
          padding: 16px 24px;
          border-bottom: 1px solid #f0f0f0;
          transition: background 0.15s;
        }
        .drawer-item:hover { background: #f7f7f7; }

        .item-img-wrap {
          width: 72px; height: 90px; flex-shrink: 0;
          overflow: hidden; background: #f0f0f0;
        }
        .item-img { width: 100%; height: 100%; object-fit: cover; }
        .item-img-placeholder {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
        }

        .item-details { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .item-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
        .item-name {
          font-size: 13px; font-weight: 500; color: #0a0a0a;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          flex: 1;
        }
        .item-remove {
          color: #bbb; background: none; border: none; cursor: pointer;
          display: flex; flex-shrink: 0; padding: 2px;
          transition: color 0.2s;
        }
        .item-remove:hover { color: #e74c3c; }

        .item-meta {
          display: flex; gap: 10px;
          font-size: 11px; color: #999; letter-spacing: 0.04em;
        }

        .item-bottom {
          display: flex; align-items: center; justify-content: space-between; margin-top: auto;
        }
        .qty-control {
          display: flex; align-items: center; gap: 0;
          border: 1px solid #e8e8e8;
        }
        .qty-control button {
          width: 28px; height: 28px;
          background: none; border: none; cursor: pointer;
          font-size: 16px; color: #555;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.15s, color 0.15s;
        }
        .qty-control button:hover { background: #0a0a0a; color: #fff; }
        .qty-control span {
          width: 32px; text-align: center;
          font-size: 13px; font-weight: 500; color: #0a0a0a;
          border-left: 1px solid #e8e8e8; border-right: 1px solid #e8e8e8;
          line-height: 28px;
        }

        .item-prices { display: flex; flex-direction: column; align-items: flex-end; }
        .item-price { font-size: 13px; font-weight: 600; color: #c8302a; }
        .item-original { font-size: 11px; color: #bbb; text-decoration: line-through; }

        /* Summary */
        .drawer-summary {
          border-top: 1px solid #e8e8e8;
          padding: 20px 24px 28px;
          flex-shrink: 0;
          display: flex; flex-direction: column; gap: 10px;
          background: #fff;
        }
        .summary-row {
          display: flex; justify-content: space-between;
          font-size: 13px; color: #666;
        }
        .summary-row .free { color: #2d7a4f; font-weight: 600; }
        .shipping-hint {
          font-size: 11px; color: #c8a96e; text-align: center;
          padding: 6px 10px; background: #fdf8f0;
          border: 1px dashed #e8d5a3; border-radius: 2px;
        }
        .summary-total {
          display: flex; justify-content: space-between;
          font-size: 16px; font-weight: 700; color: #0a0a0a;
          padding-top: 10px; border-top: 1px solid #e8e8e8;
        }
        .drawer-cta {
          display: block; width: 100%;
          padding: 14px; background: #0a0a0a; color: #fafafa;
          text-align: center; text-decoration: none;
          font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase;
          border: 2px solid #0a0a0a;
          transition: background 0.2s, color 0.2s;
        }
        .drawer-cta:hover { background: #c8a96e; border-color: #c8a96e; }
        .drawer-cta-outline {
          display: block; width: 100%;
          padding: 12px; background: transparent; color: #0a0a0a;
          text-align: center; text-decoration: none;
          font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
          border: 1px solid #e8e8e8; cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
        }
        .drawer-cta-outline:hover { border-color: #0a0a0a; }
        .drawer-clear {
          background: none; border: none; cursor: pointer;
          font-size: 11px; color: #bbb; text-decoration: underline;
          text-align: center; letter-spacing: 0.04em;
          transition: color 0.2s;
        }
        .drawer-clear:hover { color: #e74c3c; }
      `}</style>
    </>
  );
}
