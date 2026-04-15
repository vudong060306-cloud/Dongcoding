'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../components/Authcontext';

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.ok) {
      router.push('/me');
    } else {
      setError(result.message);
    }
  };

  return (
    <>
      <div className="auth-page">
        <div className="auth-card">
          {/* Logo */}
          <Link href="/" className="auth-logo">TORANO</Link>
          <h1 className="auth-title">Đăng nhập</h1>
          <p className="auth-sub">Chào mừng bạn trở lại</p>

          {error && (
            <div className="auth-error">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="auth-form">
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email" type="email" placeholder="example@email.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                required autoComplete="email"
              />
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="password">Mật khẩu</label>
                <a href="#" className="forgot-link">Quên mật khẩu?</a>
              </div>
              <input
                id="password" type="password" placeholder="Nhập mật khẩu"
                value={password} onChange={(e) => setPassword(e.target.value)}
                required autoComplete="current-password"
              />
            </div>

            <button type="submit" className="auth-btn" disabled={loading || !email || !password}>
              {loading ? (
                <span className="btn-loading">
                  <span className="spinner" /> Đang xử lý...
                </span>
              ) : 'Đăng nhập'}
            </button>
          </form>

          <p className="auth-switch">
            Chưa có tài khoản?{' '}
            <Link href="/register">Đăng ký ngay</Link>
          </p>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: 80vh;
          display: flex; align-items: center; justify-content: center;
          padding: 40px 20px;
          background: #f9f9f9;
        }
        .auth-card {
          width: 100%; max-width: 420px;
          background: #fff;
          border: 1px solid #e8e8e8;
          padding: 40px 36px 36px;
          display: flex; flex-direction: column; align-items: center;
        }
        .auth-logo {
          font-family: 'Cormorant Garamond', serif;
          font-size: 28px; font-weight: 600;
          letter-spacing: 0.15em; color: #0a0a0a;
          text-decoration: none; margin-bottom: 24px;
        }
        .auth-title {
          font-size: 20px; font-weight: 600;
          color: #0a0a0a; margin-bottom: 6px;
          letter-spacing: 0.02em;
        }
        .auth-sub { font-size: 13px; color: #999; margin-bottom: 28px; }

        .auth-error {
          width: 100%;
          display: flex; align-items: center; gap: 8px;
          background: #fff5f5; border: 1px solid #fcc;
          color: #c8302a; font-size: 13px;
          padding: 10px 14px; margin-bottom: 20px;
          border-radius: 2px;
        }

        .auth-form { width: 100%; display: flex; flex-direction: column; gap: 18px; }

        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label {
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase; color: #555;
        }
        .field-label-row {
          display: flex; justify-content: space-between; align-items: center;
        }
        .forgot-link { font-size: 11px; color: #c8a96e; text-decoration: none; }
        .forgot-link:hover { text-decoration: underline; }

        .field input {
          padding: 11px 14px;
          border: 1px solid #e0e0e0;
          font-size: 14px; color: #0a0a0a;
          outline: none; background: #fff;
          transition: border-color 0.2s;
          font-family: inherit;
        }
        .field input:focus { border-color: #0a0a0a; }
        .field input::placeholder { color: #bbb; }

        .auth-btn {
          width: 100%; padding: 13px;
          background: #0a0a0a; color: #fafafa;
          border: 2px solid #0a0a0a;
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.12em; text-transform: uppercase;
          cursor: pointer; transition: background 0.2s, color 0.2s;
          font-family: inherit; margin-top: 4px;
        }
        .auth-btn:hover:not(:disabled) { background: transparent; color: #0a0a0a; }
        .auth-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .btn-loading { display: flex; align-items: center; justify-content: center; gap: 8px; }
        .spinner {
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .auth-switch {
          font-size: 13px; color: #888;
          margin-top: 24px; text-align: center;
        }
        .auth-switch a { color: #0a0a0a; font-weight: 600; text-decoration: none; }
        .auth-switch a:hover { color: #c8a96e; }
      `}</style>
    </>
  );
}
