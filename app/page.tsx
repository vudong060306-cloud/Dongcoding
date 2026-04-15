"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/app/components/Button";
import ProductItem from "@/app/components/ProductItem";

const API = '/api';

interface Product {
  id_sp: number;
  id_dm: number;
  ten_sp: string;
  hinh_anh: string;
  mo_ta: string;
  gia_ban: number;
  gia_goc?: number;
  giam_gia?: number;
  id?: string;
}

interface DanhMuc {
  id: string;
  id_dm: number;
  name: string;
}

const OUTFITS = [
  { label: "Outfit Casual", desc: "Phong cách thoải mái hằng ngày", image: "/images/bosuutap1.png" },
  { label: "Outfit Nâng Cấp", desc: "Thanh lịch cho mọi dịp", image: "/images/bosuutap2.png" },
  { label: "Outfit Công Sở", desc: "Chuyên nghiệp và hiện đại", image: "/images/bosuutap3.png" },
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [activeCategory, setActiveCategory] = useState("all");
  const [heroSlide, setHeroSlide] = useState(0);
  const [voucherInput, setVoucherInput] = useState('');
  const [homeVouchers, setHomeVouchers] = useState<any[]>([]);
  const [voucherError, setVoucherError] = useState('');

  const [categories, setCategories] = useState<DanhMuc[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoryRes, productRes] = await Promise.all([
          fetch(`${API}/danh_muc`),
          fetch(`${API}/san_pham`),
        ]);

        if (!categoryRes.ok || !productRes.ok) {
          throw new Error('Không thể kết nối tới server');
        }

        const [categoryData, productData] = await Promise.all([categoryRes.json(), productRes.json()]);
        setCategories(categoryData);
        setProducts(productData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Lỗi không xác định');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const fetchVouchers = async () => {
      try {
        const response = await fetch(`${API}/vouchers?status=active`);
        if (!response.ok) throw new Error('Failed to fetch vouchers');
        const data = await response.json();
        setHomeVouchers(Array.isArray(data) ? data.filter((v: any) => v.status === 'active') : []);
      } catch {
        setHomeVouchers([]);
      }
    };

    fetchVouchers();
  }, []);

  const handleAddToCart = () => setCartCount((c) => c + 1);

  const handleUseVoucher = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      setVoucherError('Vui lòng nhập mã voucher');
      return;
    }

    router.push(`/cart?voucher=${normalized}`);
  };

  const activeCategoryId =
    activeCategory === "all"
      ? 0
      : categories.find((cat) => slugify(cat.name) === activeCategory)?.id_dm ?? 0;

  const filtered =
    activeCategoryId === 0
      ? products
      : products.filter((p) => p.id_dm === activeCategoryId);

  return (
    <>
      {/* CART BADGE (floating) */}
      {cartCount > 0 && (
        <div className="cart-float">
          <span>🛒 {cartCount}</span>
        </div>
      )}

      {/* ===== HERO BANNER ===== */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">Bộ sưu tập Thu Đông 2025</p>
          <h1 className="hero-title">
            Back<br /><em>In Form</em>
          </h1>
          <p className="hero-sub">
            Phong cách đỉnh cao — Tự tin mỗi ngày
          </p>
          <div className="hero-cta">
            <Link href="/product">
              <Button label="Khám phá ngay" variant="primary" size="lg" />
            </Link>
            <Link href="/product?cat=sale">
              <Button label="Xem khuyến mãi" variant="outline" size="lg" />
            </Link>
          </div>
        </div>
        <div className="hero-img-side">
          {/* Decorative geometric shapes */}
          <div className="hero-shape hero-shape-1" />
          <div className="hero-shape hero-shape-2" />
          <div className="hero-mock-img">
            <img src="/images/banner3.jpg" alt="Banner Hero" style={{width: '280px', height: '400px', objectFit: 'cover', borderRadius: '12px'}} />
          </div>
        </div>
      </section>

      <section className="section section-voucher">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Mã giảm giá HOT</h2>
            <p className="section-sub">Dùng mã ngay để tiết kiệm khi thanh toán</p>
          </div>

          <div className="voucher-panel">
            <div className="voucher-card-list">
              {homeVouchers.length > 0 ? (
                homeVouchers.slice(0, 3).map((voucher) => (
                  <div key={voucher.id} className="voucher-card">
                    <div>
                      <p className="voucher-code">{voucher.code}</p>
                      <p className="voucher-desc">{voucher.description || (voucher.type === 'percent' ? `Giảm ${voucher.value}%` : `Giảm ${Number(voucher.value).toLocaleString()}đ`)}</p>
                    </div>
                    <button className="voucher-btn" onClick={() => handleUseVoucher(voucher.code)}>
                      Dùng mã
                    </button>
                  </div>
                ))
              ) : (
                <div className="voucher-empty">Không có voucher nào đang hoạt động</div>
              )}
            </div>

            <div className="voucher-form">
              <p className="voucher-form-title">Bạn đã có mã giảm giá?</p>
              <div className="voucher-input-row">
                <input
                  value={voucherInput}
                  onChange={(e) => { setVoucherInput(e.target.value.toUpperCase()); setVoucherError(''); }}
                  placeholder="Nhập mã voucher"
                />
                <button onClick={() => handleUseVoucher(voucherInput)}>Áp dụng</button>
              </div>
              {voucherError && <p className="voucher-error">{voucherError}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* ===== DANH MỤC SẢN PHẨM ===== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Danh Mục Sản Phẩm</h2>
          </div>
          <div className="categories-grid">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/product?cat=${slugify(cat.name)}`}
                className="cat-card"
              >
                <div className="cat-icon">🛍️</div>
                <p className="cat-label">{cat.name}</p>
                <span className="cat-arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SẢN PHẨM KHUYẾN MÃI ===== */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-title-row">
              <span className="section-tag">★</span>
              <h2 className="section-title">Sản Phẩm Khuyến Mãi</h2>
            </div>
            <Link href="/product?cat=sale" className="section-link">Xem tất cả →</Link>
          </div>

          {/* Filter tabs */}
          <div className="filter-tabs">
            {[{ key: 'all', label: 'Tất cả' }, ...categories.map((cat) => ({ key: slugify(cat.name), label: cat.name }))].map((tab) => (
              <button
                key={tab.key}
                className={`filter-tab ${activeCategory === tab.key ? "active" : ""}`}
                onClick={() => setActiveCategory(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="products-grid">
            {loading ? (
              <div className="loading">Đang tải sản phẩm...</div>
            ) : error ? (
              <div className="error">Lỗi: {error}</div>
            ) : (
              filtered.map((p) => (
                <ProductItem
                  key={p.id_sp}
                  name={p.ten_sp}
                  price={p.gia_ban}
                  originalPrice={p.gia_goc}
                  badge={p.giam_gia ? `−${p.giam_gia}%` : undefined}
                  image={p.hinh_anh}
                  onAdd={handleAddToCart}
                />
              ))
            )}
          </div>
        </div>
      </section>

      {/* ===== BANNER GIỮA TRANG ===== */}
      <section className="banner-mid">
        <div className="banner-mid-content">
          <img src="/images/bannerms1.jpg" alt="Banner giữa trang" style={{width: '100%', maxWidth: 900, borderRadius: 16, marginBottom: 32}} />
          <p className="banner-mid-sub">Torano Fall / Winter 2025</p>
          <h2 className="banner-mid-title">Định nghĩa lại<br />phong cách nam</h2>
          <Link href="/product">
            <Button label="Khám phá bộ sưu tập" variant="accent" size="lg" />
          </Link>
        </div>
      </section>

      {/* ===== OUTFIT OF THE DAY ===== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Outfit of The Day</h2>
            <Link href="/product" className="section-link">Xem thêm →</Link>
          </div>
          <div className="outfit-grid">
            {OUTFITS.map((o) => (
              <div key={o.label} className="outfit-card">
                <div className="outfit-img-placeholder" style={{ position: 'relative', overflow: 'hidden' }}>
                  <img src={o.image} alt={o.label} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }} />
                  <div className="outfit-overlay" style={{ position: 'relative', zIndex: 2 }}>
                    <p className="outfit-label">{o.label}</p>
                    <p className="outfit-desc">{o.desc}</p>
                    <Button label="Mua ngay" variant="outline" size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SẢN PHẨM NỔI BẬT ===== */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Sản Phẩm Nổi Bật</h2>
            <Link href="/product" className="section-link">Xem tất cả →</Link>
          </div>
          <div className="products-grid">
            {loading ? (
              <div className="loading">Đang tải sản phẩm...</div>
            ) : error ? (
              <div className="error">Lỗi: {error}</div>
            ) : (
              products.slice(0, 8).map((p) => (
                <ProductItem
                  key={p.id_sp}
                  name={p.ten_sp}
                  price={p.gia_ban}
                  originalPrice={p.gia_goc}
                  badge={p.giam_gia ? `−${p.giam_gia}%` : undefined}
                  image={p.hinh_anh}
                  onAdd={handleAddToCart}
                />
              ))
            )}
          </div>
        </div>
      </section>

      {/* ===== USP BAR ===== */}
      <section className="usp-bar">
        <div className="container usp-grid">
          {[
            { icon: "🚚", title: "Miễn phí vận chuyển", desc: "Đơn từ 500.000đ" },
            { icon: "🔄", title: "Đổi trả 30 ngày", desc: "Không cần lý do" },
            { icon: "🛡️", title: "Bảo hành chính hãng", desc: "Cam kết chất lượng" },
            { icon: "💳", title: "Thanh toán an toàn", desc: "Mã hoá SSL 256-bit" },
          ].map((u) => (
            <div key={u.title} className="usp-item">
              <span className="usp-icon">{u.icon}</span>
              <div>
                <p className="usp-title">{u.title}</p>
                <p className="usp-desc">{u.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <style jsx>{`
        /* ===== CART FLOAT ===== */
        .cart-float {
          position: fixed;
          bottom: 24px;
          right: 24px;
          background: var(--black);
          color: var(--white);
          padding: 10px 18px;
          border-radius: 40px;
          font-size: 14px;
          font-weight: 600;
          z-index: 999;
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
          animation: popIn 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }
        @keyframes popIn {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        /* ===== HERO ===== */
        .hero {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 560px;
          background: var(--cream);
          overflow: hidden;
        }
        .hero-content {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 60px 80px 80px;
          max-width: 600px;
        }
        .hero-eyebrow {
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--accent);
          font-weight: 600;
          margin-bottom: 16px;
        }
        .hero-title {
          font-family: var(--font-display);
          font-size: clamp(52px, 6vw, 80px);
          font-weight: 300;
          line-height: 1.05;
          color: var(--black);
          margin-bottom: 20px;
        }
        .hero-title em {
          font-style: italic;
          color: var(--accent);
        }
        .hero-sub {
          font-size: 15px;
          color: var(--gray-600);
          margin-bottom: 36px;
          line-height: 1.7;
        }
        .hero-cta {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        .hero-img-side {
          position: relative;
          background: linear-gradient(135deg, #e8e0d5 0%, #d4c9bc 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .hero-shape {
          position: absolute;
          border-radius: 50%;
        }
        .hero-shape-1 {
          width: 400px; height: 400px;
          background: rgba(200, 169, 110, 0.15);
          top: -100px; right: -100px;
        }
        .hero-shape-2 {
          width: 250px; height: 250px;
          background: rgba(200, 169, 110, 0.1);
          bottom: -60px; left: 40px;
        }
        .hero-mock-img {
          position: relative;
          z-index: 2;
        }
        .hero-model-placeholder {
          width: 280px;
          height: 400px;
          background: rgba(255,255,255,0.3);
          backdrop-filter: blur(4px);
          border: 1px solid rgba(255,255,255,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
        }
        .hero-model-text {
          font-family: var(--font-display);
          font-size: 22px;
          color: var(--black);
          line-height: 1.6;
          letter-spacing: 0.08em;
          opacity: 0.6;
        }

        /* ===== SECTIONS ===== */
        .section { padding: 72px 0; }
        .section-alt { background: var(--gray-100); }
        .container {
          max-width: 1300px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 40px;
        }
        .section-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .section-tag {
          color: var(--accent);
          font-size: 20px;
        }
        .section-title {
          font-family: var(--font-display);
          font-size: 32px;
          font-weight: 400;
          color: var(--black);
        }
        .section-link {
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.06em;
          color: var(--black);
          border-bottom: 1px solid var(--black);
          padding-bottom: 2px;
          transition: color 0.2s, border-color 0.2s;
          white-space: nowrap;
        }
        .section-link:hover { color: var(--accent); border-color: var(--accent); }

        /* ===== CATEGORIES ===== */
        .categories-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .cat-card {
          background: var(--white);
          border: 1px solid var(--gray-200);
          padding: 32px 24px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .cat-card:hover {
          border-color: var(--accent);
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
        }
        .cat-icon { font-size: 32px; }
        .cat-label {
          font-size: 15px;
          font-weight: 600;
          color: var(--black);
        }
        .cat-arrow {
          font-size: 18px;
          color: var(--accent);
          transition: transform 0.2s;
        }
        .cat-card:hover .cat-arrow { transform: translateX(4px); }

        /* ===== FILTER TABS ===== */
        .filter-tabs {
          display: flex;
          gap: 4px;
          margin-bottom: 32px;
          border-bottom: 1px solid var(--gray-200);
          padding-bottom: 0;
        }
        .filter-tab {
          padding: 10px 20px;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--gray-400);
          border-bottom: 2px solid transparent;
          margin-bottom: -1px;
          transition: color 0.2s, border-color 0.2s;
          font-family: var(--font-body);
        }
        .filter-tab:hover { color: var(--black); }
        .filter-tab.active {
          color: var(--black);
          border-bottom-color: var(--black);
        }

        /* ===== PRODUCTS GRID ===== */
        .products-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }

        /* ===== BANNER MID ===== */
        .banner-mid {
          background: var(--black);
          padding: 100px 24px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .banner-mid::before {
          content: 'TORANO';
          position: absolute;
          font-family: var(--font-display);
          font-size: 200px;
          color: rgba(255,255,255,0.03);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          white-space: nowrap;
          letter-spacing: 0.1em;
          pointer-events: none;
        }
        .banner-mid-content { position: relative; z-index: 1; }
        .banner-mid-sub {
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--accent);
          font-weight: 600;
          margin-bottom: 16px;
        }
        .banner-mid-title {
          font-family: var(--font-display);
          font-size: clamp(36px, 4vw, 60px);
          font-weight: 300;
          color: var(--white);
          line-height: 1.15;
          margin-bottom: 32px;
        }

        /* ===== OUTFIT GRID ===== */
        .outfit-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        .outfit-card { position: relative; }
        .outfit-img-placeholder {
          background: linear-gradient(135deg, #e0d9d0, #c8c0b5);
          aspect-ratio: 3/4;
          position: relative;
          overflow: hidden;
        }
        .outfit-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 24px;
          background: linear-gradient(transparent, rgba(0,0,0,0.75));
          color: var(--white);
        }
        .outfit-label {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .outfit-desc {
          font-size: 12px;
          color: rgba(255,255,255,0.7);
          margin-bottom: 14px;
        }

        /* ===== USP BAR ===== */
        .usp-bar {
          border-top: 1px solid var(--gray-200);
          border-bottom: 1px solid var(--gray-200);
          padding: 40px 0;
        }
        .usp-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
        }
        .section-voucher { padding: 48px 0; }
        .voucher-panel {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 24px;
          background: #fff;
          border: 1px solid #eee;
          border-radius: 16px;
          padding: 24px;
        }
        .voucher-card-list { display: grid; gap: 14px; }
        .voucher-card {
          display: flex; align-items: center; justify-content: space-between;
          padding: 18px 20px; border-radius: 14px; background: #f9fafb;
          border: 1px solid #f0f0f0;
        }
        .voucher-code {
          display: inline-block; margin-bottom: 6px;
          color: #0a0a0a; font-size: 13px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
        }
        .voucher-desc { font-size: 12px; color: #555; }
        .voucher-btn {
          padding: 10px 16px; border-radius: 999px;
          border: none; background: #0a0a0a; color: #fff;
          cursor: pointer; font-size: 12px; font-weight: 700;
        }
        .voucher-form { display: flex; flex-direction: column; gap: 12px; justify-content: center; }
        .voucher-form-title { font-size: 14px; font-weight: 700; color: #0a0a0a; }
        .voucher-input-row { display: flex; gap: 10px; }
        .voucher-input-row input {
          flex: 1; padding: 14px 16px; border: 1px solid #e0e0e0; border-radius: 12px;
          font-size: 13px; outline: none;
        }
        .voucher-input-row input:focus { border-color: #0a0a0a; }
        .voucher-input-row button {
          padding: 14px 18px; border-radius: 12px; border: none; background: #c8a96e;
          color: #fff; cursor: pointer; font-size: 13px; font-weight: 700;
        }
        .voucher-error { color: #c8302a; font-size: 12px; margin-top: 4px; }
        .voucher-empty { color: #777; font-size: 13px; padding: 18px 20px; background: #fafafa; border-radius: 14px; }
        .usp-item {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .usp-icon { font-size: 28px; flex-shrink: 0; }
        .usp-title {
          font-size: 13px;
          font-weight: 600;
          color: var(--black);
          margin-bottom: 2px;
        }
        .usp-desc { font-size: 12px; color: var(--gray-400); }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 1024px) {
          .products-grid { grid-template-columns: repeat(3, 1fr); }
          .categories-grid { grid-template-columns: repeat(2, 1fr); }
          .usp-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .hero { grid-template-columns: 1fr; }
          .hero-img-side { display: none; }
          .hero-content { padding: 60px 24px; }
          .products-grid { grid-template-columns: repeat(2, 1fr); gap: 16px; }
          .outfit-grid { grid-template-columns: 1fr; }
          .filter-tabs { flex-wrap: wrap; }
          .usp-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .products-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .usp-grid { grid-template-columns: 1fr; }
          .categories-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </>
  );
}
