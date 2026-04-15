'use client';
import { useEffect, useState } from 'react';

const API = '/api';

const EMPTY_USER = { ho_ten: '', email: '', mat_khau: '', sdt: '', dia_chi: '', vai_tro: 'khach_hang' };

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [modal, setModal] = useState<{ open: boolean; mode: 'add' | 'edit'; data: any }>({ open: false, mode: 'add', data: EMPTY_USER });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = () => {
    setLoading(true);
    fetch(`${API}/user`).then(r => r.json()).then(setUsers).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = users.filter(u => {
    const matchSearch = u.ho_ten?.toLowerCase().includes(search.toLowerCase())
      || u.email?.toLowerCase().includes(search.toLowerCase())
      || u.sdt?.includes(search);
    const matchRole = !filterRole || u.vai_tro === filterRole;
    return matchSearch && matchRole;
  });

  const openAdd = () => {
    const maxId = Math.max(...users.map(u => u.id_user || 0), 0);
    setModal({ open: true, mode: 'add', data: { ...EMPTY_USER, id_user: maxId + 1 } });
  };

  const openEdit = (u: any) => setModal({ open: true, mode: 'edit', data: { ...u } });
  const closeModal = () => setModal(m => ({ ...m, open: false }));

  const handleSave = async () => {
    if (!modal.data.ho_ten || !modal.data.email) return;
    setSaving(true);
    try {
      if (modal.mode === 'add') {
        await fetch(`${API}/user`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(modal.data),
        });
        setMsg({ type: 'ok', text: 'Thêm người dùng thành công' });
      } else {
        await fetch(`${API}/user/${modal.data.id}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(modal.data),
        });
        setMsg({ type: 'ok', text: 'Cập nhật thành công' });
      }
      closeModal(); load();
    } catch { setMsg({ type: 'err', text: 'Lỗi khi lưu' }); }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    await fetch(`${API}/user/${id}`, { method: 'DELETE' });
    setDeleteId(null); load();
    setMsg({ type: 'ok', text: 'Đã xóa người dùng' });
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setModal(m => ({ ...m, data: { ...m.data, [field]: e.target.value } }));

  return (
    <>
      {msg && <div className={`toast ${msg.type}`} onClick={() => setMsg(null)}>{msg.text} ✕</div>}

      <div className="page-header">
        <div>
          <h1 className="page-title">Quản lý người dùng</h1>
          <p className="page-sub">
            {users.length} người dùng · {users.filter(u => u.vai_tro === 'admin').length} admin · {users.filter(u => u.vai_tro === 'khach_hang').length} khách hàng
          </p>
        </div>
        <button className="btn-primary" onClick={openAdd}>+ Thêm người dùng</button>
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="Tìm theo tên, email, SĐT..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="filter-select" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
          <option value="">Tất cả vai trò</option>
          <option value="admin">Admin</option>
          <option value="khach_hang">Khách hàng</option>
        </select>
      </div>

      <div className="table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th><th>Họ tên</th><th>Email</th><th>SĐT</th><th>Địa chỉ</th><th>Vai trò</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="td-center">Đang tải...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="td-center">Không tìm thấy người dùng</td></tr>
            ) : filtered.map(u => (
              <tr key={u.id}>
                <td><span className="user-id">#{u.id_user}</span></td>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">{u.ho_ten?.charAt(0).toUpperCase()}</div>
                    <span className="user-name">{u.ho_ten}</span>
                  </div>
                </td>
                <td>{u.email}</td>
                <td>{u.sdt || '—'}</td>
                <td className="td-address">{u.dia_chi || '—'}</td>
                <td>
                  <span className={`role-badge ${u.vai_tro === 'admin' ? 'admin' : 'user'}`}>
                    {u.vai_tro === 'admin' ? 'Admin' : 'Khách hàng'}
                  </span>
                </td>
                <td>
                  <div className="action-btns">
                    <button className="btn-edit" onClick={() => openEdit(u)}>Sửa</button>
                    <button className="btn-delete" onClick={() => setDeleteId(u.id)}>Xóa</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Add/Edit */}
      {modal.open && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal.mode === 'add' ? 'Thêm người dùng' : 'Sửa người dùng'}</h2>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field">
                  <label>Họ tên *</label>
                  <input value={modal.data.ho_ten} onChange={set('ho_ten')} placeholder="Nguyễn Văn A" />
                </div>
                <div className="field">
                  <label>Email *</label>
                  <input type="email" value={modal.data.email} onChange={set('email')} placeholder="email@example.com" />
                </div>
                <div className="field">
                  <label>Mật khẩu {modal.mode === 'edit' && <span style={{ fontWeight: 400, color: '#aaa' }}>(để trống nếu không đổi)</span>}</label>
                  <input type="password" value={modal.data.mat_khau || ''} onChange={set('mat_khau')} placeholder="••••••••" />
                </div>
                <div className="field">
                  <label>Số điện thoại</label>
                  <input value={modal.data.sdt || ''} onChange={set('sdt')} placeholder="0901234567" />
                </div>
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>Địa chỉ</label>
                  <input value={modal.data.dia_chi || ''} onChange={set('dia_chi')} placeholder="123 Nguyễn Huệ, Q.1, TP.HCM" />
                </div>
                <div className="field">
                  <label>Vai trò</label>
                  <select value={modal.data.vai_tro} onChange={set('vai_tro')}>
                    <option value="khach_hang">Khách hàng</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>Hủy</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving || !modal.data.ho_ten || !modal.data.email}>
                {saving ? 'Đang lưu...' : modal.mode === 'add' ? 'Thêm người dùng' : 'Lưu thay đổi'}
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
              <p style={{ color: '#555', fontSize: 14 }}>Bạn có chắc muốn xóa người dùng này? Hành động này không thể hoàn tác.</p>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setDeleteId(null)}>Hủy</button>
              <button className="btn-delete-confirm" onClick={() => handleDelete(deleteId)}>Xác nhận xóa</button>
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
        .toolbar { display: flex; gap: 12px; margin-bottom: 16px; }
        .search-input { padding: 9px 14px; border: 1px solid #e0e0e0; font-size: 13px; width: 280px; outline: none; border-radius: 6px; }
        .search-input:focus { border-color: #0a0a0a; }
        .filter-select { padding: 9px 14px; border: 1px solid #e0e0e0; font-size: 13px; outline: none; border-radius: 6px; background: #fff; cursor: pointer; }
        .table-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; overflow: hidden; }
        .admin-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .admin-table th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #888; background: #fafafa; border-bottom: 1px solid #f0f0f0; }
        .admin-table td { padding: 13px 16px; border-bottom: 1px solid #f7f7f7; vertical-align: middle; }
        .admin-table tr:last-child td { border-bottom: none; }
        .admin-table tr:hover td { background: #fafafa; }
        .td-center { text-align: center; color: #888; padding: 40px; }
        .td-address { max-width: 160px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .user-id { font-size: 12px; color: #999; }
        .user-info { display: flex; align-items: center; gap: 10px; }
        .user-avatar { width: 32px; height: 32px; border-radius: 50%; background: #0a0a0a; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0; }
        .user-name { font-weight: 500; color: #0a0a0a; }
        .role-badge { font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 20px; }
        .role-badge.admin { background: #fdf4ff; color: #7c3aed; }
        .role-badge.user { background: #f0f9ff; color: #0369a1; }
        .action-btns { display: flex; gap: 8px; }
        .btn-edit { padding: 5px 12px; background: #f0f4ff; color: #2563eb; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; }
        .btn-edit:hover { background: #dbeafe; }
        .btn-delete { padding: 5px 12px; background: #fff5f5; color: #c8302a; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; }
        .btn-delete:hover { background: #fee2e2; }
        .btn-primary { padding: 10px 20px; background: #0a0a0a; color: #fff; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
        .btn-primary:hover:not(:disabled) { background: #333; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-cancel { padding: 10px 20px; background: #f5f5f5; color: #555; border: none; border-radius: 6px; font-size: 13px; cursor: pointer; }
        .btn-delete-confirm { padding: 10px 20px; background: #c8302a; color: #fff; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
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
      `}</style>
    </>
  );
}
