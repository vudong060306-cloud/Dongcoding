'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Review {
  id: number;
  id_user: number;
  userName: string;
  id_donhang?: number | null;
  id_sp: number;
  rating: number;
  content: string;
  images: string[];
  video: string;
  created_at: string;
  status: string;
}

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/reviews');
      if (!res.ok) throw new Error('Không tải được đánh giá');
      const data: Review[] = await res.json();
      setReviews(data.filter(review => review.status !== 'deleted'));
    } catch (err) {
      console.error(err);
      setError('Lấy danh sách đánh giá thất bại');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReviews(); }, []);

  const removeReview = async (id: number) => {
    setDeletingId(id);
    setMsg(null);
    try {
      const res = await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Xóa không thành công');
      setReviews(current => current.filter(r => r.id !== id));
      setMsg({ type: 'ok', text: `Review #${id} đã bị xóa.` });
    } catch (err) {
      console.error(err);
      setMsg({ type: 'err', text: 'Xóa review thất bại. Thử lại.' });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="admin-review-page">
      <div className="review-header">
        <div>
          <h1>Quản lý đánh giá</h1>
          <p>Review hiển thị ngay trên trang sản phẩm. Nếu phát hiện đánh giá ác ý, admin có thể xóa.</p>
        </div>
        <Link href="/admin" className="back-link">← Quay về Dashboard</Link>
      </div>

      {msg && (
        <div className={`message ${msg.type === 'ok' ? 'message-ok' : 'message-err'}`}>{msg.text}</div>
      )}

      {loading ? (
        <div className="loading-box">Đang tải đánh giá...</div>
      ) : error ? (
        <div className="error-box">{error}</div>
      ) : reviews.length === 0 ? (
        <div className="empty-box">Chưa có đánh giá nào.</div>
      ) : (
        <div className="review-table-wrap">
          <table className="review-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Sản phẩm</th>
                <th>Khách hàng</th>
                <th>Điểm</th>
                <th>Nội dung</th>
                <th>Ngày</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map(review => (
                <tr key={review.id}>
                  <td>#{review.id}</td>
                  <td><Link href={`/product/${review.id_sp}`} className="small-link">SP {review.id_sp}</Link></td>
                  <td>{review.userName}</td>
                  <td>{review.rating} ★</td>
                  <td className="review-content-cell">{review.content}</td>
                  <td>{new Date(review.created_at).toLocaleDateString('vi-VN')}</td>
                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => removeReview(review.id)}
                      disabled={deletingId === review.id}
                    >
                      {deletingId === review.id ? 'Đang xóa...' : 'Xóa'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        .admin-review-page { max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px; }
        .review-header { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 12px; }
        .review-header h1 { margin: 0; font-size: 24px; color: #0a0a0a; }
        .review-header p { margin: 8px 0 0; color: #555; line-height: 1.6; max-width: 720px; }
        .back-link { color: #0a0a0a; text-decoration: none; font-size: 13px; }
        .message { padding: 14px 18px; border-radius: 12px; font-size: 13px; }
        .message-ok { background: #f0fff4; border: 1px solid #9ae6b4; color: #2d7a4f; }
        .message-err { background: #fff5f5; border: 1px solid #fcc; color: #c8302a; }
        .loading-box, .error-box, .empty-box { padding: 24px 20px; border: 1px solid #e8e8e8; background: #fff; border-radius: 14px; color: #666; }
        .review-table-wrap { overflow-x: auto; }
        .review-table { width: 100%; border-collapse: collapse; background: #fff; }
        .review-table th, .review-table td { padding: 14px 16px; text-align: left; border-bottom: 1px solid #f0f0f0; font-size: 13px; }
        .review-table th { background: #fafafa; color: #555; font-weight: 700; }
        .review-table tbody tr:hover { background: #fbfbfb; }
        .review-content-cell { max-width: 320px; white-space: normal; word-break: break-word; }
        .small-link { color: #2563eb; text-decoration: none; }
        .small-link:hover { text-decoration: underline; }
        .delete-btn { padding: 8px 14px; border: 1px solid #c8302a; background: #fff5f5; color: #c8302a; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 12px; }
        .delete-btn:disabled { opacity: 0.65; cursor: not-allowed; }
      `}</style>
    </div>
  );
}
