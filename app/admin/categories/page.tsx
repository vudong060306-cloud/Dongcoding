'use client';
import { useEffect, useState } from 'react';

const API = '/api';

export default function AdminCategories() {
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<{ open: boolean; mode: 'add' | 'edit'; data: any }>({ open: false, mode: 'add', data: { name: '' } });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = async () => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch(`${API}/danh_muc`);
      if (!response.ok) throw new Error('Không thể tải danh mục');
      const data = await response.json();
      setCats(data);
    } catch (err) {
      setCats([]);
      setError(err instanceof Error ? err.message : 'Lỗi khi tải danh mục');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === 'add') {
        const maxId = Math.max(...cats.map(c => c.id_dm), 0);
        await fetch(`${API}/danh_muc`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id_dm: maxId + 1, name: modal.data.name }),
        });
        setMsg({ type: 'ok', text: 'Thêm danh mục thành công' });
      } else {
        await fetch(`${API}/danh_muc/${modal.data.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: modal.data.name }),
        });
        setMsg({ type: 'ok', text: 'Cập nhật thành công' });
      }
      setModal((m) => ({ ...m, open: false }));
      await load();
    } catch (err) {
      setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi khi lưu' });
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${API}/danh_muc/${id}`, { method: 'DELETE' });
      setDeleteId(null);
      await load();
      setMsg({ type: 'ok', text: 'Đã xóa danh mục' });
    } catch (err) {
      setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi khi xóa' });
    }
  };

  return (
    <>
      {msg && (
        <div className={`toast ${msg.type}`} onClick={() => setMsg(null)}>
          {msg.text} ✕
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Quản lý danh mục</h1>
          <p className="page-sub">{cats.length} danh mục</p>
        </div>
        <button className="btn-primary" onClick={() => setModal({ open: true, mode: 'add', data: { name: '' } })}>
          + Thêm danh mục
        </button>
      </div>

      {error && !loading && (
        <div className="state-msg error-msg">
          Lỗi: {error}
          <br />
          <small>Hãy chắc chắn Next.js server đang chạy và API `/api` có thể truy cập.</small>
        </div>
      )}

      <div className="table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên danh mục</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="td-center">
                  Đang tải...
                </td>
              </tr>
            ) : (
              cats.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <span style={{ color: '#888', fontSize: 12 }}>#{cat.id_dm}</span>
                  </td>
                  <td>
                    <strong>{cat.name}</strong>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-edit" onClick={() => setModal({ open: true, mode: 'edit', data: { ...cat } })}>
                        Sửa
                      </button>
                      <button className="btn-delete" onClick={() => setDeleteId(cat.id)}>
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal.open && (
        <div className="modal-overlay" onClick={() => setModal((m) => ({ ...m, open: false }))}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal.mode === 'add' ? 'Thêm danh mục' : 'Sửa danh mục'}</h2>
              <button className="modal-close" onClick={() => setModal((m) => ({ ...m, open: false }))}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="field">
                <label>Tên danh mục *</label>
                <input
                  value={modal.data.name}
                  onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, name: e.target.value } }))}
                  placeholder="VD: Áo, Quần, Phụ kiện..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setModal((m) => ({ ...m, open: false }))}>
                Hủy
              </button>
              <button className="btn-primary" onClick={handleSave} disabled={saving || !modal.data.name}>
                {saving ? 'Đang lưu...' : modal.mode === 'add' ? 'Thêm' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 360 }}>
            <div className="modal-header">
              <h2>Xác nhận xóa</h2>
              <button className="modal-close" onClick={() => setDeleteId(null)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 14, color: '#555' }}>
                Xóa danh mục này sẽ ảnh hưởng đến các sản phẩm liên quan. Tiếp tục?
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setDeleteId(null)}>
                Hủy
              </button>
              <button className="btn-delete-confirm" onClick={() => handleDelete(deleteId)}>
                Xác nhận xóa
              </button>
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
        .table-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; overflow: hidden; }
        .admin-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .admin-table th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #888; background: #fafafa; border-bottom: 1px solid #f0f0f0; }
        .admin-table td { padding: 14px 16px; border-bottom: 1px solid #f7f7f7; }
        .admin-table tr:last-child td { border-bottom: none; }
        .admin-table tr:hover td { background: #fafafa; }
        .td-center { text-align: center; color: #888; padding: 40px; }
        .action-btns { display: flex; gap: 8px; }
        .btn-edit { padding: 5px 12px; background: #eff6ff; color: #2563eb; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; }
        .btn-delete { padding: 5px 12px; background: #fff5f5; color: #c8302a; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; }
        .btn-primary { padding: 10px 20px; background: #0a0a0a; color: #fff; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-cancel { padding: 10px 20px; background: #f5f5f5; color: #555; border: none; border-radius: 6px; font-size: 13px; cursor: pointer; }
        .btn-delete-confirm { padding: 10px 20px; background: #c8302a; color: #fff; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal { background: #fff; border-radius: 10px; width: 100%; max-width: 440px; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #f0f0f0; }
        .modal-header h2 { font-size: 16px; font-weight: 600; color: #0a0a0a; }
        .modal-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #888; }
        .modal-body { padding: 24px; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px; border-top: 1px solid #f0f0f0; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label { font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #555; }
        .field input { padding: 10px 12px; border: 1px solid #e0e0e0; font-size: 13px; outline: none; border-radius: 4px; font-family: inherit; }
        .field input:focus { border-color: #0a0a0a; }
        .state-msg { margin: 16px 0; padding: 16px; border-radius: 8px; background: #fff5f5; color: #c8302a; border: 1px solid #fcc; font-size: 14px; }
        .error-msg code { display: inline-block; margin-top: 8px; background: #f5f5f5; padding: 2px 6px; border-radius: 4px; }
      `}</style>
    </>
  );
}
