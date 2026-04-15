'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const API = '/api';

const STATUS_COLOR: Record<string, string> = {
  'Giao hàng thành công': '#2d7a4f',
  'Đã bàn giao cho đơn vị vận chuyển': '#b45309',
  'Đã xác nhận / Đang chuẩn bị hàng': '#1d4ed8',
  'Chờ xác nhận': '#888',
  'Đã hủy': '#c8302a',
};

const STATUS_SHORT: Record<string, string> = {
  'Giao hàng thành công': 'Thành công',
  'Đã bàn giao cho đơn vị vận chuyển': 'Đang giao',
  'Đã xác nhận / Đang chuẩn bị hàng': 'Đang xử lý',
  'Chờ xác nhận': 'Chờ xác nhận',
  'Đã hủy': 'Đã hủy',
};

function getLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
}

function getLast6Months() {
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
}

// Minimal bar chart drawn on canvas
function BarChart({ data, labels, color = '#c8a96e' }: { data: number[]; labels: string[]; color?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width = canvas.offsetWidth * 2;
    const H = canvas.height = canvas.offsetHeight * 2;
    ctx.clearRect(0, 0, W, H);
    const max = Math.max(...data, 1);
    const padL = 10, padR = 10, padT = 20, padB = 36;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const barW = chartW / data.length * 0.55;
    const gap = chartW / data.length;

    // Grid lines
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + chartH - (chartH / 4) * i;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    }

    data.forEach((val, i) => {
      const x = padL + gap * i + gap * 0.225;
      const barH = (val / max) * chartH;
      const y = padT + chartH - barH;

      // Bar
      ctx.fillStyle = color + 'cc';
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
      ctx.fill();

      // Value on top
      if (val > 0) {
        ctx.fillStyle = '#555';
        ctx.font = `${20}px -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        const label = val >= 1000000 ? (val / 1000000).toFixed(1) + 'M' : val >= 1000 ? (val / 1000).toFixed(0) + 'k' : String(val);
        ctx.fillText(label, x + barW / 2, y - 6);
      }

      // X label
      ctx.fillStyle = '#aaa';
      ctx.font = `${18}px -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + barW / 2, H - 8);
    });
  }, [data, labels, color]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />;
}

// Donut chart
function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const S = 240;
    canvas.width = S; canvas.height = S;
    const cx = S / 2, cy = S / 2, r = 90, inner = 55;
    const total = segments.reduce((s, g) => s + g.value, 0);
    if (total === 0) return;
    let angle = -Math.PI / 2;
    segments.forEach(seg => {
      const slice = (seg.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + slice);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      angle += slice;
    });
    // Hole
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    // Center text
    ctx.fillStyle = '#0a0a0a';
    ctx.font = 'bold 28px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(total), cx, cy + 6);
    ctx.fillStyle = '#aaa';
    ctx.font = '14px -apple-system, sans-serif';
    ctx.fillText('đơn', cx, cy + 22);
  }, [segments]);
  return <canvas ref={canvasRef} style={{ width: 120, height: 120 }} />;
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '6m'>('7d');

  useEffect(() => {
    Promise.all([
      fetch(`${API}/don_hang`).then(r => r.json()),
      fetch(`${API}/san_pham`).then(r => r.json()),
      fetch(`${API}/user`).then(r => r.json()),
      fetch(`${API}/chi_tiet_don_hang`).then(r => r.json()),
    ]).then(([ord, prods, usrs, details]) => {
      setOrders(ord);
      setProducts(prods);
      setUsers(usrs);
      setOrderDetails(details);
    }).finally(() => setLoading(false));
  }, []);

  // ── Tổng quan ──
  const totalRevenue = orders.filter(o => o.trang_thai === 'Giao hàng thành công').reduce((s, o) => s + (o.tong_tien || 0), 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;
  const totalUsers = users.filter(u => u.vai_tro === 'khach_hang').length;
  const pendingOrders = orders.filter(o => o.trang_thai === 'Chờ xác nhận').length;

  // ── Biểu đồ theo thời gian ──
  const chartLabels = timeRange === '7d'
    ? getLast7Days().map(d => d.slice(5)) // MM-DD
    : getLast6Months().map(d => d.slice(5)); // MM

  const revenueData = timeRange === '7d'
    ? getLast7Days().map(day =>
        orders.filter(o => o.ngay_dat?.slice(0, 10) === day && o.trang_thai === 'Giao hàng thành công')
          .reduce((s, o) => s + (o.tong_tien || 0), 0))
    : getLast6Months().map(month =>
        orders.filter(o => o.ngay_dat?.slice(0, 7) === month && o.trang_thai === 'Giao hàng thành công')
          .reduce((s, o) => s + (o.tong_tien || 0), 0));

  const orderCountData = timeRange === '7d'
    ? getLast7Days().map(day => orders.filter(o => o.ngay_dat?.slice(0, 10) === day).length)
    : getLast6Months().map(month => orders.filter(o => o.ngay_dat?.slice(0, 7) === month).length);

  // ── Trạng thái đơn hàng ──
  const statusGroups = Object.keys(STATUS_SHORT).map(status => ({
    label: STATUS_SHORT[status],
    value: orders.filter(o => o.trang_thai === status).length,
    color: STATUS_COLOR[status],
  })).filter(g => g.value > 0);

  // ── Top sản phẩm bán chạy ──
  const productSales: Record<number, number> = {};
  orderDetails.forEach(item => {
    if (item.id_sp) productSales[item.id_sp] = (productSales[item.id_sp] || 0) + (item.so_luong || 1);
  });
  const topProducts = Object.entries(productSales)
    .map(([id_sp, qty]) => ({
      product: products.find(p => p.id_sp === Number(id_sp)),
      qty,
    }))
    .filter(x => x.product)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // ── Đơn gần đây ──
  const recentOrders = [...orders].sort((a, b) => b.id_donhang - a.id_donhang).slice(0, 5);

  const CARDS = [
    { label: 'Doanh thu', value: (totalRevenue / 1000000).toFixed(1) + 'M đ', sub: 'đã giao thành công', color: '#2d7a4f', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', href: '/admin/orders' },
    { label: 'Đơn hàng', value: totalOrders, sub: `${pendingOrders} chờ xác nhận`, color: '#c8a96e', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2', href: '/admin/orders' },
    { label: 'Sản phẩm', value: totalProducts, sub: 'đang bán', color: '#2563eb', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', href: '/admin/products' },
    { label: 'Khách hàng', value: totalUsers, sub: 'đã đăng ký', color: '#7c3aed', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', href: '/admin/users' },
  ];

  return (
    <>
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Dashboard</h1>
          <p className="dash-sub">Tổng quan & thống kê hệ thống TORANO</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {CARDS.map(card => (
          <Link key={card.label} href={card.href} className="stat-card">
            <div className="stat-icon" style={{ background: card.color + '15', color: card.color }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={card.icon} />
              </svg>
            </div>
            <div>
              <p className="stat-label">{card.label}</p>
              <p className="stat-value" style={{ color: card.color }}>{loading ? '...' : card.value}</p>
              <p className="stat-sub">{card.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts row */}
      <div className="charts-row">
        {/* Revenue chart */}
        <div className="chart-card" style={{ flex: 2 }}>
          <div className="chart-header">
            <div>
              <h2 className="chart-title">Doanh thu</h2>
              <p className="chart-sub">Đơn giao thành công</p>
            </div>
            <div className="range-tabs">
              <button className={`range-btn ${timeRange === '7d' ? 'active' : ''}`} onClick={() => setTimeRange('7d')}>7 ngày</button>
              <button className={`range-btn ${timeRange === '6m' ? 'active' : ''}`} onClick={() => setTimeRange('6m')}>6 tháng</button>
            </div>
          </div>
          <div style={{ height: 180 }}>
            {!loading && <BarChart data={revenueData} labels={chartLabels} color="#c8a96e" />}
          </div>
        </div>

        {/* Order count chart */}
        <div className="chart-card" style={{ flex: 1 }}>
          <div className="chart-header">
            <div>
              <h2 className="chart-title">Số đơn hàng</h2>
              <p className="chart-sub">Tất cả trạng thái</p>
            </div>
          </div>
          <div style={{ height: 180 }}>
            {!loading && <BarChart data={orderCountData} labels={chartLabels} color="#2563eb" />}
          </div>
        </div>
      </div>

      {/* Status + Top products row */}
      <div className="mid-row">
        {/* Donut - status */}
        <div className="chart-card donut-card">
          <h2 className="chart-title" style={{ marginBottom: 4 }}>Trạng thái đơn hàng</h2>
          <p className="chart-sub" style={{ marginBottom: 16 }}>Phân bố theo trạng thái</p>
          {!loading && (
            <div className="donut-wrap">
              <DonutChart segments={statusGroups} />
              <div className="donut-legend">
                {statusGroups.map(g => (
                  <div key={g.label} className="legend-item">
                    <span className="legend-dot" style={{ background: g.color }} />
                    <span className="legend-label">{g.label}</span>
                    <span className="legend-val">{g.value}</span>
                    <span className="legend-pct">({orders.length ? Math.round(g.value / orders.length * 100) : 0}%)</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top sản phẩm */}
        <div className="chart-card top-products-card">
          <h2 className="chart-title" style={{ marginBottom: 4 }}>Sản phẩm bán chạy</h2>
          <p className="chart-sub" style={{ marginBottom: 16 }}>Theo số lượng đã bán</p>
          {loading ? <p style={{ color: '#aaa', fontSize: 13 }}>Đang tải...</p> : topProducts.length === 0 ? (
            <p style={{ color: '#aaa', fontSize: 13 }}>Chưa có dữ liệu</p>
          ) : (
            <div className="top-list">
              {topProducts.map((item, i) => {
                const maxQty = topProducts[0].qty;
                return (
                  <div key={i} className="top-item">
                    <span className="top-rank" style={{ color: i < 3 ? '#c8a96e' : '#bbb' }}>#{i + 1}</span>
                    {item.product.hinh_anh
                      ? <img src={item.product.hinh_anh} alt={item.product.ten_sp} className="top-thumb" />
                      : <div className="top-thumb-ph" />}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="top-name">{item.product.ten_sp}</p>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${(item.qty / maxQty) * 100}%`, background: i === 0 ? '#c8a96e' : '#e0e0e0' }} />
                      </div>
                    </div>
                    <span className="top-qty">{item.qty} đã bán</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent orders */}
      <div className="section">
        <div className="section-header">
          <h2 className="chart-title">Đơn hàng gần đây</h2>
          <Link href="/admin/orders" className="view-all">Xem tất cả →</Link>
        </div>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th><th>Ngày đặt</th><th>Khách hàng</th><th>Địa chỉ</th><th>Tổng tiền</th><th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="td-center">Đang tải...</td></tr>
              ) : recentOrders.map(order => {
                const nameMatch = order.note?.match(/by (.+?) </);
                const name = nameMatch ? nameMatch[1] : '—';
                const sc = STATUS_COLOR[order.trang_thai] || '#888';
                return (
                  <tr key={order.id}>
                    <td><span className="order-id">#{order.id_donhang}</span></td>
                    <td>{new Date(order.ngay_dat).toLocaleDateString('vi-VN')}</td>
                    <td><span style={{ fontWeight: 500 }}>{name}</span></td>
                    <td className="td-address">{order.dia_chi_nhan}</td>
                    <td><strong style={{ color: '#c8302a' }}>{order.tong_tien?.toLocaleString('vi-VN')}đ</strong></td>
                    <td>
                      <span className="status-badge" style={{ color: sc, background: sc + '18' }}>
                        {STATUS_SHORT[order.trang_thai] || order.trang_thai}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .dash-header { margin-bottom: 28px; }
        .dash-title { font-size: 24px; font-weight: 700; color: #0a0a0a; }
        .dash-sub { font-size: 13px; color: #888; margin-top: 4px; }

        /* STAT CARDS */
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 20px; }
        .stat-card { background: #fff; border: 1px solid #e8e8e8; padding: 18px 20px; border-radius: 10px; display: flex; align-items: center; gap: 14px; text-decoration: none; transition: box-shadow 0.2s, transform 0.15s; }
        .stat-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); transform: translateY(-1px); }
        .stat-icon { width: 46px; height: 46px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stat-label { font-size: 11px; color: #999; margin-bottom: 2px; font-weight: 500; letter-spacing: 0.04em; }
        .stat-value { font-size: 22px; font-weight: 700; line-height: 1.1; }
        .stat-sub { font-size: 11px; color: #bbb; margin-top: 2px; }

        /* CHARTS */
        .charts-row { display: flex; gap: 14px; margin-bottom: 14px; }
        .mid-row { display: flex; gap: 14px; margin-bottom: 14px; }
        .chart-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 10px; padding: 20px; }
        .chart-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
        .chart-title { font-size: 14px; font-weight: 600; color: #0a0a0a; }
        .chart-sub { font-size: 12px; color: #aaa; margin-top: 2px; }
        .range-tabs { display: flex; gap: 4px; background: #f5f5f5; border-radius: 6px; padding: 3px; }
        .range-btn { padding: 4px 12px; font-size: 12px; border: none; background: none; border-radius: 4px; cursor: pointer; color: #888; font-family: inherit; transition: all 0.15s; }
        .range-btn.active { background: #fff; color: #0a0a0a; font-weight: 600; box-shadow: 0 1px 4px rgba(0,0,0,0.1); }

        /* DONUT */
        .donut-card { flex: 1; }
        .donut-wrap { display: flex; align-items: center; gap: 20px; }
        .donut-legend { display: flex; flex-direction: column; gap: 8px; flex: 1; }
        .legend-item { display: flex; align-items: center; gap: 7px; font-size: 12px; }
        .legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .legend-label { flex: 1; color: #555; }
        .legend-val { font-weight: 600; color: #0a0a0a; }
        .legend-pct { color: #bbb; font-size: 11px; }

        /* TOP PRODUCTS */
        .top-products-card { flex: 1.4; }
        .top-list { display: flex; flex-direction: column; gap: 10px; }
        .top-item { display: flex; align-items: center; gap: 10px; }
        .top-rank { font-size: 12px; font-weight: 700; width: 22px; flex-shrink: 0; }
        .top-thumb { width: 36px; height: 46px; object-fit: cover; border-radius: 4px; flex-shrink: 0; border: 1px solid #f0f0f0; }
        .top-thumb-ph { width: 36px; height: 46px; background: #f0f0f0; border-radius: 4px; flex-shrink: 0; }
        .top-name { font-size: 12px; font-weight: 500; color: #0a0a0a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 5px; }
        .progress-bar { height: 5px; background: #f0f0f0; border-radius: 3px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 3px; transition: width 0.6s ease; }
        .top-qty { font-size: 11px; color: #888; white-space: nowrap; flex-shrink: 0; }

        /* RECENT ORDERS TABLE */
        .section { background: #fff; border: 1px solid #e8e8e8; border-radius: 10px; overflow: hidden; }
        .section-header { display: flex; justify-content: space-between; align-items: center; padding: 18px 24px; border-bottom: 1px solid #f0f0f0; }
        .view-all { font-size: 13px; color: #c8a96e; text-decoration: none; }
        .view-all:hover { text-decoration: underline; }
        .table-wrap { overflow-x: auto; }
        .admin-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .admin-table th { padding: 11px 20px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: #aaa; background: #fafafa; border-bottom: 1px solid #f0f0f0; }
        .admin-table td { padding: 13px 20px; border-bottom: 1px solid #f7f7f7; color: #333; }
        .admin-table tr:last-child td { border-bottom: none; }
        .admin-table tr:hover td { background: #fafafa; }
        .td-center { text-align: center; color: #aaa; padding: 32px; }
        .td-address { max-width: 160px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .order-id { font-weight: 700; color: #0a0a0a; }
        .status-badge { font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 20px; white-space: nowrap; }

        @media (max-width: 1100px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .charts-row { flex-direction: column; }
          .mid-row { flex-direction: column; }
        }
      `}</style>
    </>
  );
}
