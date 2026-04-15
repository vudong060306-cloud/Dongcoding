'use client';
import { useState } from 'react';

interface ProductItemProps {
  name?: string;
  price?: number;
  originalPrice?: number;
  image?: string;
  badge?: string;
  onAdd?: () => void;
}

export default function ProductItem({
  name = '',
  price = 0,
  originalPrice,
  image,
  badge,
  onAdd = () => {},
}: ProductItemProps) {
  const [hovered, setHovered] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const discount = originalPrice
    ? Math.round((1 - price / originalPrice) * 100)
    : null;

  return (
    <>
      <div
        className="product-card"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Image */}
        <div className="product-img-wrap">
          {image ? (
            <img src={image} alt={name} className="product-img" />
          ) : (
            <div className="product-img-placeholder">
              <span>No Image</span>
            </div>
          )}
          {badge && <span className="badge badge-sale">{badge}</span>}
          {discount && <span className="badge badge-discount">-{discount}%</span>}
          <div className={`product-overlay ${hovered ? 'visible' : ''}`}>
            <button className="btn-cart" onClick={handleAdd}>
              {added ? '✓ Đã thêm' : 'Thêm vào giỏ'}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="product-info">
          <p className="product-name">{name}</p>
          <div className="product-price-row">
            <span className="product-price">{price.toLocaleString()}đ</span>
            {originalPrice && (
              <span className="product-original">{originalPrice.toLocaleString()}đ</span>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .product-card {
          position: relative;
          cursor: pointer;
        }
        .product-img-wrap {
          position: relative;
          overflow: hidden;
          background: var(--gray-100);
          aspect-ratio: 3/4;
        }
        .product-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }
        .product-card:hover .product-img { transform: scale(1.04); }
        .product-img-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gray-400);
          font-size: 13px;
        }
        .badge {
          position: absolute;
          top: 10px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.06em;
          padding: 3px 8px;
          text-transform: uppercase;
        }
        .badge-sale { left: 10px; background: var(--red); color: #fff; }
        .badge-discount { right: 10px; background: var(--accent); color: #fff; }
        .product-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 12px;
          background: linear-gradient(transparent, rgba(0,0,0,0.6));
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        .product-overlay.visible { opacity: 1; }
        .btn-cart {
          width: 100%;
          padding: 9px;
          background: var(--white);
          color: var(--black);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          font-family: var(--font-body);
          transition: background 0.2s, color 0.2s;
        }
        .btn-cart:hover { background: var(--accent); color: var(--white); }
        .product-info {
          padding: 10px 2px 4px;
        }
        .product-name {
          font-size: 13px;
          color: var(--black);
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .product-price-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .product-price {
          font-size: 14px;
          font-weight: 600;
          color: var(--red);
        }
        .product-original {
          font-size: 12px;
          color: var(--gray-400);
          text-decoration: line-through;
        }
      `}</style>
    </>
  );
}
