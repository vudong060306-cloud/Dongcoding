'use client';
import { useEffect, useState } from 'react';

const API = '/api';

const STATUSES = [
  'Chờ xác nhận',
  'Đã xác nhận / Đang chuẩn bị hàng',
  'Yêu cầu hủy',
  'Đã bàn giao cho đơn vị vận chuyển',
  'Giao hàng thành công',
  'Đã hủy',
];

const STATUS_COLOR: Record<string, { color: string; bg: string }> = {
  'Giao hàng thành công': { color: '#2d7a4f', bg: '#f0fff4' },
  'Đã bàn giao cho đơn vị vận chuyển': { color: '#b45309', bg: '#fffbeb' },
  'Đã xác nhận / Đang chuẩn bị hàng': { color: '#1d4ed8', bg: '#eff6ff' },
  'Chờ xác nhận': { color: '#666', bg: '#f5f5f5' },
  'Yêu cầu hủy': { color: '#c25a1c', bg: '#fff7ed' },
  'Đã hủy': { color: '#c8302a', bg: '#fff5f5' },
};

// Parse tên từ field note: "...by Hồ Đông <email>"
function parseNameFromNote(note: string): string {
  if (!note) return '';
  const match = note.match(/by (.+?) </);
  return match ? match[1].trim() : '';
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [detail, setDetail] = useState<any | null>(null);
  const [detailItems, setDetailItems] = useState<any[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch(`${API}/don_hang`).then(r => r.json()),
      fetch(`${API}/san_pham`).then(r => r.json()),
      fetch(`${API}/user`).then(r => r.json()),
    ]).then(([ord, prods, usrs]) => {
      setOrders(ord.reverse());
      setProducts(prods);
      setUsers(usrs);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = orders.filter(o => {
    const matchSearch =
      String(o.id_donhang).includes(search) ||
      o.dia_chi_nhan?.toLowerCase().includes(search.toLowerCase()) ||
      o.sdt_nhan?.includes(search) ||
      parseNameFromNote(o.note).toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || o.trang_thai === filterStatus;
    return matchSearch && matchStatus;
  });

  const getUserName = (id_user: number) => users.find(u => u.id_user === id_user)?.ho_ten || '';
  const getProduct = (id_sp: number) => products.find(p => p.id_sp === id_sp);

  const openDetail = async (order: any) => {
    setDetail(order);
    setNewStatus(order.trang_thai);
    setLoadingDetail(true);
    try {
      const items = await fetch(`${API}/chi_tiet_don_hang?id_donhang=${order.id_donhang}`).then(r => r.json());
      setDetailItems(items);
    } catch { setDetailItems([]); }
    setLoadingDetail(false);
  };

  const startEdit = (order: any) => {
    setEditingId(order.id);
    setNewStatus(order.trang_thai);
  };

  const saveStatus = async (order: any, statusToSave?: string) => {
    const status = statusToSave ?? newStatus;
    setSaving(true);
    try {
      await fetch(`${API}/don_hang/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trang_thai: status }),
      });
      setMsg({ type: 'ok', text: 'Cập nhật trạng thái thành công' });
      if (detail?.id === order.id) setDetail({ ...detail, trang_thai: status });
    } catch {
      setMsg({ type: 'err', text: 'Lỗi khi cập nhật' });
    }
    setSaving(false);
    setEditingId(null);
    load();
  };

  const approveCancel = async (order: any) => {
    setSaving(true);
    try {
      await fetch(`${API}/don_hang/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trang_thai: 'Đã hủy',
          cancel_request: false,
          cancel_note: '',
        }),
      });
      setMsg({ type: 'ok', text: 'Đã duyệt hủy đơn.' });
      if (detail?.id === order.id) setDetail({ ...detail, trang_thai: 'Đã hủy', cancel_request: false, cancel_note: '' });
    } catch {
      setMsg({ type: 'err', text: 'Lỗi khi duyệt hủy đơn' });
    }
    setSaving(false);
    setEditingId(null);
    load();
  };

  const rejectCancel = async (order: any) => {
    setSaving(true);
    const previous = order.cancel_prev_status || 'Đã xác nhận / Đang chuẩn bị hàng';
    try {
      await fetch(`${API}/don_hang/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trang_thai: previous,
          cancel_request: false,
          cancel_note: '',
          cancel_prev_status: '',
        }),
      });
      setMsg({ type: 'ok', text: 'Đã từ chối yêu cầu hủy.' });
      if (detail?.id === order.id) setDetail({ ...detail, trang_thai: previous, cancel_request: false, cancel_note: '', cancel_prev_status: '' });
    } catch {
      setMsg({ type: 'err', text: 'Lỗi khi từ chối yêu cầu hủy' });
    }
    setSaving(false);
    setEditingId(null);
    load();
  };

  const totalRevenue = orders
    .filter(o => o.trang_thai === 'Giao hàng thành công')
    .reduce((s, o) => s + (o.tong_tien || 0), 0);

  return (
    <>
      {msg && <div className={`toast ${msg.type}`} onClick={() => setMsg(null)}>{msg.text} ✕</div>}

      <div className="page-header">
        <div>
          <h1 className="page-title">Quản lý đơn hàng</h1>
          <p className="page-sub">
            {orders.length} đơn hàng · Doanh thu thành công:{' '}
            <strong style={{ color: '#2d7a4f' }}>{totalRevenue.toLocaleString('vi-VN')}đ</strong>
          </p>
        </div>
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="Tìm theo mã đơn, tên, địa chỉ, SĐT..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="result-count">{filtered.length} kết quả</span>
      </div>

      <div className="table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th><th>Ngày đặt</th><th>Khách hàng</th>
              <th>Địa chỉ</th><th>Tổng tiền</th><th>Trạng thái</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="td-center">Đang tải...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="td-center">Không có đơn hàng nào</td></tr>
            ) : filtered.map(order => {
              const sc = STATUS_COLOR[order.trang_thai] || { color: '#888', bg: '#f5f5f5' };
              const isEditing = editingId === order.id && !detail;
              const customerName = parseNameFromNote(order.note) || getUserName(order.id_user);
              return (
                <tr key={order.id}>
                  <td>
                    <button className="order-id-btn" onClick={() => openDetail(order)}>
                      #{order.id_donhang}
                    </button>
                  </td>
                  <td>{new Date(order.ngay_dat).toLocaleDateString('vi-VN')}</td>
                  <td>
                    <div style={{ fontSize: 13 }}>
                      <div style={{ fontWeight: 500, color: '#0a0a0a' }}>{customerName || '—'}</div>
                      <div style={{ fontSize: 11, color: '#999' }}>{order.sdt_nhan}</div>
                    </div>
                  </td>
                  <td className="td-address">{order.dia_chi_nhan}</td>
                  <td><strong style={{ color: '#c8302a' }}>{order.tong_tien?.toLocaleString('vi-VN')}đ</strong></td>
                  <td>
                    {isEditing ? (
                      <select className="status-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    ) : (
                      <span className="status-badge" style={{ color: sc.color, background: sc.bg }}>
                        {order.trang_thai}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="action-btns">
                      {isEditing ? (
                        <>
                          <button className="btn-save" onClick={() => saveStatus(order)} disabled={saving}>{saving ? '...' : 'Lưu'}</button>
                          <button className="btn-cancel-sm" onClick={() => setEditingId(null)}>Hủy</button>
                        </>
                      ) : order.trang_thai === 'Yêu cầu hủy' ? (
                        <>
                          <button className="btn-save" onClick={() => approveCancel(order)} disabled={saving}>Duyệt hủy</button>
                          <button className="btn-cancel-sm" onClick={() => rejectCancel(order)} disabled={saving}>Từ chối</button>
                          <button className="btn-view" onClick={() => openDetail(order)}>Chi tiết</button>
                        </>
                      ) : (
                        <>
                          <button className="btn-view" onClick={() => openDetail(order)}>Chi tiết</button>
                          <button className="btn-edit" onClick={() => startEdit(order)}>Cập nhật</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {detail && (
        <div className="modal-overlay" onClick={() => { setDetail(null); setEditingId(null); }}>
          <div className="modal detail-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Chi tiết đơn hàng #{detail.id_donhang}</h2>
                <p style={{ fontSize: 12, color: '#888', marginTop: 3 }}>
                  Đặt ngày {new Date(detail.ngay_dat).toLocaleDateString('vi-VN')}
                </p>
              </div>
              <button className="modal-close" onClick={() => { setDetail(null); setEditingId(null); }}>✕</button>
            </div>

            <div className="modal-body">
              {/* Status + Total */}
              <div className="detail-status-row">
                <div>
                  <p className="detail-label">Trạng thái</p>
                  {(() => {
                    const sc = STATUS_COLOR[detail.trang_thai] || { color: '#888', bg: '#f5f5f5' };
                    return <span className="status-badge" style={{ color: sc.color, background: sc.bg }}>{detail.trang_thai}</span>;
                  })()}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p className="detail-label">Tổng tiền</p>
                  <p style={{ fontSize: 20, fontWeight: 700, color: '#c8302a' }}>{detail.tong_tien?.toLocaleString('vi-VN')}đ</p>
                </div>
              </div>

              {/* Shipping info */}
              <div className="detail-section">
                <p className="detail-section-title">Thông tin giao hàng</p>
                <div className="detail-grid">
                  <div>
                    <p className="detail-label">Người nhận</p>
                    <p className="detail-value">
                      {parseNameFromNote(detail.note) || getUserName(detail.id_user) || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="detail-label">Số điện thoại</p>
                    <p className="detail-value">{detail.sdt_nhan || '—'}</p>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <p className="detail-label">Địa chỉ nhận hàng</p>
                    <p className="detail-value">{detail.dia_chi_nhan || '—'}</p>
                  </div>
                  {detail.note && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <p className="detail-label">Ghi chú</p>
                      <p className="detail-value" style={{ color: '#666', fontWeight: 400 }}>{detail.note}</p>
                    </div>
                  )}
                  {detail.trang_thai === 'Yêu cầu hủy' && detail.cancel_note && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <p className="detail-label">Lý do hủy</p>
                      <p className="detail-value" style={{ color: '#b45309', fontWeight: 500 }}>{detail.cancel_note}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Products từ chi_tiet_don_hang */}
              <div className="detail-section">
                <p className="detail-section-title">Sản phẩm đặt mua</p>
                {loadingDetail ? (
                  <p style={{ fontSize: 13, color: '#888', padding: '8px 0' }}>Đang tải sản phẩm...</p>
                ) : detailItems.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#aaa', padding: '8px 0' }}>Không có dữ liệu sản phẩm</p>
                ) : (
                  <div className="product-list">
                    {detailItems.map((item: any, i: number) => {
                      const prod = getProduct(item.id_sp);
                      return (
                        <div key={i} className="product-row">
                          {prod?.hinh_anh
                            ? <img src={prod.hinh_anh} alt={prod.ten_sp} className="product-thumb" onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                            : <div className="thumb-placeholder">?</div>}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p className="product-row-name">{prod?.ten_sp || `Sản phẩm #${item.id_sp}`}</p>
                            {item.size && <p className="product-row-meta">Size: {item.size}{item.mau_sac ? ` · Màu: ${item.mau_sac}` : ''}</p>}
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <p className="product-row-qty">x{item.so_luong}</p>
                            <p className="product-row-price">{(item.gia_ban * item.so_luong).toLocaleString('vi-VN')}đ</p>
                            <p style={{ fontSize: 11, color: '#bbb' }}>{item.gia_ban.toLocaleString('vi-VN')}đ/cái</p>
                          </div>
                        </div>
                      );
                    })}
                    <div className="total-row">
                      <span>Tổng cộng</span>
                      <span style={{ color: '#c8302a', fontWeight: 700 }}>{detail.tong_tien?.toLocaleString('vi-VN')}đ</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Update status */}
              <div className="detail-section">
                <p className="detail-section-title">Cập nhật trạng thái</p>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <select className="status-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button
                    className="btn-save"
                    disabled={saving || newStatus === detail.trang_thai}
                    onClick={() => saveStatus(detail, newStatus)}
                  >
                    {saving ? 'Đang lưu...' : 'Lưu trạng thái'}
                  </button>
                </div>
                {newStatus === detail.trang_thai && (
                  <p style={{ fontSize: 11, color: '#aaa', marginTop: 6 }}>Chọn trạng thái khác để cập nhật</p>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => { setDetail(null); setEditingId(null); }}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .toast { position: fixed; top: 20px; right: 20px; z-index: 9999; padding: 12px 20px; border-radius: 6px; font-size: 13px; font-weight: 500; cursor: pointer; }
        .toast.ok { background: #f0fff4; border: 1px solid #9ae6b4; color: #2d7a4f; }
        .toast.err { background: #fff5f5; border: 1px solid #fcc; color: #c8302a; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
        .page-title { font-size: 22px; font-weight: 700; color: #0a0a0a; }
        .page-sub { font-size: 13px; color: #888; margin-top: 3px; }
        .toolbar { display: flex; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; align-items: center; }
        .search-input { padding: 9px 14px; border: 1px solid #e0e0e0; font-size: 13px; width: 280px; outline: none; border-radius: 6px; }
        .search-input:focus { border-color: #0a0a0a; }
        .filter-select { padding: 9px 14px; border: 1px solid #e0e0e0; font-size: 13px; outline: none; border-radius: 6px; background: #fff; cursor: pointer; }
        .result-count { font-size: 12px; color: #999; }
        .table-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; overflow: hidden; }
        .admin-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .admin-table th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #888; background: #fafafa; border-bottom: 1px solid #f0f0f0; }
        .admin-table td { padding: 13px 16px; border-bottom: 1px solid #f7f7f7; vertical-align: middle; }
        .admin-table tr:last-child td { border-bottom: none; }
        .admin-table tr:hover td { background: #fafafa; }
        .td-center { text-align: center; color: #888; padding: 40px; }
        .td-address { max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .order-id-btn { font-weight: 700; color: #2563eb; background: none; border: none; cursor: pointer; font-size: 13px; padding: 0; text-decoration: underline; text-underline-offset: 2px; }
        .order-id-btn:hover { color: #1d4ed8; }
        .status-badge { font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 20px; white-space: nowrap; }
        .status-select { padding: 7px 10px; border: 1px solid #e0e0e0; font-size: 12px; border-radius: 4px; outline: none; min-width: 220px; }
        .action-btns { display: flex; gap: 6px; }
        .btn-view { padding: 5px 12px; background: #f5f5f5; color: #444; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; }
        .btn-view:hover { background: #e8e8e8; }
        .btn-edit { padding: 5px 12px; background: #eff6ff; color: #2563eb; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; }
        .btn-edit:hover { background: #dbeafe; }
        .btn-save { padding: 7px 16px; background: #0a0a0a; color: #fff; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 600; white-space: nowrap; }
        .btn-save:disabled { opacity: 0.4; cursor: not-allowed; }
        .btn-cancel-sm { padding: 5px 10px; background: #f5f5f5; color: #555; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; }
        .btn-cancel { padding: 10px 20px; background: #f5f5f5; color: #555; border: none; border-radius: 6px; font-size: 13px; cursor: pointer; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal { background: #fff; border-radius: 10px; width: 100%; max-width: 580px; max-height: 90vh; overflow-y: auto; }
        .detail-modal { max-width: 660px; }
        .modal-header { display: flex; justify-content: space-between; align-items: flex-start; padding: 20px 24px; border-bottom: 1px solid #f0f0f0; position: sticky; top: 0; background: #fff; z-index: 1; }
        .modal-header h2 { font-size: 16px; font-weight: 600; color: #0a0a0a; }
        .modal-close { background: none; border: none; font-size: 18px; cursor: pointer; color: #888; padding: 0 4px; flex-shrink: 0; line-height: 1; }
        .modal-body { padding: 20px 24px; display: flex; flex-direction: column; gap: 24px; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px; border-top: 1px solid #f0f0f0; }
        .detail-status-row { display: flex; justify-content: space-between; align-items: flex-start; background: #fafafa; padding: 16px 20px; border-radius: 8px; border: 1px solid #f0f0f0; }
        .detail-section { display: flex; flex-direction: column; gap: 12px; }
        .detail-section-title { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #999; }
        .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .detail-label { font-size: 11px; color: #aaa; margin-bottom: 3px; }
        .detail-value { font-size: 13px; color: #0a0a0a; font-weight: 500; line-height: 1.4; }
        .product-list { display: flex; flex-direction: column; gap: 8px; }
        .product-row { display: flex; align-items: center; gap: 12px; padding: 10px 12px; background: #fafafa; border-radius: 6px; border: 1px solid #f0f0f0; }
        .product-thumb { width: 44px; height: 56px; object-fit: cover; border-radius: 4px; flex-shrink: 0; border: 1px solid #eee; }
        .thumb-placeholder { width: 44px; height: 56px; background: #e8e8e8; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #bbb; flex-shrink: 0; font-size: 18px; }
        .product-row-name { font-size: 13px; font-weight: 500; color: #0a0a0a; }
        .product-row-meta { font-size: 11px; color: #888; margin-top: 2px; }
        .product-row-qty { font-size: 12px; color: #888; }
        .product-row-price { font-size: 13px; font-weight: 700; color: #c8302a; }
        .total-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 12px 0; border-top: 1px solid #e8e8e8; margin-top: 4px; font-size: 14px; font-weight: 600; color: #0a0a0a; }
      `}</style>
    </>
  );
}
