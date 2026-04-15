import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { CartProvider } from './components/CartContext';
import CartDrawer from './components/Cartdrawer';
import CartIcon from './components/Carticon';
import { AuthProvider } from './components/Authcontext';
import NavUser from './components/NavUser';
import NavUserIcon from './components/NavUserIcon';
import NavSearch from './components/NavSearch';

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TORANO – Men's Fashion",
  description: "Thời trang nam cao cấp",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <AuthProvider>
          <CartProvider>
            {/* TOP BAR */}
            <div className="topbar">
              <span>Miễn phí vận chuyển cho đơn từ 500.000đ</span>
              <span className="topbar-divider">|</span>
              <span>Hotline: 1800 6868</span>
              <span className="topbar-divider">|</span>
              <NavUser />
            </div>

            {/* NAVBAR */}
            <nav className="navbar-main">
              <div className="nav-container">
                <Link href="/" className="nav-logo">ĐÔNGTIMO</Link>

                <ul className="nav-links">
                  <li><Link href="/">Trang chủ</Link></li>
                  <li className="has-mega">
                    <Link href="/product">Sản phẩm ▾</Link>
                    <div className="mega-menu">
                      <div className="mega-col">
                        <p className="mega-title">Áo</p>
                        <Link href="/product?cat=ao-khoac">Áo khoác</Link>
                        <Link href="/product?cat=ao-polo">Áo polo</Link>
                        <Link href="/product?cat=ao-so-mi">Sơ mi</Link>
                        <Link href="/product?cat=ao-thun">Áo thun</Link>
                      </div>
                      <div className="mega-col">
                        <p className="mega-title">Quần</p>
                        <Link href="/product?cat=quan-tay">Quần tây</Link>
                        <Link href="/product?cat=quan-jeans">Quần jeans</Link>
                        <Link href="/product?cat=quan-short">Quần short</Link>
                      </div>
                      <div className="mega-col">
                        <p className="mega-title">Bộ sưu tập</p>
                        <Link href="/product?cat=do-thu-dong">Đồ thu đông</Link>
                        <Link href="/product?cat=do-cong-so">Đồ công sở</Link>
                        <Link href="/product?cat=do-the-thao">Đồ thể thao</Link>
                      </div>
                    </div>
                  </li>
                  <li><Link href="/about">Về chúng tôi</Link></li>
                  <li><Link href="/contact">Liên hệ</Link></li>
                </ul>

                <div className="nav-actions">
                  <NavSearch />

                  {/* CartIcon thay thế Link cũ — có badge số lượng */}
                  <CartIcon />

                  <NavUserIcon />
                </div>
              </div>
            </nav>

            {/* PAGE CONTENT */}
            <main>{children}</main>

            {/* CART DRAWER — hiện khi thêm sản phẩm */}
            <CartDrawer />

            {/* FOOTER */}
            <footer className="footer">
              <div className="footer-top">
                <div className="footer-brand">
                  <p className="footer-logo">TORANO</p>
                  <p className="footer-tagline">Thời trang nam — Phong cách sống</p>
                  <div className="footer-socials">
                    <a href="#" aria-label="Facebook">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
                      </svg>
                    </a>
                    <a href="#" aria-label="Instagram">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                        <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/>
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                      </svg>
                    </a>
                    <a href="#" aria-label="TikTok">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.25 8.25 0 004.84 1.55V6.79a4.85 4.85 0 01-1.07-.1z"/>
                      </svg>
                    </a>
                  </div>
                </div>
                <div className="footer-col">
                  <p className="footer-heading">Thông tin</p>
                  <Link href="/about">Về Torano</Link>
                  <Link href="/contact">Liên hệ</Link>
                  <Link href="#">Tuyển dụng</Link>
                  <Link href="#">Tin tức</Link>
                </div>
                <div className="footer-col">
                  <p className="footer-heading">Hỗ trợ</p>
                  <Link href="#">Hướng dẫn mua hàng</Link>
                  <Link href="#">Chính sách đổi trả</Link>
                  <Link href="#">Chính sách bảo mật</Link>
                  <Link href="#">Bảo hành sản phẩm</Link>
                </div>
                <div className="footer-col">
                  <p className="footer-heading">Đăng ký nhận tin</p>
                  <p className="footer-sub">Nhận ưu đãi độc quyền và bộ sưu tập mới nhất</p>
                  <div className="footer-form">
                    <input type="email" placeholder="Email của bạn" />
                    <button type="button">Đăng ký</button>
                  </div>
                </div>
              </div>
              <div className="footer-bottom">
                <p>© 2025 TORANO. Bảo lưu mọi quyền.</p>
                <p>Thiết kế tại Việt Nam 🇻🇳</p>
              </div>
            </footer>

          </CartProvider>
        </AuthProvider>

        <style>{`
          /* ===== TOP BAR ===== */
          .topbar {
            background: #0a0a0a;
            color: #fafafa;
            text-align: center;
            font-size: 11.5px;
            letter-spacing: 0.06em;
            padding: 8px 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            flex-wrap: wrap;
          }
          .topbar a { color: #fafafa; text-decoration: none; }
          .topbar a:hover { color: #c8a96e; }
          .topbar-divider { color: #444; }

          /* ===== NAVBAR ===== */
          .navbar-main {
            position: sticky;
            top: 0;
            z-index: 100;
            background: #fafafa;
            border-bottom: 1px solid #e8e8e8;
          }
          .nav-container {
            max-width: 1300px;
            margin: 0 auto;
            padding: 0 24px;
            height: 64px;
            display: flex;
            align-items: center;
            gap: 40px;
          }
          .nav-logo {
            font-family: 'Cormorant Garamond', serif;
            font-size: 26px;
            font-weight: 600;
            letter-spacing: 0.15em;
            color: #0a0a0a;
            flex-shrink: 0;
            text-decoration: none;
          }
          .nav-links {
            display: flex;
            align-items: center;
            gap: 32px;
            flex: 1;
            list-style: none;
            margin: 0;
            padding: 0;
          }
          .nav-links li { position: relative; }
          .nav-links a {
            font-size: 13px;
            font-weight: 500;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            color: #0a0a0a;
            padding: 8px 0;
            text-decoration: none;
            transition: color 0.3s;
          }
          .nav-links a:hover { color: #c8a96e; }

          /* Mega menu */
          .mega-menu {
            position: absolute;
            top: calc(100% + 16px);
            left: -60px;
            background: #fafafa;
            border: 1px solid #e8e8e8;
            box-shadow: 0 12px 40px rgba(0,0,0,0.08);
            display: none;
            grid-template-columns: repeat(3, 160px);
            gap: 32px;
            padding: 24px;
          }
          .has-mega:hover .mega-menu { display: grid; }
          .mega-col { display: flex; flex-direction: column; gap: 8px; }
          .mega-title {
            font-size: 10px;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: #c8a96e;
            font-weight: 600;
            margin-bottom: 4px;
          }
          .mega-col a {
            font-size: 13px;
            color: #555;
            letter-spacing: 0;
            text-transform: none;
            font-weight: 400;
            text-decoration: none;
            transition: color 0.2s;
          }
          .mega-col a:hover { color: #0a0a0a; }

          /* Nav actions */
          .nav-actions {
            display: flex;
            align-items: center;
            gap: 16px;
          }
          .nav-search {
            display: flex;
            align-items: center;
            border-bottom: 1px solid #e8e8e8;
            padding-bottom: 2px;
            gap: 6px;
          }
          .nav-search input {
            border: none;
            outline: none;
            font-size: 12px;
            width: 140px;
            background: transparent;
          }
          .nav-search button {
            color: #999;
            display: flex;
            align-items: center;
            background: none;
            border: none;
            cursor: pointer;
          }
          .nav-search button:hover { color: #0a0a0a; }
          .nav-icon {
            color: #0a0a0a;
            display: flex;
            align-items: center;
            text-decoration: none;
            transition: color 0.2s;
          }
          .nav-icon:hover { color: #c8a96e; }

          /* ===== FOOTER ===== */
          .footer {
            background: #0f0f0f;
            color: #bbb;
            margin-top: 80px;
          }
          .footer-top {
            max-width: 1300px;
            margin: 0 auto;
            padding: 60px 24px 40px;
            display: grid;
            grid-template-columns: 1.4fr 1fr 1fr 1.6fr;
            gap: 48px;
          }
          .footer-logo {
            font-family: 'Cormorant Garamond', serif;
            font-size: 28px;
            color: #fafafa;
            letter-spacing: 0.15em;
            margin-bottom: 8px;
          }
          .footer-tagline {
            font-size: 12px;
            color: #666;
            margin-bottom: 20px;
            letter-spacing: 0.04em;
          }
          .footer-socials { display: flex; gap: 14px; }
          .footer-socials a {
            color: #666;
            transition: color 0.2s;
            display: flex;
            text-decoration: none;
          }
          .footer-socials a:hover { color: #c8a96e; }
          .footer-heading {
            font-size: 10px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #fafafa;
            font-weight: 600;
            margin-bottom: 16px;
          }
          .footer-col { display: flex; flex-direction: column; gap: 10px; }
          .footer-col a {
            font-size: 13px;
            color: #777;
            transition: color 0.2s;
            text-decoration: none;
          }
          .footer-col a:hover { color: #fafafa; }
          .footer-sub {
            font-size: 12px;
            color: #555;
            line-height: 1.7;
            margin-bottom: 12px;
          }
          .footer-form { display: flex; flex-direction: column; gap: 8px; }
          .footer-form input {
            background: #1a1a1a;
            border: 1px solid #2a2a2a;
            color: #fafafa;
            padding: 10px 14px;
            font-size: 13px;
            outline: none;
            transition: border-color 0.2s;
          }
          .footer-form input:focus { border-color: #c8a96e; }
          .footer-form input::placeholder { color: #444; }
          .footer-form button {
            padding: 10px;
            background: #c8a96e;
            color: #fafafa;
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            cursor: pointer;
            border: none;
            transition: background 0.2s;
          }
          .footer-form button:hover { background: #a8893e; }
          .footer-bottom {
            border-top: 1px solid #1a1a1a;
            max-width: 1300px;
            margin: 0 auto;
            padding: 20px 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 12px;
            color: #444;
          }

          /* ===== RESPONSIVE ===== */
          @media (max-width: 1024px) {
            .footer-top { grid-template-columns: 1fr 1fr; }
          }
          @media (max-width: 768px) {
            .nav-links { display: none; }
            .nav-search { display: none; }
            .footer-top { grid-template-columns: 1fr; gap: 32px; }
            .footer-bottom { flex-direction: column; gap: 8px; text-align: center; }
          }
        `}</style>
      </body>
    </html>
  );
}
