'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../components/Authcontext';

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();

  const [form, setForm] = useState({ ho_ten: '', email: '', mat_khau: '', confirm: '', sdt: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.mat_khau.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự');
    if (form.mat_khau !== form.confirm) return setError('Mật khẩu xác nhận không khớp');
    if (!/^\d{9,11}$/.test(form.sdt)) return setError('Số điện thoại không hợp lệ');

    setLoading(true);
    const result = await register(form.ho_ten, form.email, form.mat_khau, form.sdt);
    setLoading(false);

    if (result.ok) {
      router.push('/me');
    } else {
      setError(result.message);
    }
  };

  const isValid = form.ho_ten && form.email && form.mat_khau.length >= 6
    && form.mat_khau === form.confirm && form.sdt;

  return (
    <>
      <div className="auth-page">
        <div className="auth-card">
          <Link href="/" className="auth-logo">TORANO</Link>
          <h1 className="auth-title">Tạo tài khoản</h1>
          <p className="auth-sub">Tham gia cùng cộng đồng TORANO</p>

          {error && (
            <div className="auth-error">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="auth-form">
            <div className="field">
              <label htmlFor="ho_ten">Họ và tên</label>
              <input id="ho_ten" type="text" placeholder="Nguyễn Văn A"
                value={form.ho_ten} onChange={set('ho_ten')} required />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" placeholder="example@email.com"
                  value={form.email} onChange={set('email')} required />
              </div>
              <div className="field">
                <label htmlFor="sdt">Số điện thoại</label>
                <input id="sdt" type="tel" placeholder="0985..."
                  value={form.sdt} onChange={set('sdt')} required />
              </div>
            </div>

            <div className="field">
              <label htmlFor="mat_khau">Mật khẩu</label>
              <input id="mat_khau" type="password" placeholder="Ít nhất 6 ký tự"
                value={form.mat_khau} onChange={set('mat_khau')} required />
              {form.mat_khau.length > 0 && form.mat_khau.length < 6 && (
                <p className="field-hint error">Mật khẩu phải có ít nhất 6 ký tự</p>
              )}
            </div>

            <div className="field">
              <label htmlFor="confirm">Xác nhận mật khẩu</label>
              <input id="confirm" type="password" placeholder="Nhập lại mật khẩu"
                value={form.confirm} onChange={set('confirm')} required />
              {form.confirm && form.confirm !== form.mat_khau && (
                <p className="field-hint error">Mật khẩu không khớp</p>
              )}
              {form.confirm && form.confirm === form.mat_khau && form.mat_khau.length >= 6 && (
                <p className="field-hint success">✓ Mật khẩu khớp</p>
              )}
            </div>

            <button type="submit" className="auth-btn" disabled={!isValid || loading}>
              {loading ? (
                <span className="btn-loading"><span className="spinner" /> Đang xử lý...</span>
              ) : 'Đăng ký'}
            </button>
          </form>

          <p className="auth-switch">
            Đã có tài khoản? <Link href="/login">Đăng nhập</Link>
          </p>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: 80vh;
          display: flex; align-items: center; justify-content: center;
          padding: 40px 20px; background: #f9f9f9;
        }
        .auth-card {
          width: 100%; max-width: 480px;
          background: #fff; border: 1px solid #e8e8e8;
          padding: 40px 36px 36px;
          display: flex; flex-direction: column; align-items: center;
        }
        .auth-logo {
          font-family: 'Cormorant Garamond', serif;
          font-size: 28px; font-weight: 600; letter-spacing: 0.15em;
          color: #0a0a0a; text-decoration: none; margin-bottom: 24px;
        }
        .auth-title { font-size: 20px; font-weight: 600; color: #0a0a0a; margin-bottom: 6px; }
        .auth-sub { font-size: 13px; color: #999; margin-bottom: 28px; }

        .auth-error {
          width: 100%; display: flex; align-items: center; gap: 8px;
          background: #fff5f5; border: 1px solid #fcc;
          color: #c8302a; font-size: 13px;
          padding: 10px 14px; margin-bottom: 20px; border-radius: 2px;
        }

        .auth-form { width: 100%; display: flex; flex-direction: column; gap: 16px; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label {
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase; color: #555;
        }
        .field input {
          padding: 11px 14px; border: 1px solid #e0e0e0;
          font-size: 14px; color: #0a0a0a; outline: none;
          transition: border-color 0.2s; font-family: inherit;
        }
        .field input:focus { border-color: #0a0a0a; }
        .field input::placeholder { color: #bbb; }
        .field-hint { font-size: 11px; margin: 0; }
        .field-hint.error { color: #c8302a; }
        .field-hint.success { color: #2d7a4f; }

        .auth-btn {
          width: 100%; padding: 13px;
          background: #0a0a0a; color: #fafafa;
          border: 2px solid #0a0a0a;
          font-size: 12px; font-weight: 600; letter-spacing: 0.12em;
          text-transform: uppercase; cursor: pointer;
          transition: background 0.2s, color 0.2s;
          font-family: inherit; margin-top: 4px;
        }
        .auth-btn:hover:not(:disabled) { background: transparent; color: #0a0a0a; }
        .auth-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-loading { display: flex; align-items: center; justify-content: center; gap: 8px; }
        .spinner {
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff;
          border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .auth-switch { font-size: 13px; color: #888; margin-top: 24px; text-align: center; }
        .auth-switch a { color: #0a0a0a; font-weight: 600; text-decoration: none; }
        .auth-switch a:hover { color: #c8a96e; }

        @media (max-width: 480px) { .field-row { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
