'use client';
import Link from 'next/link';
import { useAuth } from './Authcontext';

export default function NavUser() {
  const { user, logout } = useAuth();

  if (user) {
    return (
      <>
        <span style={{ color: '#fafafa', fontSize: '11.5px', letterSpacing: '0.06em' }}>
          Xin chào, {user.ho_ten.split(' ').pop()}
        </span>
        <span className="topbar-divider">|</span>
        <Link href="/me" style={{ color: '#fafafa', textDecoration: 'none', fontSize: '11.5px' }}>
          Tài khoản
        </Link>
        {user.vai_tro === 'admin' && (
          <>
            <span className="topbar-divider">|</span>
            <Link href="/admin" style={{ color: '#c8a96e', textDecoration: 'none', fontSize: '11.5px', fontWeight: 600 }}>
              ⚙ Quản trị
            </Link>
          </>
        )}
        <span className="topbar-divider">|</span>
        <button
          onClick={logout}
          style={{
            background: 'none', border: 'none', color: '#fafafa',
            cursor: 'pointer', fontSize: '11.5px', letterSpacing: '0.06em',
            padding: 0, fontFamily: 'inherit',
          }}
        >
          Đăng xuất
        </button>
      </>
    );
  }

  return (
    <>
      <Link href="/login">Đăng nhập</Link>
      <span className="topbar-divider">|</span>
      <Link href="/register">Đăng ký</Link>
    </>
  );
}
