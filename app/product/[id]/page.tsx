'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/app/components/CartContext';

const API = '/api';

interface SanPham {
  id: string;
  id_sp: number;
  id_dm: number;
  ten_sp: string;
  hinh_anh: string;
  mo_ta: string;
  gia_ban: number;
  gia_goc?: number;
  giam_gia?: number;
}

interface ChiTietSP {
  id: string;
  id_chitietsp: number;
  id_sp: number;
  size: string;
  gia_ban: number;
  so_luong_kho?: number;
  mau_sac?: string;
}

interface Review {
  id: number;
  id_user: number;
  userName: string;
  id_donhang?: number;
  id_sp: number;
  rating: number;
  content: string;
  images: string[];
  video: string;
  created_at: string;
  status: string;
}

export default function ProductDetail() {
  const params = useParams();
  const id_sp = Array.isArray(params?.id) ? params?.id[0] : params?.id;
  const { addItem } = useCart();

  const [product, setProduct] = useState<SanPham | null>(null);
  const [variants, setVariants] = useState<ChiTietSP[]>([]);
  const [related, setRelated] = useState<SanPham[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  useEffect(() => {
    if (!id_sp) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const [spRes, varRes] = await Promise.all([
          fetch(`${API}/san_pham?id_sp=${id_sp}`),
          fetch(`${API}/chi_tiet_sp?id_sp=${id_sp}`),
        ]);
        const spData = await spRes.json();
        const varData = await varRes.json();

        if (!spData || spData.length === 0) {
          setError('Không tìm thấy sản phẩm');
          return;
        }

        const sp: SanPham = spData[0];
        setProduct(sp);
        setVariants(varData);

        // Chọn mặc định size & màu đầu tiên
        if (varData.length > 0) {
          setSelectedSize(varData[0].size || '');
          setSelectedColor(varData[0].mau_sac || '');
        }

        // Sản phẩm liên quan cùng danh mục
        const relRes = await fetch(`${API}/san_pham?id_dm=${sp.id_dm}`);
        const relData = await relRes.json();
        setRelated(relData.filter((p: SanPham) => p.id_sp !== sp.id_sp).slice(0, 4));
      } catch {
        setError('Lỗi kết nối server');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id_sp]);

  useEffect(() => {
    if (!id_sp) return;
    const getReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError(null);
        const res = await fetch(`/api/reviews?id_sp=${encodeURIComponent(id_sp)}&status=active`);
        if (!res.ok) throw new Error('Không lấy được đánh giá');
        const data: Review[] = await res.json();
        setReviews(data);
      } catch (error) {
        console.error(error);
        setReviewsError('Không thể tải đánh giá');
      } finally {
        setReviewsLoading(false);
      }
    };
    getReviews();
  }, [id_sp]);

  const sizes = [...new Set(variants.map(v => v.size))];
  const colors = [...new Set(variants.filter(v => v.mau_sac).map(v => v.mau_sac as string))];

  const selectedVariant = variants.find(
    v => v.size === selectedSize && (colors.length === 0 || v.mau_sac === selectedColor)
  ) || variants[0];

  const stock = selectedVariant?.so_luong_kho ?? 0;
  const inStock = stock > 0;

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      id: product.id,
      name: product.ten_sp,
      price: product.gia_ban,
      originalPrice: product.gia_goc,
      image: product.hinh_anh,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return (
    <div className="detail-loading">
      <div className="loading-spinner" />
      <p>Đang tải sản phẩm...</p>
    </div>
  );

  if (error || !product) return (
    <div className="detail-error">
      <p>{error || 'Không tìm thấy sản phẩm'}</p>
      <Link href="/product" className="back-link">← Quay lại danh sách</Link>
    </div>
  );

  const discount = product.gia_goc
    ? Math.round((1 - product.gia_ban / product.gia_goc) * 100)
    : null;

  return (
    <>
      {/* BREADCRUMB */}
      <div className="breadcrumb-bar">
        <div className="container">
          <Link href="/">Trang chủ</Link>
          <span> / </span>
          <Link href="/product">Sản phẩm</Link>
          <span> / </span>
          <span>{product.ten_sp}</span>
        </div>
      </div>

      {/* MAIN DETAIL */}
      <div className="container detail-layout">

        {/* LEFT: Image */}
        <div className="detail-image-wrap">
          {product.giam_gia && (
            <div className="img-badge">−{product.giam_gia}%</div>
          )}
          <img
            src={product.hinh_anh}
            alt={product.ten_sp}
            className="detail-image"
          />
        </div>

        {/* RIGHT: Info */}
        <div className="detail-info">
          <p className="detail-category">
            {product.id_dm === 1 ? 'Áo nam' : product.id_dm === 2 ? 'Quần nam' : 'Phụ kiện'}
          </p>
          <h1 className="detail-name">{product.ten_sp}</h1>

          {/* Price */}
          <div className="detail-price-row">
            <span className="detail-price">{product.gia_ban.toLocaleString('vi-VN')}đ</span>
            {product.gia_goc && (
              <>
                <span className="detail-original">{product.gia_goc.toLocaleString('vi-VN')}đ</span>
                <span className="detail-discount-tag">−{discount}%</span>
              </>
            )}
          </div>

          {/* Stock */}
          <div className={`stock-badge ${inStock ? 'in-stock' : 'out-stock'}`}>
            <span className="stock-dot" />
            {inStock ? `Còn hàng (${stock} sản phẩm)` : 'Hết hàng'}
          </div>

          <div className="divider" />

          {/* Colors */}
          {colors.length > 0 && (
            <div className="option-group">
              <p className="option-label">Màu sắc: <strong>{selectedColor}</strong></p>
              <div className="option-row">
                {colors.map(c => (
                  <button
                    key={c}
                    className={`color-btn ${selectedColor === c ? 'active' : ''}`}
                    onClick={() => setSelectedColor(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {sizes.length > 0 && (
            <div className="option-group">
              <p className="option-label">Kích thước: <strong>{selectedSize}</strong></p>
              <div className="option-row">
                {sizes.map(s => {
                  const v = variants.find(v => v.size === s);
                  const outOfStock = v?.so_luong_kho === 0;
                  return (
                    <button
                      key={s}
                      className={`size-btn ${selectedSize === s ? 'active' : ''} ${outOfStock ? 'disabled' : ''}`}
                      onClick={() => !outOfStock && setSelectedSize(s)}
                      disabled={outOfStock}
                      title={outOfStock ? 'Hết hàng' : ''}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="option-group">
            <p className="option-label">Số lượng</p>
            <div className="qty-control">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} aria-label="Giảm">−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(q => Math.min(stock || 99, q + 1))} aria-label="Tăng">+</button>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="cta-group">
            <button
              className={`btn-add ${added ? 'added' : ''}`}
              onClick={handleAddToCart}
              disabled={!inStock}
            >
              {added ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Đã thêm vào giỏ!
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 01-8 0"/>
                  </svg>
                  {inStock ? 'Thêm vào giỏ hàng' : 'Hết hàng'}
                </>
              )}
            </button>
            <Link href="/checkout" className="btn-buy">Mua ngay</Link>
          </div>

          <div className="divider" />

          {/* Description */}
          <div className="detail-desc">
            <p className="desc-title">Mô tả sản phẩm</p>
            <p className="desc-text">{product.mo_ta}</p>
          </div>

          <div className="review-summary">
            <div className="review-summary-header">
              <div>
                <p className="review-summary-title">Đánh giá sản phẩm</p>
                <p className="review-summary-count">
                  {reviewsLoading ? 'Đang tải đánh giá...' : reviews.length > 0 ? `${reviews.length} đánh giá` : 'Chưa có đánh giá nào'}
                </p>
              </div>
              {reviews.length > 0 && (
                <div className="review-score">
                  <strong>{(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)}</strong>
                  <span>/5</span>
                </div>
              )}
            </div>
            {reviewsError && <p className="review-error">{reviewsError}</p>}
          </div>

          {reviews.length > 0 && (
            <div className="review-list">
              {reviews.map(review => (
                <div key={review.id} className="review-card">
                  <div className="review-card-top">
                    <div>
                      <p className="review-author">{review.userName}</p>
                      <p className="review-date">{new Date(review.created_at).toLocaleDateString('vi-VN')}</p>
                    </div>
                    <div className="review-stars">
                      {Array.from({ length: 5 }, (_, idx) => (
                        <span key={idx} className={idx < review.rating ? 'star active' : 'star'}>★</span>
                      ))}
                    </div>
                  </div>
                  <p className="review-content">{review.content}</p>
                  {review.images.length > 0 && (
                    <div className="review-media">
                      {review.images.map((src, idx) => (
                        <img key={idx} src={src} alt={`Review image ${idx + 1}`} />
                      ))}
                    </div>
                  )}
                  {review.video && (
                    <div className="review-media video">
                      <video controls src={review.video} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Policies */}
          <div className="policies">
            {[
              { icon: 'M5 12h14M12 5l7 7-7 7', text: 'Miễn phí vận chuyển đơn từ 500.000đ' },
              { icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15', text: 'Đổi trả trong 30 ngày' },
              { icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', text: 'Bảo hành chính hãng' },
            ].map((p, i) => (
              <div key={i} className="policy-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c8a96e" strokeWidth="1.8">
                  <path d={p.icon} strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>{p.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RELATED PRODUCTS */}
      {related.length > 0 && (
        <div className="related-section">
          <div className="container">
            <h2 className="related-title">Sản phẩm liên quan</h2>
            <div className="related-grid">
              {related.map(p => (
                <Link key={p.id} href={`/product/${p.id_sp}`} className="related-card">
                  <div className="related-img-wrap">
                    <img src={p.hinh_anh} alt={p.ten_sp} className="related-img" />
                    {p.giam_gia && <span className="related-badge">−{p.giam_gia}%</span>}
                  </div>
                  <div className="related-info">
                    <p className="related-name">{p.ten_sp}</p>
                    <div className="related-price-row">
                      <span className="related-price">{p.gia_ban.toLocaleString('vi-VN')}đ</span>
                      {p.gia_goc && <span className="related-original">{p.gia_goc.toLocaleString('vi-VN')}đ</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .breadcrumb-bar {
          background: #f5f5f5; border-bottom: 1px solid #e8e8e8;
          padding: 10px 0; font-size: 12px; color: #888;
        }
        .breadcrumb-bar a { color: #888; text-decoration: none; transition: color 0.2s; }
        .breadcrumb-bar a:hover { color: #0a0a0a; }
        .container { max-width: 1300px; margin: 0 auto; padding: 0 24px; }

        .detail-loading, .detail-error {
          min-height: 50vh; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 16px;
          color: #888; font-size: 14px;
        }
        .loading-spinner {
          width: 36px; height: 36px;
          border: 3px solid #e8e8e8; border-top-color: #0a0a0a;
          border-radius: 50%; animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .back-link { color: #c8a96e; text-decoration: none; font-size: 13px; }

        .detail-layout {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 60px; padding-top: 40px; padding-bottom: 80px; align-items: start;
        }
        .detail-image-wrap {
          position: sticky; top: 80px;
          aspect-ratio: 3/4; overflow: hidden; background: #f5f5f5; position: relative;
        }
        .detail-image { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
        .detail-image-wrap:hover .detail-image { transform: scale(1.04); }
        .img-badge {
          position: absolute; top: 16px; left: 16px; z-index: 1;
          background: #c8302a; color: #fff;
          font-size: 11px; font-weight: 700; letter-spacing: 0.06em; padding: 4px 10px;
        }

        .detail-category {
          font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;
          color: #c8a96e; font-weight: 600; margin-bottom: 10px;
        }
        .detail-name {
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px; font-weight: 500; color: #0a0a0a;
          line-height: 1.25; margin-bottom: 20px;
        }
        .detail-price-row {
          display: flex; align-items: center; gap: 12px; margin-bottom: 14px; flex-wrap: wrap;
        }
        .detail-price { font-size: 26px; font-weight: 700; color: #c8302a; }
        .detail-original { font-size: 16px; color: #aaa; text-decoration: line-through; }
        .detail-discount-tag {
          background: #fff5f5; color: #c8302a;
          font-size: 12px; font-weight: 600; padding: 3px 8px; border: 1px solid #fcc;
        }

        .stock-badge {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 12px; font-weight: 500; padding: 5px 12px;
          border-radius: 20px; margin-bottom: 4px;
        }
        .stock-badge.in-stock { background: #f0fff4; color: #2d7a4f; }
        .stock-badge.out-stock { background: #fff5f5; color: #c8302a; }
        .stock-dot { width: 7px; height: 7px; border-radius: 50%; }
        .in-stock .stock-dot { background: #2d7a4f; }
        .out-stock .stock-dot { background: #c8302a; }

        .divider { border: none; border-top: 1px solid #f0f0f0; margin: 20px 0; }

        .option-group { margin-bottom: 20px; }
        .option-label {
          font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase;
          color: #555; font-weight: 600; margin-bottom: 10px;
        }
        .option-label strong { color: #0a0a0a; }
        .option-row { display: flex; gap: 8px; flex-wrap: wrap; }

        .color-btn {
          padding: 6px 14px; border: 1px solid #e0e0e0;
          background: #fff; font-size: 12px; color: #555;
          cursor: pointer; transition: all 0.2s; font-family: inherit;
        }
        .color-btn:hover { border-color: #0a0a0a; color: #0a0a0a; }
        .color-btn.active { border-color: #0a0a0a; background: #0a0a0a; color: #fff; }

        .size-btn {
          width: 48px; height: 48px; border: 1px solid #e0e0e0;
          background: #fff; font-size: 13px; font-weight: 500; color: #0a0a0a;
          cursor: pointer; transition: all 0.2s; font-family: inherit;
        }
        .size-btn:hover:not(.disabled) { border-color: #0a0a0a; }
        .size-btn.active { border-color: #0a0a0a; background: #0a0a0a; color: #fff; }
        .size-btn.disabled { opacity: 0.35; cursor: not-allowed; text-decoration: line-through; }

        .qty-control { display: inline-flex; align-items: center; border: 1px solid #e0e0e0; }
        .qty-control button {
          width: 44px; height: 44px; background: none; border: none;
          font-size: 18px; color: #555; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.15s, color 0.15s;
        }
        .qty-control button:hover { background: #0a0a0a; color: #fff; }
        .qty-control span {
          width: 52px; text-align: center; font-size: 15px; font-weight: 500;
          border-left: 1px solid #e0e0e0; border-right: 1px solid #e0e0e0; line-height: 44px;
        }

        .cta-group { display: flex; gap: 12px; margin: 24px 0; flex-wrap: wrap; }
        .btn-add {
          flex: 1; min-width: 200px; padding: 15px 24px;
          background: #0a0a0a; color: #fafafa; border: 2px solid #0a0a0a;
          font-size: 12px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
          cursor: pointer; font-family: inherit;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.2s, color 0.2s, border-color 0.2s;
        }
        .btn-add:hover:not(:disabled) { background: transparent; color: #0a0a0a; }
        .btn-add:disabled { opacity: 0.45; cursor: not-allowed; }
        .btn-add.added { background: #2d7a4f; border-color: #2d7a4f; color: #fff; }
        .btn-buy {
          padding: 15px 24px; background: #c8a96e; color: #fff;
          border: 2px solid #c8a96e; text-decoration: none;
          font-size: 12px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s;
        }
        .btn-buy:hover { background: #a8893e; border-color: #a8893e; }

        .detail-desc { margin-bottom: 20px; }
        .desc-title {
          font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase;
          color: #555; font-weight: 600; margin-bottom: 10px;
        }
        .desc-text { font-size: 14px; color: #666; line-height: 1.8; }

        .review-summary {
          margin-bottom: 18px;
          padding: 18px 20px;
          border: 1px solid #e8e8e8;
          background: #fff;
          border-radius: 14px;
        }
        .review-summary-header {
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px; margin-bottom: 10px;
        }
        .review-summary-title {
          margin: 0 0 6px; font-size: 15px; font-weight: 700; color: #0a0a0a;
        }
        .review-summary-count {
          margin: 0; color: #666; font-size: 13px;
        }
        .review-score {
          display: inline-flex; align-items: baseline; gap: 4px;
          font-size: 22px; font-weight: 700; color: #2d7a4f;
        }
        .review-score span { color: #666; font-size: 13px; }
        .review-error { color: #c8302a; font-size: 13px; margin: 0; }

        .review-list { display: grid; gap: 16px; margin-bottom: 20px; }
        .review-card {
          border: 1px solid #e8e8e8; padding: 18px; border-radius: 14px; background: #fff;
        }
        .review-card-top {
          display: flex; justify-content: space-between; gap: 12px; align-items: flex-start;
          margin-bottom: 12px;
        }
        .review-author { margin: 0 0 4px; font-weight: 700; color: #0a0a0a; }
        .review-date { margin: 0; font-size: 12px; color: #888; }
        .review-stars { display: inline-flex; gap: 4px; }
        .review-stars .star { color: #e5e7eb; font-size: 14px; }
        .review-stars .star.active { color: #f59e0b; }
        .review-content { margin: 0 0 12px; color: #333; line-height: 1.7; }
        .review-media { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 8px; }
        .review-media img, .review-media.video video {
          width: 100px; height: 100px; object-fit: cover; border-radius: 10px;
          border: 1px solid #e8e8e8;
        }
        .review-media.video { margin-top: 10px; }

        .policies { display: flex; flex-direction: column; gap: 10px; }
        .policy-item { display: flex; align-items: center; gap: 10px; font-size: 12px; color: #666; }

        .related-section { background: #f9f9f9; border-top: 1px solid #e8e8e8; padding: 60px 0; }
        .related-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 26px; font-weight: 400; color: #0a0a0a; margin-bottom: 32px;
        }
        .related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
        .related-card { text-decoration: none; color: inherit; display: block; }
        .related-img-wrap {
          position: relative; aspect-ratio: 3/4; overflow: hidden;
          background: #f0f0f0; margin-bottom: 10px;
        }
        .related-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; }
        .related-card:hover .related-img { transform: scale(1.04); }
        .related-badge {
          position: absolute; top: 10px; left: 10px;
          background: #c8302a; color: #fff; font-size: 10px; font-weight: 700; padding: 3px 8px;
        }
        .related-name {
          font-size: 13px; color: #0a0a0a; margin-bottom: 4px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .related-price-row { display: flex; align-items: center; gap: 8px; }
        .related-price { font-size: 14px; font-weight: 600; color: #c8302a; }
        .related-original { font-size: 12px; color: #aaa; text-decoration: line-through; }

        @media (max-width: 900px) {
          .detail-layout { grid-template-columns: 1fr; gap: 32px; }
          .related-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .detail-name { font-size: 24px; }
          .cta-group { flex-direction: column; }
          .btn-add, .btn-buy { width: 100%; }
        }
      `}</style>
    </>
  );
}
