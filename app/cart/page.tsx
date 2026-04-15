'use client';
import Link from 'next/link';
import { useState, useCallback, useEffect } from 'react';
import { useCart } from '../components/CartContext';

const API = '/api';

interface VoucherResult {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  discount: number;
}

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart, totalPrice } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [voucher, setVoucher] = useState<VoucherResult | null>(null);
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState('');

  const shipping = totalPrice >= 500000 ? 0 : 30000;

  // Tính discount dựa trên voucher
  const discount = voucher
    ? voucher.type === 'percent'
      ? Math.round(totalPrice * voucher.value / 100)
      : Math.min(voucher.value, totalPrice)
    : 0;

  const grandTotal = Math.max(0, totalPrice - discount + shipping);

  const applyVoucher = useCallback(async (codeInput?: string) => {
    const code = (codeInput ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setVoucherLoading(true);
    setVoucherError('');
    try {
      const res = await fetch(`${API}/vouchers?code=${code}`);
      const list = await res.json();
      const v = list[0];

      if (!v) {
        setVoucherError('Mã voucher không tồn tại');
        setVoucher(null);
        setVoucherLoading(false);
        return;
      }
      if (v.status !== 'active') {
        setVoucherError('Voucher này đã bị vô hiệu hóa');
        setVoucher(null);
        setVoucherLoading(false);
        return;
      }
      if (v.expiresAt && new Date(v.expiresAt) < new Date()) {
        setVoucherError('Voucher đã hết hạn');
        setVoucher(null);
        setVoucherLoading(false);
        return;
      }
      if (v.minOrder && totalPrice < v.minOrder) {
        setVoucherError(`Đơn hàng tối thiểu ${Number(v.minOrder).toLocaleString()}đ để dùng mã này`);
        setVoucher(null);
        setVoucherLoading(false);
        return;
      }

      const calculatedDiscount = v.type === 'percent'
        ? Math.round(totalPrice * v.value / 100)
        : Math.min(v.value, totalPrice);

      setVoucher({ code: v.code, type: v.type, value: v.value, discount: calculatedDiscount });
      setVoucherError('');
    } catch {
      setVoucherError('Không thể kiểm tra voucher. Thử lại sau.');
    }
    setVoucherLoading(false);
  }, [couponInput, totalPrice]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('voucher')?.trim().toUpperCase();
    if (!code) return;
    if (voucher?.code === code) return;
    setCouponInput(code);
    applyVoucher(code);
  }, [applyVoucher, voucher?.code]);

  const removeVoucher = () => {
    setVoucher(null);
    setCouponInput('');
    setVoucherError('');
  };

  if (items.length === 0) {
    return (
      <>
        <div className="cart-empty-wrap">
          <div className="cart-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ddd" strokeWidth="1">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <h2>Giỏ hàng của bạn đang trống</h2>
            <p>Hãy khám phá các sản phẩm và thêm vào giỏ hàng</p>
            <Link href="/product" className="empty-cta">Khám phá sản phẩm</Link>
          </div>
        </div>
        <style jsx>{`
          .cart-empty-wrap { min-height: 60vh; display: flex; align-items: center; justify-content: center; }
          .cart-empty { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 60px 20px; text-align: center; }
          .cart-empty h2 { font-size: 22px; font-weight: 500; color: #0a0a0a; }
          .cart-empty p { font-size: 14px; color: #999; }
          .empty-cta { margin-top: 8px; padding: 13px 32px; background: #0a0a0a; color: #fafafa; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; border: 2px solid #0a0a0a; transition: background 0.2s, color 0.2s; }
          .empty-cta:hover { background: transparent; color: #0a0a0a; }
        `}</style>
      </>
    );
  }

  return (
    <>
      <div className="cart-page">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <span>Giỏ hàng</span>
        </div>

        <h1 className="cart-title">Giỏ hàng ({items.reduce((s, i) => s + i.quantity, 0)} sản phẩm)</h1>

        <div className="cart-layout">
          {/* ===== ITEMS TABLE ===== */}
          <div className="cart-main">
            <div className="cart-table-head">
              <span className="col-product">Sản phẩm</span>
              <span className="col-price">Đơn giá</span>
              <span className="col-qty">Số lượng</span>
              <span className="col-total">Thành tiền</span>
              <span className="col-action"></span>
            </div>

            <ul className="cart-list">
              {items.map(item => {
                const key = `${item.id}-${item.size ?? ''}`;
                const lineTotal = item.price * item.quantity;
                return (
                  <li key={key} className="cart-row">
                    <div className="col-product cart-product">
                      <div className="cp-img-wrap">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="cp-img" />
                        ) : (
                          <div className="cp-img-placeholder">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
                              <rect x="3" y="3" width="18" height="18" rx="2"/>
                              <circle cx="8.5" cy="8.5" r="1.5"/>
                              <polyline points="21 15 16 10 5 21"/>
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="cp-info">
                        <p className="cp-name">{item.name}</p>
                        {item.size && <p className="cp-meta">Size: {item.size}</p>}
                        {item.color && <p className="cp-meta">Màu: {item.color}</p>}
                      </div>
                    </div>

                    <div className="col-price">
                      <span className="unit-price">{item.price.toLocaleString()}đ</span>
                      {item.originalPrice && (
                        <span className="unit-original">{item.originalPrice.toLocaleString()}đ</span>
                      )}
                    </div>

                    <div className="col-qty">
                      <div className="qty-box">
                        <button onClick={() => updateQuantity(item.id, item.size, -1)} aria-label="Giảm">−</button>
                        <input
                          type="number"
                          value={item.quantity}
                          min={1}
                          onChange={e => {
                            const val = parseInt(e.target.value);
                            if (!isNaN(val) && val > 0) updateQuantity(item.id, item.size, val - item.quantity);
                          }}
                        />
                        <button onClick={() => updateQuantity(item.id, item.size, 1)} aria-label="Tăng">+</button>
                      </div>
                    </div>

                    <div className="col-total">
                      <span className="line-price">{lineTotal.toLocaleString()}đ</span>
                    </div>

                    <div className="col-action">
                      <button className="remove-btn" onClick={() => removeItem(item.id, item.size)} aria-label="Xóa">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                          <path d="M10 11v6M14 11v6"/>
                          <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                        </svg>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="cart-footer-actions">
              <Link href="/product" className="back-link">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
                </svg>
                Tiếp tục mua sắm
              </Link>
              <button className="clear-cart-btn" onClick={clearCart}>Xóa tất cả</button>
            </div>
          </div>

          {/* ===== ORDER SUMMARY ===== */}
          <aside className="cart-summary">
            <h2 className="summary-title">Tóm tắt đơn hàng</h2>

            <div className="summary-lines">
              <div className="summary-line">
                <span>Tạm tính</span>
                <span>{totalPrice.toLocaleString()}đ</span>
              </div>

              {/* Voucher applied */}
              {voucher && (
                <div className="summary-line discount-line">
                  <span>
                    Giảm giá{' '}
                    <span className="applied-code">{voucher.code}</span>
                  </span>
                  <span className="discount-val">−{discount.toLocaleString()}đ</span>
                </div>
              )}

              <div className="summary-line">
                <span>Vận chuyển</span>
                <span className={shipping === 0 ? 'free' : ''}>
                  {shipping === 0 ? 'Miễn phí' : `${shipping.toLocaleString()}đ`}
                </span>
              </div>

              {shipping > 0 && (
                <div className="shipping-progress-wrap">
                  <p className="shipping-note">
                    Thêm <strong>{(500000 - totalPrice).toLocaleString()}đ</strong> để được miễn phí vận chuyển
                  </p>
                  <div className="shipping-bar">
                    <div className="shipping-fill" style={{ width: `${Math.min((totalPrice / 500000) * 100, 100)}%` }} />
                  </div>
                </div>
              )}

              <div className="summary-line summary-total">
                <span>Tổng cộng</span>
                <span>{grandTotal.toLocaleString()}đ</span>
              </div>
            </div>

            {/* Coupon Section */}
            <div className="coupon-wrap">
              <p className="coupon-label">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }}>
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
                  <line x1="7" y1="7" x2="7.01" y2="7"/>
                </svg>
                Mã giảm giá
              </p>

              {/* Voucher applied state */}
              {voucher ? (
                <div className="voucher-applied">
                  <div className="va-left">
                    <span className="va-icon">✓</span>
                    <div>
                      <p className="va-code">{voucher.code}</p>
                      <p className="va-desc">
                        Tiết kiệm {discount.toLocaleString()}đ
                        {voucher.type === 'percent' && ` (${voucher.value}%)`}
                      </p>
                    </div>
                  </div>
                  <button className="va-remove" onClick={removeVoucher} title="Xóa voucher">✕</button>
                </div>
              ) : (
                <>
                  <div className="coupon-row">
                    <input
                      type="text"
                      placeholder="Nhập mã..."
                      className="coupon-input"
                      value={couponInput}
                      onChange={e => { setCouponInput(e.target.value.toUpperCase()); setVoucherError(''); }}
                      onKeyDown={e => e.key === 'Enter' && applyVoucher()}
                    />
                    <button
                      className="coupon-btn"
                      onClick={() => applyVoucher()}
                      disabled={voucherLoading || !couponInput.trim()}
                    >
                      {voucherLoading ? '...' : 'Áp dụng'}
                    </button>
                  </div>
                  {voucherError && (
                    <p className="coupon-error">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }}>
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                      </svg>
                      {voucherError}
                    </p>
                  )}
                </>
              )}
            </div>

            <a
              href={`/checkout${voucher ? `?voucher=${voucher.code}&discount=${discount}` : ''}`}
              className="checkout-btn"
            >
              Thanh toán ngay
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </a>

            <div className="payment-icons">
              <span className="payment-label">Chấp nhận thanh toán:</span>
              <div className="payment-badges">
                <span className="pay-badge">VISA</span>
                <span className="pay-badge">Mastercard</span>
                <span className="pay-badge">MoMo</span>
                <span className="pay-badge">ZaloPay</span>
                <span className="pay-badge">COD</span>
              </div>
            </div>

            <div className="trust-badges">
              <div className="trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <span>Thanh toán bảo mật 100%</span>
              </div>
              <div className="trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span>Giao hàng toàn quốc</span>
              </div>
              <div className="trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
                </svg>
                <span>Đổi trả trong 30 ngày</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <style jsx>{`
        .cart-page { max-width: 1300px; margin: 0 auto; padding: 32px 24px 80px; }
        .breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #999; margin-bottom: 24px; letter-spacing: 0.04em; }
        .breadcrumb a { color: #999; text-decoration: none; transition: color 0.2s; }
        .breadcrumb a:hover { color: #0a0a0a; }
        .cart-title { font-size: 28px; font-weight: 400; color: #0a0a0a; letter-spacing: 0.06em; margin-bottom: 40px; font-family: 'Cormorant Garamond', serif; }
        .cart-layout { display: grid; grid-template-columns: 1fr 360px; gap: 48px; align-items: start; }

        .cart-table-head { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 40px; gap: 16px; padding: 0 0 12px; border-bottom: 2px solid #0a0a0a; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: #555; }
        .col-price, .col-qty, .col-total { text-align: center; }
        .col-action { text-align: center; }
        .cart-list { list-style: none; margin: 0; padding: 0; }
        .cart-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 40px; gap: 16px; align-items: center; padding: 20px 0; border-bottom: 1px solid #f0f0f0; }
        .cart-product { display: flex; align-items: center; gap: 14px; }
        .cp-img-wrap { width: 80px; height: 100px; flex-shrink: 0; overflow: hidden; background: #f5f5f5; }
        .cp-img { width: 100%; height: 100%; object-fit: cover; }
        .cp-img-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
        .cp-info { display: flex; flex-direction: column; gap: 4px; }
        .cp-name { font-size: 14px; font-weight: 500; color: #0a0a0a; }
        .cp-meta { font-size: 11px; color: #999; }
        .col-price { display: flex; flex-direction: column; align-items: center; gap: 3px; }
        .unit-price { font-size: 14px; font-weight: 600; color: #c8302a; }
        .unit-original { font-size: 12px; color: #bbb; text-decoration: line-through; }
        .col-qty { display: flex; justify-content: center; }
        .qty-box { display: flex; align-items: center; border: 1px solid #e0e0e0; }
        .qty-box button { width: 32px; height: 36px; background: none; border: none; cursor: pointer; font-size: 18px; color: #555; display: flex; align-items: center; justify-content: center; transition: background 0.15s, color 0.15s; }
        .qty-box button:hover { background: #0a0a0a; color: #fff; }
        .qty-box input { width: 44px; height: 36px; text-align: center; border: none; border-left: 1px solid #e0e0e0; border-right: 1px solid #e0e0e0; font-size: 14px; font-weight: 500; outline: none; color: #0a0a0a; -moz-appearance: textfield; }
        .qty-box input::-webkit-outer-spin-button, .qty-box input::-webkit-inner-spin-button { -webkit-appearance: none; }
        .col-total { text-align: center; }
        .line-price { font-size: 15px; font-weight: 700; color: #0a0a0a; }
        .remove-btn { background: none; border: none; cursor: pointer; color: #ccc; display: flex; align-items: center; justify-content: center; transition: color 0.2s; }
        .remove-btn:hover { color: #e74c3c; }
        .cart-footer-actions { display: flex; justify-content: space-between; align-items: center; padding-top: 20px; }
        .back-link { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #555; text-decoration: none; letter-spacing: 0.06em; transition: color 0.2s; }
        .back-link:hover { color: #0a0a0a; }
        .clear-cart-btn { background: none; border: none; cursor: pointer; font-size: 12px; color: #bbb; letter-spacing: 0.04em; text-decoration: underline; transition: color 0.2s; }
        .clear-cart-btn:hover { color: #e74c3c; }

        /* Summary */
        .cart-summary { background: #f9f9f9; border: 1px solid #e8e8e8; padding: 28px 24px; display: flex; flex-direction: column; gap: 20px; position: sticky; top: 80px; }
        .summary-title { font-size: 14px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: #0a0a0a; padding-bottom: 16px; border-bottom: 1px solid #e8e8e8; margin: 0; }
        .summary-lines { display: flex; flex-direction: column; gap: 12px; }
        .summary-line { display: flex; justify-content: space-between; font-size: 13px; color: #666; }
        .summary-line .free { color: #2d7a4f; font-weight: 600; }
        .summary-total { font-size: 17px; font-weight: 700; color: #0a0a0a; padding-top: 12px; border-top: 1px solid #e8e8e8; }

        /* Discount line */
        .discount-line { color: #2d7a4f; }
        .applied-code { font-family: monospace; font-weight: 700; background: #dcfce7; padding: 1px 7px; border-radius: 3px; font-size: 12px; letter-spacing: 0.04em; }
        .discount-val { color: #2d7a4f; font-weight: 700; }

        /* Shipping progress */
        .shipping-progress-wrap { display: flex; flex-direction: column; gap: 6px; }
        .shipping-note { font-size: 11px; color: #c8a96e; }
        .shipping-bar { height: 3px; background: #e8e8e8; border-radius: 2px; overflow: hidden; }
        .shipping-fill { height: 100%; background: #c8a96e; border-radius: 2px; transition: width 0.4s ease; }

        /* Coupon */
        .coupon-wrap { display: flex; flex-direction: column; gap: 8px; }
        .coupon-label { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #555; }
        .coupon-row { display: flex; gap: 0; }
        .coupon-input { flex: 1; padding: 10px 12px; border: 1px solid #e0e0e0; border-right: none; font-size: 13px; outline: none; background: #fff; transition: border-color 0.2s; font-family: monospace; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
        .coupon-input:focus { border-color: #c8a96e; }
        .coupon-btn { padding: 10px 14px; background: #0a0a0a; color: #fff; border: 1px solid #0a0a0a; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; transition: background 0.2s; }
        .coupon-btn:hover:not(:disabled) { background: #c8a96e; border-color: #c8a96e; }
        .coupon-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .coupon-error { font-size: 12px; color: #c8302a; display: flex; align-items: center; gap: 4px; }

        /* Voucher applied */
        .voucher-applied { display: flex; align-items: center; justify-content: space-between; background: #f0fff4; border: 1px solid #9ae6b4; border-radius: 6px; padding: 10px 14px; }
        .va-left { display: flex; align-items: center; gap: 10px; }
        .va-icon { width: 24px; height: 24px; background: #2d7a4f; color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }
        .va-code { font-family: monospace; font-weight: 700; font-size: 13px; color: #0a0a0a; letter-spacing: 0.06em; }
        .va-desc { font-size: 11px; color: #2d7a4f; margin-top: 2px; }
        .va-remove { background: none; border: none; cursor: pointer; color: #bbb; font-size: 14px; transition: color 0.2s; padding: 2px 6px; }
        .va-remove:hover { color: #e74c3c; }

        /* Checkout btn */
        .checkout-btn { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 15px; background: #0a0a0a; color: #fafafa; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; border: 2px solid #0a0a0a; transition: background 0.2s, color 0.2s; }
        .checkout-btn:hover { background: #c8a96e; border-color: #c8a96e; }

        /* Payment */
        .payment-icons { display: flex; flex-direction: column; gap: 8px; }
        .payment-label { font-size: 10px; color: #aaa; letter-spacing: 0.06em; text-transform: uppercase; }
        .payment-badges { display: flex; flex-wrap: wrap; gap: 6px; }
        .pay-badge { padding: 3px 8px; border: 1px solid #e0e0e0; font-size: 10px; font-weight: 600; color: #666; letter-spacing: 0.04em; border-radius: 2px; }

        /* Trust */
        .trust-badges { display: flex; flex-direction: column; gap: 10px; border-top: 1px solid #e8e8e8; padding-top: 16px; }
        .trust-item { display: flex; align-items: center; gap: 10px; font-size: 12px; color: #666; }
        .trust-item svg { color: #c8a96e; flex-shrink: 0; }

        @media (max-width: 1024px) { .cart-layout { grid-template-columns: 1fr; } .cart-summary { position: static; } }
        @media (max-width: 768px) {
          .cart-table-head { display: none; }
          .cart-row { grid-template-columns: 1fr; gap: 12px; }
          .col-price, .col-qty, .col-total { text-align: left; }
          .col-qty { justify-content: flex-start; }
        }
      `}</style>
    </>
  );
}
