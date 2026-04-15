'use client';
import { useState } from 'react';
import { useCart } from './CartContext';

interface AddToCartProps {
  product: {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    image?: string;
  };
  selectedSize?: string;
  selectedColor?: string;
  /** Nếu true, chỉ hiện icon (dùng trên card sản phẩm). Mặc định false = full button */
  compact?: boolean;
}

export default function AddToCart({
  product,
  selectedSize,
  selectedColor,
  compact = false,
}: AddToCartProps) {
  const { addItem } = useCart();
  const [state, setState] = useState<'idle' | 'added'>('idle');

  const handleAdd = () => {
    if (!selectedSize && !compact) {
      // Nếu chưa chọn size và đang ở chế độ full button, cảnh báo
      alert('Vui lòng chọn kích cỡ trước khi thêm vào giỏ hàng');
      return;
    }
    addItem({
      ...product,
      size: selectedSize,
      color: selectedColor,
    });
    setState('added');
    setTimeout(() => setState('idle'), 2000);
  };

  if (compact) {
    return (
      <>
        <button className="atc-compact" onClick={handleAdd} aria-label="Thêm vào giỏ hàng">
          {state === 'added' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
          )}
        </button>
        <style jsx>{`
          .atc-compact {
            width: 100%;
            padding: 9px;
            background: ${state === 'added' ? '#2d7a4f' : '#fff'};
            color: ${state === 'added' ? '#fff' : '#0a0a0a'};
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 0.25s, color 0.25s;
          }
          .atc-compact:hover {
            background: ${state === 'added' ? '#2d7a4f' : '#c8a96e'};
            color: #fff;
          }
        `}</style>
      </>
    );
  }

  return (
    <>
      <button
        className={`atc-full ${state}`}
        onClick={handleAdd}
        disabled={state === 'added'}
      >
        <span className="atc-text">
          {state === 'added' ? (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: 8 }}>
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Đã thêm vào giỏ
            </>
          ) : (
            'Thêm vào giỏ hàng'
          )}
        </span>
      </button>
      <style jsx>{`
        .atc-full {
          width: 100%;
          padding: 14px 24px;
          background: #0a0a0a;
          color: #fafafa;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          border: 2px solid #0a0a0a;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.25s, color 0.25s, border-color 0.25s;
        }
        .atc-full:hover:not(:disabled) {
          background: transparent;
          color: #0a0a0a;
        }
        .atc-full.added {
          background: #2d7a4f;
          border-color: #2d7a4f;
          color: #fff;
          cursor: default;
        }
        .atc-text {
          display: flex;
          align-items: center;
        }
      `}</style>
    </>
  );
}
