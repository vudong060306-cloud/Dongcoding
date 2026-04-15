"use client";
import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ProductItem from "@/app/components/ProductItem";

interface SanPham {
  id_sp: number;
  id_dm: number;
  ten_sp: string;
  hinh_anh: string;
  mo_ta: string;
  gia_ban: number;
  gia_goc?: number;
  giam_gia?: number;
}

interface DanhMuc {
  id: string;
  id_dm: number;
  name: string;
}

const SORT_OPTIONS = [
  { label: "Sản phẩm nổi bật", value: "featured" },
  { label: "Giá thấp đến cao", value: "price_asc" },
  { label: "Giá cao đến thấp", value: "price_desc" },
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const formatVND = (n: number) =>
  n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

function ProductPageInner() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search") ?? "";
  const catParam = searchParams.get("cat");
  const [products, setProducts] = useState<SanPham[]>([]);
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDm, setSelectedDm] = useState(0);
  const [priceRange, setPriceRange] = useState(3000000);
  const [sortBy, setSortBy] = useState("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const PER_PAGE = 8;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          fetch('/api/san_pham'),
          fetch('/api/danh_muc'),
        ]);

        if (!productRes.ok || !categoryRes.ok) {
          throw new Error('Không thể kết nối tới server');
        }

        const [productData, categoryData] = await Promise.all([productRes.json(), categoryRes.json()]);
        setProducts(productData);
        setCategories(categoryData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Lỗi không xác định');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (!catParam) {
      setSelectedDm(0);
      return;
    }

    const numeric = Number(catParam);
    if (!Number.isNaN(numeric) && numeric > 0) {
      setSelectedDm(numeric);
      setCurrentPage(1);
      return;
    }

    const matched = categories.find((cat) => slugify(cat.name) === catParam);
    setSelectedDm(matched ? matched.id_dm : 0);
    setCurrentPage(1);
  }, [catParam, categories]);

  const categoryOptions = [{ id_dm: 0, name: 'Tất cả' }, ...categories];

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const catMatch = selectedDm === 0 || p.id_dm === selectedDm;
      const priceMatch = p.gia_ban <= priceRange;
      const searchMatch = !searchQuery ||
        p.ten_sp.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.mo_ta?.toLowerCase().includes(searchQuery.toLowerCase());
      return catMatch && priceMatch && searchMatch;
    });

    if (sortBy === "price_asc") list = [...list].sort((a, b) => a.gia_ban - b.gia_ban);
    else if (sortBy === "price_desc") list = [...list].sort((a, b) => b.gia_ban - a.gia_ban);

    return list;
  }, [products, selectedDm, priceRange, sortBy, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  return (
    <>
      <div className="breadcrumb-bar">
        <div className="container">
          <Link href="/">Trang chủ</Link>
          <span> / </span>
          <span>Sản phẩm</span>
        </div>
      </div>

      <div className="container page-layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <h3 className="sidebar-title">Bộ lọc</h3>

          <div className="filter-section">
            <div className="filter-heading">
              <span>Danh mục sản phẩm</span>
              <span>−</span>
            </div>
            <ul className="cat-list">
              {categoryOptions.map((cat) => (
                <li key={cat.id_dm}>
                  <button
                    className={`cat-btn ${selectedDm === cat.id_dm ? "active" : ""}`}
                    onClick={() => { setSelectedDm(cat.id_dm); setCurrentPage(1); }}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="filter-section">
            <div className="filter-heading">
              <span>Khoảng giá</span>
              <span>−</span>
            </div>
            <div className="price-display">
              <span>đ0</span>
              <span>{formatVND(priceRange)}đ</span>
            </div>
            <input
              type="range" min={0} max={3000000} step={50000}
              value={priceRange}
              onChange={(e) => { setPriceRange(Number(e.target.value)); setCurrentPage(1); }}
              className="price-slider"
            />
            <div className="price-minmax">
              <span>đ0</span><span>3,000,000đ</span>
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <div className="product-main">
          <div className="product-header">
            <div>
              <h1 className="product-page-title">Sản phẩm</h1>
              <p className="product-count">
                {filtered.length} sản phẩm
                {searchQuery && <span className="search-tag"> · Kết quả cho: <strong>"{searchQuery}"</strong></span>}
              </p>
            </div>
            <div className="sort-row">
              <span className="sort-label">Sắp xếp theo</span>
              <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="products-grid">
            {loading ? (
              <div className="state-msg">Đang tải sản phẩm...</div>
            ) : error ? (
              <div className="state-msg error-msg">
                Lỗi: {error}<br/>
                <small>Hãy chắc chắn Next.js server đang chạy và API nội bộ hoạt động.</small>
              </div>
            ) : paginated.length === 0 ? (
              <div className="state-msg">Không tìm thấy sản phẩm nào.</div>
            ) : (
              paginated.map((p, index) => (
          <Link key={`${p.id_sp}-${index}`} href={`/product/${p.id_sp}`} className="product-link">
                  <ProductItem
                    name={p.ten_sp}
                    price={p.gia_ban}
                    originalPrice={p.gia_goc}
                    image={p.hinh_anh}  
                    badge={p.giam_gia ? `−${p.giam_gia}%` : undefined}
                    onAdd={() => {}}
                  />
                </Link>
              ))
            )}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  className={`page-btn ${currentPage === page ? "active" : ""}`}
                  onClick={() => setCurrentPage(page)}
                >{page}</button>
              ))}
              <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>›</button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .search-tag { color: #c8a96e; font-size: 12px; }
        .breadcrumb-bar {
          background: #f5f5f5; border-bottom: 1px solid #e8e8e8;
          padding: 10px 0; font-size: 13px; color: #888;
        }
        .breadcrumb-bar a { color: #888; text-decoration: none; }
        .breadcrumb-bar a:hover { color: #0a0a0a; }
        .container { max-width: 1300px; margin: 0 auto; padding: 0 24px; }
        .page-layout {
          display: grid; grid-template-columns: 220px 1fr;
          gap: 40px; padding-top: 32px; padding-bottom: 60px; align-items: start;
        }
        .sidebar { position: sticky; top: 80px; }
        .sidebar-title { font-size: 16px; font-weight: 700; color: #0a0a0a; margin-bottom: 20px; }
        .filter-section { border-top: 1px solid #e8e8e8; padding: 16px 0; }
        .filter-heading {
          display: flex; justify-content: space-between;
          font-size: 13px; font-weight: 600; color: #0a0a0a;
          margin-bottom: 12px; cursor: pointer;
        }
        .cat-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 4px; }
        .cat-btn {
          background: none; border: none; font-size: 13px; color: #555;
          text-align: left; padding: 5px 0; cursor: pointer; width: 100%;
          transition: color 0.2s; font-family: inherit;
        }
        .cat-btn:hover { color: #0a0a0a; }
        .cat-btn.active { color: #0a0a0a; font-weight: 600; }
        .price-display { display: flex; justify-content: space-between; font-size: 12px; color: #555; margin-bottom: 8px; }
        .price-slider { width: 100%; accent-color: #0a0a0a; cursor: pointer; }
        .price-minmax { display: flex; justify-content: space-between; font-size: 11px; color: #aaa; margin-top: 4px; }
        .product-header {
          display: flex; align-items: flex-end; justify-content: space-between;
          margin-bottom: 28px; flex-wrap: wrap; gap: 12px;
        }
        .product-page-title { font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 400; color: #0a0a0a; }
        .product-count { font-size: 13px; color: #888; }
        .sort-row { display: flex; align-items: center; gap: 10px; }
        .sort-label { font-size: 13px; color: #555; white-space: nowrap; }
        .sort-select {
          border: 1px solid #e8e8e8; padding: 7px 12px; font-size: 13px;
          color: #0a0a0a; background: #fff; outline: none; cursor: pointer;
          font-family: inherit; min-width: 180px;
        }
        .products-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
        .product-link { text-decoration: none; color: inherit; display: block; }
        .state-msg { grid-column: 1/-1; padding: 40px; text-align: center; color: #888; font-size: 14px; }
        .error-msg { color: #c8302a; }
        .error-msg code { background: #f5f5f5; padding: 2px 6px; font-size: 12px; }
        .pagination { display: flex; justify-content: center; gap: 6px; margin-top: 48px; }
        .page-btn {
          width: 36px; height: 36px; border: 1px solid #e8e8e8; background: #fff;
          font-size: 13px; color: #0a0a0a; cursor: pointer; transition: all 0.2s;
          font-family: inherit; display: flex; align-items: center; justify-content: center;
        }
        .page-btn:hover:not(:disabled) { border-color: #0a0a0a; }
        .page-btn.active { background: #0a0a0a; color: #fff; border-color: #0a0a0a; }
        .page-btn:disabled { color: #ccc; cursor: default; }
        @media (max-width: 1024px) { .products-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 768px) {
          .page-layout { grid-template-columns: 1fr; }
          .sidebar { position: static; }
          .products-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={<div style={{padding:60,textAlign:'center',color:'#888'}}>Đang tải...</div>}>
      <ProductPageInner />
    </Suspense>
  );
}
