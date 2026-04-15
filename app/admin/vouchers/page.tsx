'use client';
import { useEffect, useState } from 'react';

const API = '/api';

const EMPTY: any = {
  code: '', type: 'percent', value: '', minOrder: 0,
  expiresAt: '', status: 'active', description: '',
};

export default function AdminVouchers() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modal, setModal] = useState<{ open: boolean; mode: 'add' | 'edit'; data: any }>({
    open: false, mode: 'add', data: EMPTY,
  });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = () => {
    setLoading(true);
    fetch(`${API}/vouchers`)
      .then(r => r.json())
      .then(setVouchers)
      .catch(() => setVouchers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3000);
    return () => clearTimeout(t);
  }, [msg]);

  const filtered = vouchers.filter(v => {
    const matchSearch = v.code?.toLowerCase().includes(search.toLowerCase())
      || v.description?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || v.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const openAdd = () => setModal({ open: true, mode: 'add', data: { ...EMPTY } });
  const openEdit = (v: any) => setModal({ open: true, mode: 'edit', data: { ...v } });
  const closeModal = () => setModal(m => ({ ...m, open: false }));
  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setModal(m => ({ ...m, data: { ...m.data, [field]: e.target.value } }));

  const handleSave = async () => {
    if (!modal.data.code || !modal.data.value) return;
    setSaving(true);
    try {
      const payload = {
        ...modal.data,
        code: modal.data.code.toUpperCase().trim(),
        value: Number(modal.data.value),
        minOrder: Number(modal.data.minOrder) || 0,
      };
      if (modal.mode === 'add') {
        // Check duplicate code
        const exists = vouchers.find(v => v.code === payload.code);
        if (exists) { setMsg({ type: 'err', text: 'Mã voucher đã tồn tại!' }); setSaving(false); return; }
        await fetch(`${API}/vouchers`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        setMsg({ type: 'ok', text: 'Tạo voucher thành công' });
      } else {
        await fetch(`${API}/vouchers/${modal.data.id}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        setMsg({ type: 'ok', text: 'Cập nhật thành công' });
      }
      closeModal(); load();
    } catch { setMsg({ type: 'err', text: 'Lỗi khi lưu' }); }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    await fetch(`${API}/vouchers/${id}`, { method: 'DELETE' });
    setDeleteId(null); load();
    setMsg({ type: 'ok', text: 'Đã xóa voucher' });
  };

  const toggleStatus = async (v: any) => {
    const next = v.status === 'active' ? 'inactive' : 'active';
    await fetch(`${API}/vouchers/${v.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    load();
    setMsg({ type: 'ok', text: next === 'active' ? 'Đã bật voucher' : 'Đã tắt voucher' });
  };

  const isExpired = (expiresAt: string) => expiresAt && new Date(expiresAt) < new Date();

  const formatValue = (v: any) =>
    v.type === 'percent' ? `${v.value}%` : `${Number(v.value).toLocaleString()}đ`;

  return (
    <>
      {msg && (
        <div className={`toast ${msg.type}`} onClick={() => setMsg(null)}>
          {msg.type === 'ok' ? '✓' : '✕'} {msg.text}
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Quản lý voucher</h1>
          <p className="page-sub">
            {vouchers.length} voucher ·{' '}
            {vouchers.filter(v => v.status === 'active').length} đang hoạt động
          </p>
        </div>
        <button className="btn-primary" onClick={openAdd}>+ Tạo voucher</button>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Tìm mã hoặc mô tả..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="inactive">Đã tắt</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã voucher</th>
              <th>Loại giảm</th>
              <th>Giá trị</th>
              <th>Đơn tối thiểu</th>
              <th>Hết hạn</th>
              <th>Mô tả</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="td-center">Đang tải...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} className="td-center">Không tìm thấy voucher nào</td></tr>
            ) : filtered.map(v => {
              const expired = isExpired(v.expiresAt);
              return (
                <tr key={v.id}>
                  <td>
                    <span className="voucher-code">{v.code}</span>
                  </td>
                  <td>
                    <span className={`type-badge ${v.type}`}>
                      {v.type === 'percent' ? 'Phần trăm' : 'Cố định'}
                    </span>
                  </td>
                  <td>
                    <strong style={{ color: '#c8302a' }}>{formatValue(v)}</strong>
                  </td>
                  <td>
                    {v.minOrder > 0 ? `${Number(v.minOrder).toLocaleString()}đ` : <span style={{ color: '#bbb' }}>Không giới hạn</span>}
                  </td>
                  <td>
                    <span className={expired ? 'expired-text' : ''}>
                      {v.expiresAt ? new Date(v.expiresAt).toLocaleDateString('vi-VN') : '—'}
                      {expired && <span className="expired-tag"> Hết hạn</span>}
                    </span>
                  </td>
                  <td className="td-desc">{v.description || '—'}</td>
                  <td>
                    <button
                      className={`toggle-btn ${v.status === 'active' ? 'on' : 'off'}`}
                      onClick={() => toggleStatus(v)}
                      title={v.status === 'active' ? 'Nhấn để tắt' : 'Nhấn để bật'}
                    >
                      <span className="toggle-dot" />
                      {v.status === 'active' ? 'Bật' : 'Tắt'}
                    </button>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-edit" onClick={() => openEdit(v)}>Sửa</button>
                      <button className="btn-delete" onClick={() => setDeleteId(v.id)}>Xóa</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Add/Edit */}
      {modal.open && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal.mode === 'add' ? 'Tạo voucher mới' : 'Chỉnh sửa voucher'}</h2>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                {/* Code */}
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>Mã voucher *</label>
                  <input
                    value={modal.data.code}
                    onChange={e => setModal(m => ({ ...m, data: { ...m.data, code: e.target.value.toUpperCase() } }))}
                    placeholder="VD: WELCOME10, GIAM50K..."
                    style={{ fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}
                  />
                </div>

                {/* Type */}
                <div className="field">
                  <label>Loại giảm *</label>
                  <select value={modal.data.type} onChange={set('type')}>
                    <option value="percent">Phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (đ)</option>
                  </select>
                </div>

                {/* Value */}
                <div className="field">
                  <label>Giá trị giảm * {modal.data.type === 'percent' ? '(%)' : '(đ)'}</label>
                  <input
                    type="number"
                    value={modal.data.value}
                    onChange={set('value')}
                    placeholder={modal.data.type === 'percent' ? 'VD: 10' : 'VD: 50000'}
                    min={0}
                    max={modal.data.type === 'percent' ? 100 : undefined}
                  />
                </div>

                {/* Min order */}
                <div className="field">
                  <label>Đơn hàng tối thiểu (đ)</label>
                  <input
                    type="number"
                    value={modal.data.minOrder}
                    onChange={set('minOrder')}
                    placeholder="0 = không giới hạn"
                    min={0}
                  />
                </div>

                {/* Expires */}
                <div className="field">
                  <label>Ngày hết hạn</label>
                  <input type="date" value={modal.data.expiresAt} onChange={set('expiresAt')} />
                </div>

                {/* Status */}
                <div className="field">
                  <label>Trạng thái</label>
                  <select value={modal.data.status} onChange={set('status')}>
                    <option value="active">Đang hoạt động</option>
                    <option value="inactive">Tắt</option>
                  </select>
                </div>

                {/* Description */}
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>Mô tả</label>
                  <input
                    value={modal.data.description || ''}
                    onChange={set('description')}
                    placeholder="Mô tả ngắn về voucher..."
                  />
                </div>
              </div>

              {/* Preview */}
              {modal.data.code && modal.data.value && (
                <div className="voucher-preview">
                  <span className="preview-label">Xem trước:</span>
                  <span className="preview-code">{modal.data.code}</span>
                  <span className="preview-sep">→</span>
                  <span className="preview-value">
                    Giảm {modal.data.type === 'percent' ? `${modal.data.value}%` : `${Number(modal.data.value).toLocaleString()}đ`}
                    {modal.data.minOrder > 0 && ` cho đơn từ ${Number(modal.data.minOrder).toLocaleString()}đ`}
                  </span>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>Hủy</button>
              <button
                className="btn-primary"
                onClick={handleSave}
                disabled={saving || !modal.data.code || !modal.data.value}
              >
                {saving ? 'Đang lưu...' : modal.mode === 'add' ? 'Tạo voucher' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <h2>Xác nhận xóa</h2>
              <button className="modal-close" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: '#555', fontSize: 14 }}>
                Voucher{' '}
                <strong style={{ color: '#0a0a0a' }}>
                  {vouchers.find(v => v.id === deleteId)?.code}
                </strong>{' '}
                sẽ bị xóa vĩnh viễn. Tiếp tục?
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setDeleteId(null)}>Hủy</button>
              <button className="btn-delete-confirm" onClick={() => handleDelete(deleteId)}>
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        /* Toast */
        .toast {
          position: fixed; top: 20px; right: 20px; z-index: 9999;
          padding: 12px 20px; border-radius: 6px; font-size: 13px; font-weight: 500;
          cursor: pointer; display: flex; align-items: center; gap: 8px;
          animation: slideIn 0.2s ease;
        }
        @keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .toast.ok { background: #f0fff4; border: 1px solid #9ae6b4; color: #2d7a4f; }
        .toast.err { background: #fff5f5; border: 1px solid #fcc; color: #c8302a; }

        /* Page */
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
        .page-title { font-size: 22px; font-weight: 700; color: #0a0a0a; }
        .page-sub { font-size: 13px; color: #888; margin-top: 3px; }

        /* Toolbar */
        .toolbar { display: flex; gap: 12px; margin-bottom: 16px; }
        .search-input { padding: 9px 14px; border: 1px solid #e0e0e0; font-size: 13px; width: 280px; outline: none; border-radius: 6px; }
        .search-input:focus { border-color: #0a0a0a; }
        .filter-select { padding: 9px 14px; border: 1px solid #e0e0e0; font-size: 13px; outline: none; border-radius: 6px; background: #fff; cursor: pointer; }

        /* Table */
        .table-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; overflow: hidden; }
        .admin-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .admin-table th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #888; background: #fafafa; border-bottom: 1px solid #f0f0f0; }
        .admin-table td { padding: 14px 16px; border-bottom: 1px solid #f7f7f7; vertical-align: middle; }
        .admin-table tr:last-child td { border-bottom: none; }
        .admin-table tr:hover td { background: #fafafa; }
        .td-center { text-align: center; color: #888; padding: 40px; }
        .td-desc { max-width: 180px; font-size: 12px; color: #888; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* Voucher code */
        .voucher-code {
          font-family: 'Courier New', monospace;
          font-size: 13px; font-weight: 700;
          background: #f0f0f0; color: #0a0a0a;
          padding: 4px 10px; border-radius: 4px;
          letter-spacing: 0.06em;
        }

        /* Type badge */
        .type-badge { font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 20px; }
        .type-badge.percent { background: #fdf4ff; color: #7c3aed; }
        .type-badge.fixed { background: #fff7ed; color: #c2410c; }

        /* Expired */
        .expired-text { color: #e74c3c; }
        .expired-tag { font-size: 10px; font-weight: 700; background: #fee2e2; color: #c8302a; padding: 2px 6px; border-radius: 3px; margin-left: 4px; }

        /* Toggle button */
        .toggle-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 5px 12px; border-radius: 20px; border: none; cursor: pointer;
          font-size: 11px; font-weight: 600; transition: all 0.2s;
        }
        .toggle-btn.on { background: #f0fff4; color: #2d7a4f; }
        .toggle-btn.on:hover { background: #dcfce7; }
        .toggle-btn.off { background: #f5f5f5; color: #999; }
        .toggle-btn.off:hover { background: #e8e8e8; }
        .toggle-dot {
          width: 7px; height: 7px; border-radius: 50%;
        }
        .toggle-btn.on .toggle-dot { background: #2d7a4f; }
        .toggle-btn.off .toggle-dot { background: #bbb; }

        /* Action buttons */
        .action-btns { display: flex; gap: 8px; }
        .btn-edit { padding: 5px 12px; background: #eff6ff; color: #2563eb; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; }
        .btn-edit:hover { background: #dbeafe; }
        .btn-delete { padding: 5px 12px; background: #fff5f5; color: #c8302a; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; }
        .btn-delete:hover { background: #fee2e2; }
        .btn-primary { padding: 10px 20px; background: #0a0a0a; color: #fff; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: background 0.2s; }
        .btn-primary:hover:not(:disabled) { background: #333; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-cancel { padding: 10px 20px; background: #f5f5f5; color: #555; border: none; border-radius: 6px; font-size: 13px; cursor: pointer; }
        .btn-delete-confirm { padding: 10px 20px; background: #c8302a; color: #fff; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }

        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal { background: #fff; border-radius: 10px; width: 100%; max-width: 560px; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #f0f0f0; }
        .modal-header h2 { font-size: 16px; font-weight: 600; color: #0a0a0a; }
        .modal-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #888; padding: 4px; }
        .modal-body { padding: 24px; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px; border-top: 1px solid #f0f0f0; }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label { font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #555; }
        .field input, .field select { padding: 9px 12px; border: 1px solid #e0e0e0; font-size: 13px; outline: none; border-radius: 4px; font-family: inherit; transition: border-color 0.2s; }
        .field input:focus, .field select:focus { border-color: #0a0a0a; }

        /* Preview */
        .voucher-preview {
          margin-top: 16px; padding: 12px 16px;
          background: #fdf8f0; border: 1px dashed #e8d5a3; border-radius: 6px;
          display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
          font-size: 13px;
        }
        .preview-label { color: #aaa; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; }
        .preview-code { font-family: monospace; font-weight: 700; background: #fff; border: 1px solid #e8d5a3; padding: 3px 10px; border-radius: 4px; color: #0a0a0a; letter-spacing: 0.06em; }
        .preview-sep { color: #c8a96e; font-weight: 700; }
        .preview-value { color: #2d7a4f; font-weight: 600; }
      `}</style>
    </>
  );
}
