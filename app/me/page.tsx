'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../components/Authcontext';

interface DonHang {
  id: string;
  id_donhang: number;
  ngay_dat: string;
  tong_tien: number;
  dia_chi_nhan: string;
  trang_thai: string;
  sdt_nhan: string;
  cancel_request?: boolean;
  cancel_note?: string;
  cancel_prev_status?: string;
}

interface ChiTietDonHang {
  id: string;
  id_donhang: number;
  id_sp: number;
  id_chitietsp?: number;
  so_luong: number;
  gia_ban: number;
}

interface SanPham {
  id: string;
  id_sp: number;
  ten_sp: string;
  hinh_anh: string;
}

interface ChiTietSP {
  id: string;
  id_chitietsp: number;
  id_sp: number;
  size?: string;
  mau_sac?: string;
}

interface OrderItemDisplay {
  ten_sp: string;
  hinh_anh: string;
  so_luong: number;
  gia_ban: number;
  size?: string;
  mau_sac?: string;
  id_sp?: number;
}

interface ReviewSelection {
  id_sp: number;
  ten_sp: string;
}

const STATUS_COLOR: Record<string, string> = {
  'Giao hàng thành công': '#2d7a4f',
  'Đã bàn giao cho đơn vị vận chuyển': '#c8a96e',
  'Đã xác nhận / Đang chuẩn bị hàng': '#2563eb',
  'Chờ xác nhận': '#888',
  'Yêu cầu hủy': '#c25a1c',
};

export default function Me() {
  const router = useRouter();
  const { user, loading, logout, updateProfile } = useAuth();

  const [orders, setOrders] = useState<DonHang[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [tab, setTab] = useState<'profile' | 'orders' | 'password'>('profile');

  // Modal chi tiết đơn hàng
  const [selectedOrder, setSelectedOrder] = useState<DonHang | null>(null);
  const [modalItems, setModalItems] = useState<OrderItemDisplay[]>([]);
  const [modalLoading, setModalLoading] = useState(false);

  // Edit profile state
  const [editForm, setEditForm] = useState({ ho_ten: '', sdt: '' });
  const [editMsg, setEditMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Change password state
  const [pwForm, setPwForm] = useState({ old: '', new: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  const [orderMsg, setOrderMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [orderCancelingId, setOrderCancelingId] = useState<number | null>(null);
  const [reviewItem, setReviewItem] = useState<ReviewSelection | null>(null);
  const [reviewContent, setReviewContent] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewImages, setReviewImages] = useState<File[]>([]);
  const [reviewImagePreviews, setReviewImagePreviews] = useState<string[]>([]);
  const [reviewVideo, setReviewVideo] = useState<File | null>(null);
  const [reviewVideoPreview, setReviewVideoPreview] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewVideoWarning, setReviewVideoWarning] = useState<string | null>(null);

  const loadOrders = async () => {
    if (!user) return;
    setOrdersLoading(true);
    try {
      const response = await fetch(`/api/don_hang?id_user=${user.id_user}`);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Lấy đơn hàng thất bại (${response.status}): ${errorText}`);
      }
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error(error);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Redirect nếu chưa đăng nhập
  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  // Load đơn hàng
  useEffect(() => {
    loadOrders();
  }, [user]);

  // Sync editForm với user
  useEffect(() => {
    if (user) setEditForm({ ho_ten: user.ho_ten, sdt: user.sdt });
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setEditMsg(null);
    const result = await updateProfile(editForm);
    setSaving(false);
    setEditMsg({ type: result.ok ? 'ok' : 'err', text: result.message });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (pwForm.old !== (user as any).mat_khau) return setPwMsg({ type: 'err', text: 'Mật khẩu cũ không đúng' });
    if (pwForm.new.length < 6) return setPwMsg({ type: 'err', text: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    if (pwForm.new !== pwForm.confirm) return setPwMsg({ type: 'err', text: 'Mật khẩu xác nhận không khớp' });

    setPwSaving(true);
    const result = await updateProfile({ mat_khau: pwForm.new } as any);
    setPwSaving(false);
    if (result.ok) {
      setPwMsg({ type: 'ok', text: 'Đổi mật khẩu thành công' });
      setPwForm({ old: '', new: '', confirm: '' });
    } else {
      setPwMsg({ type: 'err', text: result.message });
    }
  };

  const requestCancelOrder = async (order: DonHang) => {
    if (!['Chờ xác nhận', 'Đã xác nhận / Đang chuẩn bị hàng'].includes(order.trang_thai)) return;
    const reason = window.prompt('Nhập lý do hủy đơn (không bắt buộc):', '');
    if (reason === null) return;

    setOrderCancelingId(order.id_donhang);
    setOrderMsg(null);
    try {
      const result = await fetch(`/api/don_hang/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trang_thai: 'Yêu cầu hủy',
          cancel_request: true,
          cancel_prev_status: order.trang_thai,
          cancel_note: reason.trim(),
        }),
      });
      if (!result.ok) throw new Error('Network response was not ok');
      setOrderMsg({ type: 'ok', text: 'Yêu cầu hủy đơn đã được gửi.' });
      loadOrders();
      if (selectedOrder?.id === order.id) setSelectedOrder({ ...selectedOrder, trang_thai: 'Yêu cầu hủy', cancel_request: true, cancel_prev_status: order.trang_thai, cancel_note: reason.trim() });
    } catch (error) {
      console.error(error);
      setOrderMsg({ type: 'err', text: 'Không gửi được yêu cầu hủy. Thử lại sau.' });
    } finally {
      setOrderCancelingId(null);
    }
  };

  const readFileAsDataURL = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const validateVideoFile = (file: File) => new Promise<boolean>((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration <= 10);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };
    video.src = url;
  });

  const handleReviewImages = (files: FileList | null) => {
    if (!files) return;
    const selected: File[] = [];
    const previews: string[] = [];
    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        selected.push(file);
        previews.push(URL.createObjectURL(file));
      }
    });
    setReviewImages(selected);
    setReviewImagePreviews(previews);
  };

  const handleReviewVideo = async (file: File | null) => {
    setReviewVideoWarning(null);
    if (!file) {
      setReviewVideo(null);
      setReviewVideoPreview('');
      return;
    }
    if (!file.type.startsWith('video/')) {
      setReviewVideoWarning('Vui lòng chọn file video hợp lệ');
      setReviewVideo(null);
      setReviewVideoPreview('');
      return;
    }
    const ok = await validateVideoFile(file);
    if (!ok) {
      setReviewVideoWarning('Video phải dưới 10 giây');
      setReviewVideo(null);
      setReviewVideoPreview('');
      return;
    }
    setReviewVideo(file);
    setReviewVideoPreview(URL.createObjectURL(file));
  };

  const submitReview = async () => {
    if (!user || !selectedOrder || !reviewItem) return;
    if (!reviewContent.trim()) {
      setOrderMsg({ type: 'err', text: 'Vui lòng nhập nội dung đánh giá.' });
      return;
    }
    setReviewSubmitting(true);
    setOrderMsg(null);
    try {
      const images = await Promise.all(reviewImages.map(readFileAsDataURL));
      const video = reviewVideo ? await readFileAsDataURL(reviewVideo) : '';
      const body = {
        id_user: user.id_user,
        userName: user.ho_ten,
        id_donhang: selectedOrder.id_donhang,
        id_sp: reviewItem.id_sp,
        productId: reviewItem.id_sp,
        rating: reviewRating,
        content: reviewContent.trim(),
        images,
        video,
        created_at: new Date().toISOString(),
        status: 'active',
      };
      const result = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!result.ok) throw new Error('Không lưu được đánh giá');
      setOrderMsg({ type: 'ok', text: 'Đã gửi đánh giá. Chờ admin duyệt.' });
      setReviewItem(null);
      setReviewContent('');
      setReviewRating(5);
      setReviewImages([]);
      setReviewImagePreviews([]);
      setReviewVideo(null);
      setReviewVideoPreview('');
      setReviewVideoWarning(null);
    } catch (error) {
      console.error(error);
      setOrderMsg({ type: 'err', text: 'Gửi đánh giá thất bại. Thử lại.' });
    } finally {
      setReviewSubmitting(false);
    }
  };

  const openReviewForm = (item: ReviewSelection) => {
    setReviewItem(item);
    setReviewContent('');
    setReviewRating(5);
    setReviewImages([]);
    setReviewImagePreviews([]);
    setReviewVideo(null);
    setReviewVideoPreview('');
    setReviewVideoWarning(null);
  };

  const closeReviewForm = () => {
    setReviewItem(null);
    setReviewContent('');
    setReviewRating(5);
    setReviewImages([]);
    setReviewImagePreviews([]);
    setReviewVideo(null);
    setReviewVideoPreview('');
    setReviewVideoWarning(null);
  };

  const openOrderDetail = async (order: DonHang) => {
    setSelectedOrder(order);
    setModalItems([]);
    setModalLoading(true);
    try {
      const [ctdhRes, spRes, ctspRes] = await Promise.all([
        fetch(`/api/chi_tiet_don_hang?id_donhang=${order.id_donhang}`),
        fetch(`/api/san_pham`),
        fetch(`/api/chi_tiet_sp`),
      ]);
      const ctdhList: ChiTietDonHang[] = await ctdhRes.json();
      const allSP: SanPham[] = await spRes.json();
      const allCtsp: ChiTietSP[] = await ctspRes.json();

      const spMap = new Map(allSP.map(s => [s.id_sp, s]));
      const ctspMap = new Map(allCtsp.map(c => [c.id_chitietsp, c]));

      const items: OrderItemDisplay[] = ctdhList.map(ct => {
        const ctsp = ct.id_chitietsp ? ctspMap.get(ct.id_chitietsp) : undefined;
        const resolvedIdSp = ct.id_sp ?? ctsp?.id_sp;
        const sp = resolvedIdSp ? spMap.get(resolvedIdSp) : undefined;
        return {
          id_sp: resolvedIdSp,
          ten_sp: sp?.ten_sp ?? 'Sản phẩm không xác định',
          hinh_anh: sp?.hinh_anh ?? '',
          so_luong: ct.so_luong,
          gia_ban: ct.gia_ban,
          size: ctsp?.size,
          mau_sac: ctsp?.mau_sac,
        };
      });
      setModalItems(items);
    } catch (e) {
      console.error(e);
    } finally {
      setModalLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (loading || !user) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#888' }}>Đang tải...</div>
  );

  return (
    <>
      <div className="me-page">
        {/* Sidebar */}
        <aside className="me-sidebar">
          <div className="me-avatar">
            <div className="avatar-circle">
              {user.ho_ten.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="me-name">{user.ho_ten}</p>
              <p className="me-email">{user.email}</p>
            </div>
          </div>

          <nav className="me-nav">
            {[
              { key: 'profile', label: 'Thông tin cá nhân', icon: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z' },
              { key: 'orders', label: `Đơn hàng của tôi`, icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
              { key: 'password', label: 'Đổi mật khẩu', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
            ].map(item => (
              <button
                key={item.key}
                className={`me-nav-btn ${tab === item.key ? 'active' : ''}`}
                onClick={() => setTab(item.key as any)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d={item.icon} strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {item.label}
              </button>
            ))}

            <button className="me-logout-btn" onClick={handleLogout}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Đăng xuất
            </button>
          </nav>
        </aside>

        {/* Main content */}
        <div className="me-main">

          {/* ===== PROFILE TAB ===== */}
          {tab === 'profile' && (
            <div className="me-section">
              <h2 className="section-title">Thông tin cá nhân</h2>
              {editMsg && (
                <div className={`alert ${editMsg.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>
                  {editMsg.text}
                </div>
              )}
              <form onSubmit={handleSaveProfile} className="profile-form">
                <div className="field-group">
                  <div className="field">
                    <label>Họ và tên</label>
                    <input type="text" value={editForm.ho_ten}
                      onChange={e => setEditForm(p => ({ ...p, ho_ten: e.target.value }))} required />
                  </div>
                  <div className="field">
                    <label>Số điện thoại</label>
                    <input type="tel" value={editForm.sdt}
                      onChange={e => setEditForm(p => ({ ...p, sdt: e.target.value }))} />
                  </div>
                </div>
                <div className="field">
                  <label>Email</label>
                  <input type="email" value={user.email} disabled className="disabled-input" />
                  <p className="field-note">Email không thể thay đổi</p>
                </div>
                <div className="field">
                  <label>Vai trò</label>
                  <input value={user.vai_tro === 'admin' ? 'Quản trị viên' : 'Khách hàng'} disabled className="disabled-input" />
                </div>
                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </form>
            </div>
          )}

          {/* ===== ORDERS TAB ===== */}
          {tab === 'orders' && (
            <div className="me-section">
              <h2 className="section-title">Đơn hàng của tôi</h2>
              {orderMsg && (
                <div className={`alert ${orderMsg.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>{orderMsg.text}</div>
              )}
              {ordersLoading ? (
                <p className="loading-text">Đang tải đơn hàng...</p>
              ) : orders.length === 0 ? (
                <div className="empty-orders">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ddd" strokeWidth="1">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                  </svg>
                  <p>Bạn chưa có đơn hàng nào</p>
                  <Link href="/product" className="shop-link">Mua sắm ngay</Link>
                </div>
              ) : (
                <ul className="orders-list">
                  {orders.map(order => (
                    <li key={order.id} className="order-card">
                      <div className="order-header">
                        <div>
                          <span className="order-id">Đơn #{order.id_donhang}</span>
                          <span className="order-date">{new Date(order.ngay_dat).toLocaleDateString('vi-VN')}</span>
                        </div>
                        <span
                          className="order-status"
                          style={{ color: STATUS_COLOR[order.trang_thai] || '#888' }}
                        >
                          {order.trang_thai}
                        </span>
                      </div>
                      <div className="order-info">
                        <div className="order-info-row">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                          </svg>
                          {order.dia_chi_nhan}
                        </div>
                        <div className="order-info-row">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
                          </svg>
                          {order.sdt_nhan}
                        </div>
                      </div>
                      <div className="order-total">
                        Tổng tiền: <strong>{order.tong_tien.toLocaleString('vi-VN')}đ</strong>
                        <div className="order-actions">
                          <button className="detail-btn" onClick={() => openOrderDetail(order)}>
                            Xem chi tiết
                          </button>
                          {order.trang_thai === 'Giao hàng thành công' && (
                            <button className="review-btn" onClick={() => { openOrderDetail(order); }}>
                              Đánh giá
                            </button>
                          )}
                          {['Chờ xác nhận', 'Đã xác nhận / Đang chuẩn bị hàng'].includes(order.trang_thai) && (
                            <button
                              className="cancel-request-btn"
                              onClick={() => requestCancelOrder(order)}
                              disabled={orderCancelingId === order.id_donhang}
                            >
                              {orderCancelingId === order.id_donhang ? 'Đang gửi...' : 'Yêu cầu hủy đơn'}
                            </button>
                          )}
                          {order.trang_thai === 'Yêu cầu hủy' && (
                            <span className="cancel-status">Đang chờ duyệt hủy</span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ===== PASSWORD TAB ===== */}
          {tab === 'password' && (
            <div className="me-section">
              <h2 className="section-title">Đổi mật khẩu</h2>
              {pwMsg && (
                <div className={`alert ${pwMsg.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>
                  {pwMsg.text}
                </div>
              )}
              <form onSubmit={handleChangePassword} className="profile-form" style={{ maxWidth: 400 }}>
                <div className="field">
                  <label>Mật khẩu hiện tại</label>
                  <input type="password" value={pwForm.old}
                    onChange={e => setPwForm(p => ({ ...p, old: e.target.value }))} required />
                </div>
                <div className="field">
                  <label>Mật khẩu mới</label>
                  <input type="password" value={pwForm.new} placeholder="Ít nhất 6 ký tự"
                    onChange={e => setPwForm(p => ({ ...p, new: e.target.value }))} required />
                </div>
                <div className="field">
                  <label>Xác nhận mật khẩu mới</label>
                  <input type="password" value={pwForm.confirm}
                    onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} required />
                  {pwForm.confirm && pwForm.confirm !== pwForm.new && (
                    <p className="field-note err">Mật khẩu không khớp</p>
                  )}
                </div>
                <button type="submit" className="save-btn" disabled={pwSaving || !pwForm.old || pwForm.new.length < 6 || pwForm.new !== pwForm.confirm}>
                  {pwSaving ? 'Đang xử lý...' : 'Đổi mật khẩu'}
                </button>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* ===== MODAL CHI TIẾT ===== */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="modal-header">
              <div>
                <span className="modal-title">Đơn #{selectedOrder.id_donhang}</span>
                <span className="modal-date">{new Date(selectedOrder.ngay_dat).toLocaleDateString('vi-VN')}</span>
              </div>
              <button className="modal-close" onClick={() => setSelectedOrder(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Thông tin giao hàng */}
            <div className="modal-delivery">
              <div className="order-info-row">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                {selectedOrder.dia_chi_nhan}
              </div>
              <div className="order-info-row">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
                </svg>
                {selectedOrder.sdt_nhan}
              </div>
              <div className="order-info-row">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                </svg>
                <span style={{ color: STATUS_COLOR[selectedOrder.trang_thai] || '#888', fontWeight: 600 }}>
                  {selectedOrder.trang_thai}
                </span>
              </div>
            </div>

            {/* Danh sách sản phẩm + Form đánh giá — chung một vùng scroll */}
            <div className="modal-scroll-area">
              <div className="modal-items">
                {modalLoading ? (
                  <p style={{ textAlign: 'center', color: '#999', padding: '32px 0' }}>Đang tải...</p>
                ) : modalItems.length === 0 ? (
                  <p style={{ textAlign: 'center', color: '#bbb', padding: '32px 0' }}>Không có dữ liệu sản phẩm</p>
                ) : (
                  modalItems.map((item, idx) => (
                    <div key={idx} className="modal-item">
                      <div className="modal-item-img">
                        {item.hinh_anh ? (
                          <img src={item.hinh_anh} alt={item.ten_sp} />
                        ) : (
                          <div className="modal-img-placeholder">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
                              <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                              <polyline points="21 15 16 10 5 21"/>
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="modal-item-info">
                        <p className="modal-item-name">{item.ten_sp}</p>
                        <div className="modal-item-meta">
                          {item.size && <span>Size: {item.size}</span>}
                          {item.mau_sac && <span>{item.mau_sac}</span>}
                        </div>
                        <div className="modal-item-bottom">
                          <span className="modal-item-qty">x{item.so_luong}</span>
                          <span className="modal-item-price">{(item.gia_ban * item.so_luong).toLocaleString('vi-VN')}đ</span>
                        </div>
                        {selectedOrder.trang_thai === 'Giao hàng thành công' && item.id_sp && (
                          <button className="review-item-btn" onClick={() => openReviewForm({ id_sp: item.id_sp!, ten_sp: item.ten_sp })}>
                            Đánh giá sản phẩm
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {reviewItem && (
                <div className="review-form-panel">
                  <div className="review-form-header">
                    <div>
                      <p className="review-form-title">Đánh giá {reviewItem.ten_sp}</p>
                      <p className="review-form-sub">Chỉ review sau khi đơn đã giao hàng thành công.</p>
                    </div>
                    <button className="review-close-btn" onClick={closeReviewForm}>Đóng</button>
                  </div>

                  <div className="review-field">
                    <label>Nội dung đánh giá</label>
                    <textarea
                      value={reviewContent}
                      onChange={e => setReviewContent(e.target.value)}
                      placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                      rows={5}
                    />
                  </div>

                  <div className="review-field">
                    <label>Đánh giá sao</label>
                    <div className="rating-row">
                      {[1,2,3,4,5].map(value => (
                        <button
                          type="button"
                          key={value}
                          className={`rating-btn ${reviewRating === value ? 'active' : ''}`}
                          onClick={() => setReviewRating(value)}
                        >
                          {value} ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="review-field">
                    <label>Ảnh đánh giá</label>
                    <input type="file" accept="image/*" multiple onChange={e => handleReviewImages(e.target.files)} />
                    {reviewImagePreviews.length > 0 && (
                      <div className="review-media-preview">
                        {reviewImagePreviews.map((url, idx) => (
                          <img key={idx} src={url} alt={`Preview ${idx + 1}`} />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="review-field">
                    <label>Video đánh giá (tối đa 10 giây)</label>
                    <input type="file" accept="video/*" onChange={e => handleReviewVideo(e.target.files?.[0] || null)} />
                    {reviewVideoWarning && <p className="field-note err">{reviewVideoWarning}</p>}
                    {reviewVideoPreview && (
                      <div className="review-media-preview video-preview">
                        <video controls src={reviewVideoPreview} />
                      </div>
                    )}
                  </div>

                  <button className="review-submit-btn" onClick={submitReview} disabled={reviewSubmitting || !!reviewVideoWarning}>
                    {reviewSubmitting ? 'Đang gửi đánh giá...' : 'Gửi đánh giá'}
                  </button>
                </div>
              )}
            </div>

            {selectedOrder.trang_thai === 'Yêu cầu hủy' && selectedOrder.cancel_note && (
              <div className="cancel-note-box">
                <p className="cancel-note-label">Lý do yêu cầu hủy</p>
                <p className="cancel-note-text">{selectedOrder.cancel_note}</p>
              </div>
            )}

            {/* Footer tổng tiền */}
            <div className="modal-footer">
              <span>Tổng cộng ({modalItems.reduce((s, i) => s + i.so_luong, 0)} sản phẩm)</span>
              <strong>{selectedOrder.tong_tien.toLocaleString('vi-VN')}đ</strong>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .me-page {
          max-width: 1100px; margin: 0 auto;
          padding: 40px 24px 80px;
          display: grid; grid-template-columns: 240px 1fr;
          gap: 40px; align-items: start;
        }

        /* Sidebar */
        .me-sidebar {
          border: 1px solid #e8e8e8; background: #fff;
          position: sticky; top: 80px;
        }
        .me-avatar {
          display: flex; align-items: center; gap: 14px;
          padding: 20px; border-bottom: 1px solid #f0f0f0;
        }
        .avatar-circle {
          width: 44px; height: 44px; border-radius: 50%;
          background: #0a0a0a; color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; font-weight: 600; flex-shrink: 0;
        }
        .me-name { font-size: 14px; font-weight: 600; color: #0a0a0a; margin-bottom: 2px; }
        .me-email { font-size: 11px; color: #999; word-break: break-all; }

        .me-nav { display: flex; flex-direction: column; padding: 8px 0; }
        .me-nav-btn {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 20px; font-size: 13px; color: #555;
          background: none; border: none; cursor: pointer;
          text-align: left; font-family: inherit;
          transition: background 0.15s, color 0.15s;
          border-left: 2px solid transparent;
        }
        .me-nav-btn:hover { background: #f9f9f9; color: #0a0a0a; }
        .me-nav-btn.active { color: #0a0a0a; font-weight: 600; border-left-color: #0a0a0a; background: #f5f5f5; }
        .me-logout-btn {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 20px; font-size: 13px; color: #c8302a;
          background: none; border: none; border-top: 1px solid #f0f0f0;
          cursor: pointer; text-align: left; font-family: inherit;
          margin-top: 8px; transition: background 0.15s;
        }
        .me-logout-btn:hover { background: #fff5f5; }

        /* Main */
        .me-main { background: #fff; border: 1px solid #e8e8e8; }
        .me-section { padding: 32px; }
        .section-title {
          font-size: 18px; font-weight: 600; color: #0a0a0a;
          margin-bottom: 24px; padding-bottom: 16px;
          border-bottom: 1px solid #f0f0f0; letter-spacing: 0.02em;
        }

        /* Alert */
        .alert {
          padding: 12px 16px; font-size: 13px;
          margin-bottom: 20px; border-radius: 2px;
        }
        .alert-ok { background: #f0fff4; border: 1px solid #9ae6b4; color: #2d7a4f; }
        .alert-err { background: #fff5f5; border: 1px solid #fcc; color: #c8302a; }

        /* Form */
        .profile-form { display: flex; flex-direction: column; gap: 18px; }
        .field-group { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label {
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase; color: #555;
        }
        .field input {
          padding: 10px 14px; border: 1px solid #e0e0e0;
          font-size: 14px; color: #0a0a0a; outline: none;
          transition: border-color 0.2s; font-family: inherit; background: #fff;
        }
        .field input:focus { border-color: #0a0a0a; }
        .disabled-input { background: #f5f5f5 !important; color: #999 !important; cursor: not-allowed; }
        .field-note { font-size: 11px; color: #aaa; margin: 0; }
        .field-note.err { color: #c8302a; }

        .save-btn {
          align-self: flex-start;
          padding: 12px 28px; background: #0a0a0a; color: #fafafa;
          border: 2px solid #0a0a0a; font-size: 12px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          cursor: pointer; transition: background 0.2s, color 0.2s;
          font-family: inherit;
        }
        .save-btn:hover:not(:disabled) { background: transparent; color: #0a0a0a; }
        .save-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        /* Orders */
        .loading-text { color: #888; font-size: 14px; }
        .empty-orders {
          display: flex; flex-direction: column; align-items: center;
          gap: 12px; padding: 40px; color: #999;
        }
        .empty-orders p { font-size: 14px; }
        .shop-link {
          padding: 10px 24px; background: #0a0a0a; color: #fff;
          text-decoration: none; font-size: 12px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
        }
        .orders-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
        .order-card { border: 1px solid #e8e8e8; padding: 20px; }
        .order-header {
          display: flex; justify-content: space-between; align-items: flex-start;
          margin-bottom: 12px; flex-wrap: wrap; gap: 8px;
        }
        .order-id { font-size: 14px; font-weight: 600; color: #0a0a0a; margin-right: 12px; }
        .order-date { font-size: 12px; color: #999; }
        .order-status { font-size: 12px; font-weight: 600; }
        .order-info { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
        .order-info-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #666; }
        /* Nút xem chi tiết */
        .order-total {
          font-size: 14px; color: #555;
          padding-top: 12px; border-top: 1px solid #f0f0f0;
          display: flex; justify-content: space-between; align-items: center;
        }
        .order-total strong { color: #c8302a; }
        .order-actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
        .detail-btn, .review-btn, .cancel-request-btn {
          font-size: 12px; font-weight: 600;
          padding: 6px 16px;
          border: 1px solid #0a0a0a; background: transparent; color: #0a0a0a;
          cursor: pointer; letter-spacing: 0.06em;
          transition: background 0.2s, color 0.2s;
          font-family: inherit;
        }
        .detail-btn:hover,
        .review-btn:hover,
        .cancel-request-btn:hover { background: #0a0a0a; color: #fff; }
        .review-btn { border-color: #2d7a4f; color: #2d7a4f; }
        .review-btn:hover { background: #2d7a4f; color: #fff; }
        .cancel-request-btn { border-color: #c8302a; color: #c8302a; }
        .cancel-request-btn:hover { background: #c8302a; color: #fff; }
        .cancel-status { font-size: 12px; color: #c25a1c; font-weight: 600; }

        .review-item-btn {
          margin-top: 10px; align-self: flex-start;
          padding: 8px 14px; border: 1px solid #2d7a4f;
          background: transparent; color: #2d7a4f; font-size: 12px;
          font-weight: 600; cursor: pointer; border-radius: 4px;
          transition: background 0.2s, color 0.2s;
        }
        .review-item-btn:hover { background: #2d7a4f; color: #fff; }

        .review-form-panel {
          margin: 20px 24px 0; padding: 20px; border: 1px solid #e8e8e8;
          background: #fff; border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.04);
        }
        .review-form-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; margin-bottom: 18px; }
        .review-form-title { margin: 0 0 6px; font-size: 15px; font-weight: 700; color: #0a0a0a; }
        .review-form-sub { margin: 0; color: #666; font-size: 13px; }
        .review-close-btn { background: none; border: 1px solid #e0e0e0; color: #555; padding: 8px 12px; cursor: pointer; border-radius: 6px; }
        .review-close-btn:hover { background: #f5f5f5; }
        .review-field { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
        .review-field label { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #555; letter-spacing: 0.08em; }
        .review-field textarea { width: 100%; min-height: 120px; padding: 12px 14px; border: 1px solid #e0e0e0; border-radius: 10px; font-family: inherit; font-size: 14px; resize: vertical; }
        .rating-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .rating-btn { padding: 8px 12px; border: 1px solid #e0e0e0; background: #fff; color: #555; cursor: pointer; border-radius: 8px; transition: all 0.2s; }
        .rating-btn.active { background: #2d7a4f; color: #fff; border-color: #2d7a4f; }
        .review-media-preview { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
        .review-media-preview img, .review-media-preview video { width: 100px; height: 100px; object-fit: cover; border-radius: 8px; border: 1px solid #e0e0e0; }
        .review-media-preview.video-preview { flex-wrap: nowrap; }
        .review-form-panel { margin: 20px 24px 0; padding: 24px 20px 28px; border: 1px solid #e8e8e8; background: #fff; border-radius: 12px; box-shadow: 0 6px 22px rgba(0,0,0,0.06); }
        .review-submit-btn {
          display: block;
          width: 100%;
          padding: 14px 20px;
          background: linear-gradient(135deg, #2d7a4f 0%, #1f5f3a 100%);
          color: #fff;
          border: none;
          border-radius: 14px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          box-shadow: 0 12px 24px rgba(45, 122, 79, 0.18);
          transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
          margin-top: 12px;
        }
        .review-submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 16px 26px rgba(45, 122, 79, 0.24);
        }
        .review-submit-btn:disabled { opacity: 0.65; cursor: not-allowed; box-shadow: none; }
        .order-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .cancel-request-btn {
          font-size: 12px; font-weight: 600;
          padding: 8px 16px;
          border: 1px solid #c8302a;
          background: #fff5f5;
          color: #c8302a;
          cursor: pointer;
          transition: background 0.2s, color 0.2s;
          font-family: inherit;
        }
        .cancel-request-btn:hover:not(:disabled) {
          background: #c8302a;
          color: #fff;
        }
        .cancel-request-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .cancel-status {
          font-size: 12px;
          color: #c25a1c;
          font-weight: 600;
        }
        .cancel-note-box {
          padding: 16px 24px;
          border: 1px solid #fde2d0;
          background: #fff7f0;
          border-radius: 8px;
          margin: 0 24px 20px;
        }
        .cancel-note-label {
          font-size: 12px;
          color: #7a3915;
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .cancel-note-text {
          font-size: 14px;
          color: #3a1707;
          line-height: 1.6;
        }

        /* Modal */
        .modal-overlay {
          position: fixed; inset: 0; z-index: 300;
          background: rgba(0,0,0,0.45);
          backdrop-filter: blur(3px);
          display: flex; align-items: center; justify-content: center;
          padding: 16px;
        }
        .modal-box {
          background: #fff;
          width: 100%; max-width: 520px;
          max-height: 88vh;
          display: flex; flex-direction: column;
          box-shadow: 0 20px 60px rgba(0,0,0,0.18);
          overflow: hidden;
        }
        .modal-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 24px; border-bottom: 1px solid #f0f0f0; flex-shrink: 0;
        }
        .modal-title { font-size: 16px; font-weight: 700; color: #0a0a0a; margin-right: 12px; }
        .modal-date { font-size: 12px; color: #999; }
        .modal-close {
          background: none; border: none; cursor: pointer; color: #888;
          display: flex; padding: 4px; transition: color 0.2s;
        }
        .modal-close:hover { color: #0a0a0a; }

        .modal-delivery {
          padding: 14px 24px; background: #f9f9f9;
          border-bottom: 1px solid #f0f0f0;
          display: flex; flex-direction: column; gap: 6px;
          flex-shrink: 0;
        }

        .modal-scroll-area {
          overflow-y: auto; flex: 1;
          display: flex; flex-direction: column;
        }
        .modal-scroll-area::-webkit-scrollbar { width: 4px; }
        .modal-scroll-area::-webkit-scrollbar-thumb { background: #e0e0e0; }

        .modal-items {
          padding: 16px 24px;
          display: flex; flex-direction: column; gap: 16px;
        }

        .modal-item {
          display: flex; gap: 16px; align-items: center;
          padding-bottom: 16px; border-bottom: 1px solid #f5f5f5;
        }
        .modal-item:last-child { border-bottom: none; padding-bottom: 0; }

        .modal-item-img {
          width: 76px; height: 90px; flex-shrink: 0;
          overflow: hidden; background: #f0f0f0;
        }
        .modal-item-img img { width: 100%; height: 100%; object-fit: cover; }
        .modal-img-placeholder {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
        }

        .modal-item-info { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .modal-item-name {
          font-size: 13px; font-weight: 500; color: #0a0a0a;
          overflow: hidden; text-overflow: ellipsis;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
        }
        .modal-item-meta {
          display: flex; gap: 8px; flex-wrap: wrap;
          font-size: 11px; color: #999;
        }
        .modal-item-meta span {
          background: #f5f5f5; padding: 2px 8px;
        }
        .modal-item-bottom {
          display: flex; align-items: center; justify-content: space-between; margin-top: 4px;
        }
        .modal-item-qty { font-size: 12px; color: #aaa; }
        .modal-item-price { font-size: 14px; font-weight: 700; color: #c8302a; }

        .modal-footer {
          display: flex; justify-content: space-between; align-items: center;
          padding: 16px 24px; border-top: 1px solid #e8e8e8;
          font-size: 15px; background: #fff; flex-shrink: 0;
        }
        .modal-footer span { color: #666; font-size: 13px; }
        .modal-footer strong { color: #c8302a; font-size: 18px; }

        @media (max-width: 768px) {
          .me-page { grid-template-columns: 1fr; }
          .me-sidebar { position: static; }
          .field-group { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
