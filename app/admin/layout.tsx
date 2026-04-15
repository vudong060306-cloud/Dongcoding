'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  },
  {
    label: 'Sản phẩm',
    href: '/admin/products',
    icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  },
  {
    label: 'Đơn hàng',
    href: '/admin/orders',
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  },
  {
    label: 'Đánh giá',
    href: '/admin/reviews',
    icon: 'M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h12a2 2 0 012 2v10z',
  },
  {
    label: 'Người dùng',
    href: '/admin/users',
    icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  },
  {
    label: 'Danh mục',
    href: '/admin/categories',
    icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
  },
  {
    label: 'Voucher',
    href: '/admin/vouchers',
    icon: 'M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82zM7 7h.01',
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('torano_user');
      if (!saved) { router.push('/login'); return; }
      const u = JSON.parse(saved);
      if (u.vai_tro !== 'admin') { router.push('/'); return; }
      setUser(u);
    } catch {
      router.push('/login');
    } finally {
      setChecking(false);
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('torano_user');
    router.push('/login');
  };

  if (checking) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#888' }}>
      Đang kiểm tra quyền truy cập...
    </div>
  );

  if (!user) return null;

  return (
    <>
      <div className="admin-layout">
        {/* SIDEBAR */}
        <aside className="admin-sidebar">
          <div className="sidebar-header">
            <Link href="/" className="sidebar-logo">TORANO</Link>
            <span className="sidebar-badge">Admin</span>
          </div>

          <nav className="sidebar-nav">
            {NAV.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${pathname === item.href ? 'active' : ''}`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={item.icon}/>
                </svg>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="admin-info">
              <div className="admin-avatar">{user.ho_ten?.charAt(0).toUpperCase()}</div>
              <div>
                <p className="admin-name">{user.ho_ten}</p>
                <p className="admin-role">Quản trị viên</p>
              </div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
              </svg>
              Đăng xuất
            </button>
          </div>
        </aside>

        {/* MAIN */}
        <main className="admin-main">
          <div className="admin-content">{children}</div>
        </main>
      </div>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .admin-layout {
          display: flex; min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: #f4f5f7;
        }

        /* SIDEBAR */
        .admin-sidebar {
          width: 240px; flex-shrink: 0;
          background: #0a0a0a; color: #fff;
          display: flex; flex-direction: column;
          position: sticky; top: 0; height: 100vh;
        }
        .sidebar-header {
          padding: 20px 20px 16px;
          border-bottom: 1px solid #1f1f1f;
          display: flex; align-items: center; gap: 10px;
        }
        .sidebar-logo {
          font-family: 'Cormorant Garamond', serif;
          font-size: 22px; font-weight: 600;
          letter-spacing: 0.12em; color: #fff;
          text-decoration: none;
        }
        .sidebar-badge {
          font-size: 9px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          background: #c8a96e; color: #fff;
          padding: 2px 6px; border-radius: 2px;
        }

        .sidebar-nav {
          flex: 1; padding: 12px 0; overflow-y: auto;
          display: flex; flex-direction: column; gap: 2px;
        }
        .nav-item {
          display: flex; align-items: center; gap: 12px;
          padding: 10px 20px; font-size: 13px; color: #888;
          text-decoration: none; transition: all 0.15s;
          border-left: 2px solid transparent;
        }
        .nav-item:hover { color: #fff; background: #161616; }
        .nav-item.active { color: #fff; background: #161616; border-left-color: #c8a96e; }

        .sidebar-footer {
          padding: 16px 20px;
          border-top: 1px solid #1f1f1f;
          display: flex; flex-direction: column; gap: 12px;
        }
        .admin-info { display: flex; align-items: center; gap: 10px; }
        .admin-avatar {
          width: 34px; height: 34px; border-radius: 50%;
          background: #c8a96e; color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; font-weight: 700; flex-shrink: 0;
        }
        .admin-name { font-size: 13px; color: #fff; font-weight: 500; }
        .admin-role { font-size: 11px; color: #666; }
        .logout-btn {
          display: flex; align-items: center; gap: 8px;
          font-size: 12px; color: #666; background: none; border: none;
          cursor: pointer; padding: 0; font-family: inherit;
          transition: color 0.2s;
        }
        .logout-btn:hover { color: #e74c3c; }

        /* MAIN */
        .admin-main { flex: 1; overflow: auto; }
        .admin-content { padding: 32px; }
      `}</style>
    </>
  );
}
