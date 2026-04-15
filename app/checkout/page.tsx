'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '../components/CartContext';
import { useAuth } from '../components/Authcontext';

const API = '/api';

type PaymentMethod = 'cod' | 'banking' | 'momo' | 'zalopay';

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; icon: string }[] = [
  { value: 'cod', label: 'Thanh toán khi nhận hàng (COD)', icon: '💵' },
  { value: 'banking', label: 'Chuyển khoản ngân hàng', icon: '🏦' },
  { value: 'momo', label: 'Ví MoMo', icon: '💜' },
  { value: 'zalopay', label: 'ZaloPay', icon: '🔵' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [voucherCode, setVoucherCode] = useState('');
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('voucher')?.trim().toUpperCase() ?? '';
    const rawDiscount = Number(params.get('discount') ?? 0);
    setVoucherCode(code);
    setDiscount(Number.isNaN(rawDiscount) ? 0 : rawDiscount);
  }, []);

  const shipping = totalPrice >= 500000 ? 0 : 30000;
  const grandTotal = Math.max(0, totalPrice - discount + shipping);

  const [form, setForm] = useState({
    ho_ten: '',
    sdt: '',
    dia_chi: '',
    ghi_chu: '',
  });
  const [payment, setPayment] = useState<PaymentMethod>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [error, setError] = useState('');

  // Tự điền thông tin nếu đã đăng nhập
  useEffect(() => {
    if (user) {
      setForm(f => ({
        ...f,
        ho_ten: user.ho_ten || '',
        sdt: user.sdt || '',
      }));
    }
  }, [user]);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async () => {
    setError('');
    if (!form.ho_ten.trim()) return setError('Vui lòng nhập họ tên');
    if (!/^\d{9,11}$/.test(form.sdt)) return setError('Số điện thoại không hợp lệ');
    if (!form.dia_chi.trim()) return setError('Vui lòng nhập địa chỉ nhận hàng');
    if (items.length === 0) return setError('Giỏ hàng trống');

    setSubmitting(true);
    try {
      // Lấy id_donhang lớn nhất
      const allRes = await fetch(`${API}/don_hang`);
      const allOrders = await allRes.json();
      const maxId = allOrders.reduce((m: number, o: any) => Math.max(m, o.id_donhang || 0), 0);
      const newId = maxId + 1;

      const donHang = {
        id_donhang: newId,
        id_user: user?.id_user || 0,
        ngay_dat: new Date().toISOString().split('T')[0],
        tong_tien: grandTotal,
        dia_chi_nhan: form.dia_chi,
        sdt_nhan: form.sdt,
        trang_thai: 'Chờ xác nhận',
        note: `Ship:standard Payment:${payment} by ${form.ho_ten}${user ? ` <${user.email}>` : ''}${voucherCode ? ` | Voucher:${voucherCode}` : ''}${form.ghi_chu ? ` | ${form.ghi_chu}` : ''}`,
      };

      const res = await fetch(`${API}/don_hang`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donHang),
      });

      if (!res.ok) throw new Error();

      // Lưu chi tiết đơn hàng
      const ctAllRes = await fetch(`${API}/chi_tiet_don_hang`);
      const ctAll = await ctAllRes.json();
      const maxCtId = ctAll.reduce((m: number, o: any) => Math.max(m, o.id_ctdh || 0), 0);

      await Promise.all(items.map((item, idx) =>
        fetch(`${API}/chi_tiet_don_hang`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id_ctdh: maxCtId + idx + 1,
            id_donhang: newId,
            id_sp: Number(item.id),
            so_luong: item.quantity,
            gia_ban: item.price,
          }),
        })
      ));

      setOrderId(newId);
      clearCart();
      setSuccess(true);
    } catch {
      setError('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  // Giỏ hàng trống (và chưa đặt xong)
  if (items.length === 0 && !success) {
    return (
      <div className="empty-checkout">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.2">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
        <p>Giỏ hàng của bạn đang trống</p>
        <Link href="/product" className="btn-shop">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  return (
    <>
      {/* Breadcrumb */}
      <div className="breadcrumb-bar">
        <div className="co-container">
          <Link href="/">Trang chủ</Link> / <Link href="/cart">Giỏ hàng</Link> / <span>Thanh toán</span>
        </div>
      </div>

      <div className="co-container co-layout">
        {/* LEFT: Form */}
        <div className="co-left">
          <h2 className="co-title">Thông tin giao hàng</h2>

          {error && <div className="co-error">{error}</div>}

          <div className="co-form">
            <div className="field-row">
              <div className="field">
                <label>Họ và tên *</label>
                <input type="text" placeholder="Nguyễn Văn A"
                  value={form.ho_ten} onChange={set('ho_ten')} />
              </div>
              <div className="field">
                <label>Số điện thoại *</label>
                <input type="tel" placeholder="0985..."
                  value={form.sdt} onChange={set('sdt')} />
              </div>
            </div>

            <div className="field">
              <label>Địa chỉ nhận hàng *</label>
              <input type="text" placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành"
                value={form.dia_chi} onChange={set('dia_chi')} />
            </div>

            <div className="field">
              <label>Ghi chú cho đơn hàng</label>
              <textarea placeholder="Ghi chú thêm (tuỳ chọn)..."
                value={form.ghi_chu}
                onChange={set('ghi_chu') as any}
                rows={3}
              />
            </div>
          </div>

          {/* Payment method */}
          <h2 className="co-title" style={{ marginTop: 32 }}>Hình thức thanh toán</h2>
          <div className="payment-list">
            {PAYMENT_OPTIONS.map(opt => (
              <label key={opt.value} className={`payment-item ${payment === opt.value ? 'active' : ''}`}>
                <input
                  type="radio" name="payment" value={opt.value}
                  checked={payment === opt.value}
                  onChange={() => setPayment(opt.value)}
                />
                <span className="pay-icon">{opt.icon}</span>
                <span className="pay-label">{opt.label}</span>
                {payment === opt.value && (
                  <svg className="pay-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2d7a4f" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </label>
            ))}
          </div>
        </div>

        {/* RIGHT: Order summary */}
        <div className="co-right">
          <h2 className="co-title">Đơn hàng của bạn</h2>

          <ul className="order-items">
            {items.map(item => (
              <li key={`${item.id}-${item.size}`} className="order-item">
                <div className="oi-img">
                  {item.image
                    ? <img src={item.image} alt={item.name} />
                    : <div className="oi-img-placeholder" />
                  }
                  <span className="oi-qty">{item.quantity}</span>
                </div>
                <div className="oi-info">
                  <p className="oi-name">{item.name}</p>
                  {(item.size || item.color) && (
                    <p className="oi-meta">
                      {item.size && `Size: ${item.size}`}
                      {item.size && item.color && ' · '}
                      {item.color && `Màu: ${item.color}`}
                    </p>
                  )}
                </div>
                <p className="oi-price">{(item.price * item.quantity).toLocaleString('vi-VN')}đ</p>
              </li>
            ))}
          </ul>

          <div className="order-summary">
            <div className="sum-row">
              <span>Tạm tính</span>
              <span>{totalPrice.toLocaleString('vi-VN')}đ</span>
            </div>
            <div className="sum-row">
              <span>Vận chuyển</span>
              <span className={shipping === 0 ? 'free' : ''}>
                {shipping === 0 ? 'Miễn phí' : `${shipping.toLocaleString('vi-VN')}đ`}
              </span>
            </div>
            {discount > 0 && (
              <div className="sum-row discount-row">
                <span>Giảm giá</span>
                <span>-{discount.toLocaleString('vi-VN')}đ</span>
              </div>
            )}
            {shipping > 0 && (
              <p className="ship-hint">Thêm {(500000 - totalPrice).toLocaleString('vi-VN')}đ để miễn phí vận chuyển</p>
            )}
            <div className="sum-total">
              <span>Tổng cộng</span>
              <span>{grandTotal.toLocaleString('vi-VN')}đ</span>
            </div>
          </div>

          <button className="btn-checkout" onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <><span className="spinner" /> Đang xử lý...</>
            ) : (
              <>Đặt hàng →</>
            )}
          </button>

          <p className="secure-note">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
            Thanh toán bảo mật 100%
          </p>
        </div>
      </div>

      {/* SUCCESS MODAL */}
      {success && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#2d7a4f" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <h2 className="modal-title">Đặt hàng thành công!</h2>
            <p className="modal-sub">Mã đơn hàng: <strong>#{orderId}</strong></p>
            <p className="modal-desc">
              Cảm ơn bạn đã mua hàng tại TORANO. Chúng tôi sẽ liên hệ xác nhận đơn hàng sớm nhất.
            </p>
            <div className="modal-actions">
              {user && (
                <button className="btn-orders" onClick={() => router.push('/me')}>
                  Xem đơn hàng của tôi
                </button>
              )}
              <button className="btn-home" onClick={() => router.push('/')}>
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .breadcrumb-bar {
          background: #f5f5f5; border-bottom: 1px solid #e8e8e8;
          padding: 10px 0; font-size: 12px; color: #888;
        }
        .breadcrumb-bar a { color: #888; text-decoration: none; }
        .breadcrumb-bar a:hover { color: #0a0a0a; }

        .co-container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
        .co-layout {
          display: grid; grid-template-columns: 1fr 420px;
          gap: 48px; padding-top: 40px; padding-bottom: 80px; align-items: start;
        }

        .co-title {
          font-size: 16px; font-weight: 700; color: #0a0a0a;
          letter-spacing: 0.04em; margin-bottom: 20px;
          padding-bottom: 12px; border-bottom: 1px solid #f0f0f0;
        }

        /* Form */
        .co-form { display: flex; flex-direction: column; gap: 16px; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label {
          font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
          text-transform: uppercase; color: #555;
        }
        .field input, .field textarea {
          padding: 11px 14px; border: 1px solid #e0e0e0;
          font-size: 14px; color: #0a0a0a; outline: none;
          background: #fff; font-family: inherit;
          transition: border-color 0.2s;
          resize: vertical;
        }
        .field input:focus, .field textarea:focus { border-color: #0a0a0a; }
        .field input::placeholder, .field textarea::placeholder { color: #bbb; }

        .co-error {
          background: #fff5f5; border: 1px solid #fcc;
          color: #c8302a; font-size: 13px;
          padding: 10px 14px; margin-bottom: 16px; border-radius: 2px;
        }

        /* Payment */
        .payment-list { display: flex; flex-direction: column; gap: 10px; }
        .payment-item {
          display: flex; align-items: center; gap: 12px;
          padding: 14px 16px; border: 1px solid #e0e0e0;
          cursor: pointer; transition: border-color 0.2s, background 0.2s;
          position: relative;
        }
        .payment-item:hover { border-color: #0a0a0a; }
        .payment-item.active { border-color: #0a0a0a; background: #fafafa; }
        .payment-item input[type="radio"] { display: none; }
        .pay-icon { font-size: 18px; flex-shrink: 0; }
        .pay-label { font-size: 13px; color: #0a0a0a; flex: 1; }
        .pay-check { margin-left: auto; flex-shrink: 0; }

        /* Right panel */
        .co-right {
          background: #fff; border: 1px solid #e8e8e8;
          padding: 28px; position: sticky; top: 80px;
        }

        .order-items { list-style: none; margin: 0 0 20px; padding: 0; display: flex; flex-direction: column; gap: 14px; }
        .order-item { display: flex; align-items: center; gap: 12px; }
        .oi-img {
          position: relative; width: 60px; height: 75px; flex-shrink: 0;
          background: #f0f0f0; overflow: hidden;
        }
        .oi-img img { width: 100%; height: 100%; object-fit: cover; }
        .oi-img-placeholder { width: 100%; height: 100%; background: #e8e8e8; }
        .oi-qty {
          position: absolute; top: -6px; right: -6px;
          background: #0a0a0a; color: #fff;
          font-size: 10px; font-weight: 700;
          width: 18px; height: 18px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
        .oi-info { flex: 1; min-width: 0; }
        .oi-name { font-size: 13px; color: #0a0a0a; font-weight: 500; margin-bottom: 2px; }
        .oi-meta { font-size: 11px; color: #999; }
        .oi-price { font-size: 13px; font-weight: 600; color: #0a0a0a; white-space: nowrap; }

        .order-summary { border-top: 1px solid #f0f0f0; padding-top: 16px; display: flex; flex-direction: column; gap: 10px; }
        .sum-row { display: flex; justify-content: space-between; font-size: 13px; color: #666; }
        .sum-row.discount-row { color: #2d7a4f; }
        .sum-row .free { color: #2d7a4f; font-weight: 600; }
        .ship-hint { font-size: 11px; color: #c8a96e; }
        .sum-total {
          display: flex; justify-content: space-between;
          font-size: 18px; font-weight: 700; color: #0a0a0a;
          padding-top: 12px; border-top: 1px solid #e8e8e8; margin-top: 4px;
        }

        .btn-checkout {
          width: 100%; margin-top: 20px; padding: 16px;
          background: #c8a96e; color: #fff; border: none;
          font-size: 13px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
          cursor: pointer; font-family: inherit;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.2s;
        }
        .btn-checkout:hover:not(:disabled) { background: #a8893e; }
        .btn-checkout:disabled { opacity: 0.6; cursor: not-allowed; }

        .spinner {
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff;
          border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .secure-note {
          display: flex; align-items: center; justify-content: center; gap: 6px;
          font-size: 11px; color: #aaa; margin-top: 12px;
        }

        /* Empty */
        .empty-checkout {
          min-height: 60vh; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 16px; color: #888;
        }
        .empty-checkout p { font-size: 15px; }
        .btn-shop {
          padding: 12px 28px; background: #0a0a0a; color: #fff;
          text-decoration: none; font-size: 12px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
        }

        /* Success Modal */
        .modal-overlay {
          position: fixed; inset: 0; z-index: 999;
          background: rgba(0,0,0,0.55);
          display: flex; align-items: center; justify-content: center;
          padding: 24px;
          backdrop-filter: blur(4px);
          animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        .modal-box {
          background: #fff; max-width: 460px; width: 100%;
          padding: 48px 40px; text-align: center;
          animation: slideUp 0.3s ease;
        }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

        .modal-icon {
          width: 72px; height: 72px; border-radius: 50%;
          background: #f0fff4; border: 2px solid #9ae6b4;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 24px;
        }
        .modal-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 28px; font-weight: 600; color: #0a0a0a; margin-bottom: 8px;
        }
        .modal-sub { font-size: 14px; color: #666; margin-bottom: 12px; }
        .modal-sub strong { color: #0a0a0a; }
        .modal-desc { font-size: 13px; color: #888; line-height: 1.7; margin-bottom: 32px; }

        .modal-actions { display: flex; flex-direction: column; gap: 10px; }
        .btn-orders {
          width: 100%; padding: 14px;
          background: #0a0a0a; color: #fff; border: 2px solid #0a0a0a;
          font-size: 12px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
          cursor: pointer; font-family: inherit; transition: background 0.2s, color 0.2s;
        }
        .btn-orders:hover { background: transparent; color: #0a0a0a; }
        .btn-home {
          width: 100%; padding: 13px;
          background: transparent; color: #0a0a0a; border: 1px solid #e0e0e0;
          font-size: 12px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
          cursor: pointer; font-family: inherit; transition: border-color 0.2s;
        }
        .btn-home:hover { border-color: #0a0a0a; }

        @media (max-width: 900px) {
          .co-layout { grid-template-columns: 1fr; }
          .co-right { position: static; }
        }
        @media (max-width: 480px) {
          .field-row { grid-template-columns: 1fr; }
          .modal-box { padding: 32px 24px; }
        }
      `}</style>
    </>
  );
}
