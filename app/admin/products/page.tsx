'use client';
import { useEffect, useState, type ChangeEvent } from 'react';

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

interface DanhMuc { id: string; id_dm: number; name: string; }

const EMPTY: Omit<SanPham, 'id'> = { id_sp: 0, id_dm: 1, ten_sp: '', hinh_anh: '', mo_ta: '', gia_ban: 0 };

export default function AdminProducts() {
  const [products, setProducts] = useState<SanPham[]>([]);
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ open: boolean; mode: 'add' | 'edit'; data: any }>({ open: false, mode: 'add', data: EMPTY });
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    const [p, c] = await Promise.all([
      fetch(`${API}/san_pham`).then(r => r.json()),
      fetch(`${API}/danh_muc`).then(r => r.json()),
    ]);
    setProducts(p); setCategories(c); setLoading(false);
  };

  const uploadImage = async (file: File) => {
    if (!file.type.startsWith('image/')) throw new Error('Chỉ chọn file ảnh');
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.message || 'Upload ảnh thất bại');
    return data.url as string;
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Vui lòng chọn file ảnh');
      return;
    }
    setUploadError(null);
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setUploadingImage(true);
    try {
      const url = await uploadImage(file);
      setModal(m => ({ ...m, data: { ...m.data, hinh_anh: url } }));
      setImagePreview(url);
    } catch (error: any) {
      setUploadError(error?.message || 'Upload ảnh thất bại');
    } finally {
      setUploadingImage(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = products.filter(p =>
    p.ten_sp.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setImagePreview(null);
    setUploadError(null);
    setModal({ open: true, mode: 'add', data: { ...EMPTY, id_sp: Math.max(...products.map(p => p.id_sp), 0) + 1 } });
  };

  const openEdit = (p: SanPham) => {
    setImagePreview(p.hinh_anh || null);
    setUploadError(null);
    setModal({ open: true, mode: 'edit', data: { ...p } });
  };

  const closeModal = () => setModal(m => ({ ...m, open: false }));

  const handleSave = async () => {
    setSaving(true); setMsg(null);
    try {
      if (modal.mode === 'add') {
        await fetch(`${API}/san_pham`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(modal.data) });
        setMsg({ type: 'ok', text: 'Thêm sản phẩm thành công' });
      } else {
        await fetch(`${API}/san_pham/${modal.data.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(modal.data) });
        setMsg({ type: 'ok', text: 'Cập nhật thành công' });
      }
      closeModal(); load();
    } catch { setMsg({ type: 'err', text: 'Lỗi khi lưu' }); }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    await fetch(`${API}/san_pham/${id}`, { method: 'DELETE' });
    setDeleteId(null); load();
    setMsg({ type: 'ok', text: 'Đã xóa sản phẩm' });
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setModal(m => ({ ...m, data: { ...m.data, [field]: field.includes('gia') || field === 'id_dm' || field === 'id_sp' ? Number(e.target.value) : e.target.value } }));

  const getCatName = (id_dm: number) => categories.find(c => c.id_dm === id_dm)?.name || '—';
  const previewSrc = imagePreview || modal.data.hinh_anh;

  return (
    <>
      {msg && (
        <div className={`toast ${msg.type}`} onClick={() => setMsg(null)}>{msg.text} ✕</div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Quản lý sản phẩm</h1>
          <p className="page-sub">{products.length} sản phẩm</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>+ Thêm sản phẩm</button>
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="Tìm kiếm sản phẩm..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Ảnh</th><th>Tên sản phẩm</th><th>Danh mục</th>
              <th>Giá bán</th><th>Giá gốc</th><th>Giảm</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="td-center">Đang tải...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="td-center">Không tìm thấy sản phẩm</td></tr>
            ) : filtered.map(p => (
              <tr key={`${p.id}-${p.id_sp}`}>
                <td>
                  {p.hinh_anh
                    ? <img src={p.hinh_anh} alt={p.ten_sp} className="product-thumb" />
                    : <div className="thumb-placeholder">?</div>}
                </td>
                <td><span className="product-name">{p.ten_sp}</span></td>
                <td><span className="cat-badge">{getCatName(p.id_dm)}</span></td>
                <td><strong className="price-red">{p.gia_ban.toLocaleString('vi-VN')}đ</strong></td>
                <td>{p.gia_goc ? <span className="price-old">{p.gia_goc.toLocaleString('vi-VN')}đ</span> : '—'}</td>
                <td>{p.giam_gia ? <span className="discount-badge">-{p.giam_gia}%</span> : '—'}</td>
                <td>
                  <div className="action-btns">
                    <button className="btn-edit" onClick={() => openEdit(p)}>Sửa</button>
                    <button className="btn-delete" onClick={() => setDeleteId(p.id)}>Xóa</button>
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
              <h2>{modal.mode === 'add' ? 'Thêm sản phẩm' : 'Sửa sản phẩm'}</h2>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field">
                  <label>Tên sản phẩm *</label>
                  <input value={modal.data.ten_sp} onChange={set('ten_sp')} placeholder="Tên sản phẩm" />
                </div>
                <div className="field">
                  <label>Danh mục *</label>
                  <select value={modal.data.id_dm} onChange={set('id_dm')}>
                    {categories.map(c => <option key={c.id} value={c.id_dm}>{c.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Giá bán *</label>
                  <input type="number" value={modal.data.gia_ban} onChange={set('gia_ban')} />
                </div>
                <div className="field">
                  <label>Giá gốc</label>
                  <input type="number" value={modal.data.gia_goc || ''} onChange={set('gia_goc')} placeholder="Không bắt buộc" />
                </div>
                <div className="field">
                  <label>Ảnh sản phẩm</label>
                  <input type="file" accept="image/*" onChange={handleImageFileChange} />
                  <p className="field-hint">Chọn file ảnh để upload. Nếu muốn, bạn vẫn có thể dán URL ảnh bên dưới.</p>
                  {uploadError && <p className="field-error">{uploadError}</p>}
                </div>
                <div className="field">
                  <label>Đường dẫn ảnh (URL)</label>
                  <input value={modal.data.hinh_anh} onChange={set('hinh_anh')} placeholder="/images/ten-anh.png" />
                </div>
              </div>
              <div className="field" style={{ marginTop: 14 }}>
                <label>Mô tả</label>
                <textarea rows={3} value={modal.data.mo_ta} onChange={set('mo_ta')} placeholder="Mô tả sản phẩm..." />
              </div>
              {previewSrc && (
                <div style={{ marginTop: 12 }}>
                  <p style={{ fontSize: 11, color: '#888', marginBottom: 6 }}>Preview ảnh:</p>
                  <img src={previewSrc} alt="preview" style={{ height: 80, objectFit: 'cover', border: '1px solid #e8e8e8' }} />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>Hủy</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving || uploadingImage || !modal.data.ten_sp || !modal.data.gia_ban}>
                {saving || uploadingImage ? 'Đang lưu...' : modal.mode === 'add' ? 'Thêm sản phẩm' : 'Lưu thay đổi'}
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
              <p style={{ color: '#555', fontSize: 14 }}>Bạn có chắc muốn xóa sản phẩm này? Hành động này không thể hoàn tác.</p>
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
        .toolbar { margin-bottom: 16px; }
        .search-input { padding: 9px 14px; border: 1px solid #e0e0e0; font-size: 13px; width: 300px; outline: none; border-radius: 6px; }
        .search-input:focus { border-color: #0a0a0a; }

        .table-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; overflow: hidden; }
        .admin-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .admin-table th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #888; background: #fafafa; border-bottom: 1px solid #f0f0f0; }
        .admin-table td { padding: 12px 16px; border-bottom: 1px solid #f7f7f7; vertical-align: middle; }
        .admin-table tr:last-child td { border-bottom: none; }
        .admin-table tr:hover td { background: #fafafa; }
        .td-center { text-align: center; color: #888; padding: 40px; }

        .product-thumb { width: 52px; height: 64px; object-fit: cover; border-radius: 4px; border: 1px solid #f0f0f0; }
        .thumb-placeholder { width: 52px; height: 64px; background: #f5f5f5; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #ccc; }
        .product-name { font-weight: 500; color: #0a0a0a; }
        .cat-badge { font-size: 11px; padding: 2px 8px; background: #f0f4ff; color: #2563eb; border-radius: 20px; }
        .price-red { color: #c8302a; }
        .price-old { color: #bbb; text-decoration: line-through; font-size: 12px; }
        .discount-badge { background: #c8a96e22; color: #c8a96e; font-size: 11px; padding: 2px 6px; border-radius: 4px; font-weight: 600; }

        .action-btns { display: flex; gap: 8px; }
        .btn-edit { padding: 5px 12px; background: #f0f4ff; color: #2563eb; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; transition: background 0.15s; }
        .btn-edit:hover { background: #dbeafe; }
        .btn-delete { padding: 5px 12px; background: #fff5f5; color: #c8302a; border: none; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; transition: background 0.15s; }
        .btn-delete:hover { background: #fee2e2; }

        .btn-primary { padding: 10px 20px; background: #0a0a0a; color: #fff; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: background 0.2s; }
        .btn-primary:hover:not(:disabled) { background: #333; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-cancel { padding: 10px 20px; background: #f5f5f5; color: #555; border: none; border-radius: 6px; font-size: 13px; cursor: pointer; }
        .btn-delete-confirm { padding: 10px 20px; background: #c8302a; color: #fff; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal { background: #fff; border-radius: 10px; width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #f0f0f0; }
        .modal-header h2 { font-size: 16px; font-weight: 600; color: #0a0a0a; }
        .modal-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #888; padding: 4px; }
        .modal-body { padding: 24px; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px; border-top: 1px solid #f0f0f0; }

        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label { font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #555; }
        .field input, .field select, .field textarea { padding: 9px 12px; border: 1px solid #e0e0e0; font-size: 13px; outline: none; border-radius: 4px; font-family: inherit; transition: border-color 0.2s; }
        .field input:focus, .field select:focus, .field textarea:focus { border-color: #0a0a0a; }
        .field textarea { resize: vertical; }
        .field-hint { margin: 6px 0 0; font-size: 11px; color: #777; }
        .field-error { margin: 6px 0 0; font-size: 11px; color: #c8302a; }
      `}</style>
    </>
  );
}
