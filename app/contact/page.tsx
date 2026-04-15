"use client";
import { useState } from "react";

interface FormState {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export default function Contact() {
  const [form, setForm] = useState<FormState>({
    name: "", email: "", phone: "", subject: "", message: "",
  });
  const [sent, setSent] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      alert("Vui lòng điền đầy đủ thông tin!");
      return;
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (response.ok) {
        setSent(true);
        alert(data.message);
      } else {
        alert(data.error);
      }
    } catch (error) {
      alert('Có lỗi xảy ra, vui lòng thử lại!');
    }
  };

  const STORES = [
    { city: "Hà Nội", address: "Tầng 8, Tòa nhà 311-313 Trường Chinh, P. Phương Liệt, Thanh Xuân", phone: "096 494 2121" },
    { city: "TP. Hồ Chí Minh", address: "123 Nguyễn Trãi, Phường Bến Thành, Quận 1", phone: "096 494 2122" },
    { city: "Đà Nẵng", address: "88 Lê Duẩn, Phường Thạch Thang, Hải Châu", phone: "096 494 2123" },
  ];

  return (
    <>
      {/* Hero */}
      <section className="contact-hero">
        <p className="contact-eyebrow">Kết nối với chúng tôi</p>
        <h1 className="contact-title">Liên Hệ</h1>
        <p className="contact-sub">Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn</p>
      </section>

      <div className="container contact-layout">
        {/* Form */}
        <div className="contact-form-side">
          <h2 className="form-heading">Gửi tin nhắn</h2>
          <p className="form-sub">Điền thông tin bên dưới, chúng tôi sẽ phản hồi trong vòng 24 giờ.</p>

          {sent ? (
            <div className="sent-success">
              <span className="sent-icon">✓</span>
              <h3>Gửi thành công!</h3>
              <p>Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi sớm nhất có thể.</p>
              <button
                className="btn-reset"
                onClick={() => {
                  setSent(false);
                  setForm({ name: "", email: "", phone: "", subject: "", message: "" });
                }}
              >
                Gửi tin nhắn khác
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Họ và tên *</label>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="Nguyễn Văn A" />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="example@email.com" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Số điện thoại</label>
                  <input name="phone" value={form.phone} onChange={handleChange} placeholder="0901 234 567" />
                </div>
                <div className="form-group">
                  <label>Chủ đề</label>
                  <select name="subject" value={form.subject} onChange={handleChange}>
                    <option value="">Chọn chủ đề...</option>
                    <option value="order">Đơn hàng</option>
                    <option value="return">Đổi trả</option>
                    <option value="product">Sản phẩm</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Nội dung *</label>
                <textarea name="message" value={form.message} onChange={handleChange} placeholder="Nhập nội dung tin nhắn..." rows={5} />
              </div>
              <button type="submit" className="btn-submit">Gửi tin nhắn</button>
            </form>
          )}
        </div>

        {/* Info */}
        <div className="contact-info-side">
          <h2 className="form-heading">Thông tin liên hệ</h2>
          <div className="info-cards">
            {[
              { icon: "📞", title: "Hotline", lines: ["096 494 2121", "Thứ 2 – CN: 8:00 – 22:00"] },
              { icon: "✉️", title: "Email", lines: ["hquocdong06@gmail.com", "Phản hồi trong 24h"] },
              { icon: "🕐", title: "Giờ làm việc", lines: ["Thứ 2 – Thứ 6: 8:00 – 18:00", "Thứ 7 – CN: 8:00 – 20:00"] },
            ].map((c) => (
              <div key={c.title} className="info-card">
                <span className="info-icon">{c.icon}</span>
                <div>
                  <p className="info-title">{c.title}</p>
                  {c.lines.map((l) => <p key={l} className="info-line">{l}</p>)}
                </div>
              </div>
            ))}
          </div>

          <div className="stores-section">
            <h3 className="stores-heading">Hệ thống cửa hàng</h3>
            <div className="stores-list">
              {STORES.map((s) => (
                <div key={s.city} className="store-item">
                  <p className="store-city">{s.city}</p>
                  <p className="store-address">{s.address}</p>
                  <p className="store-phone">{s.phone}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="social-section">
            <p className="social-heading">Theo dõi chúng tôi</p>
            <div className="social-btns">
              {["Facebook", "Instagram", "TikTok", "YouTube"].map((s) => (
                <a key={s} href="#" className="social-btn">{s}</a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="map-section">
        <div className="map-placeholder">
          <p className="map-text">📍 Bản đồ — 311-313 Trường Chinh, Hà Nội</p>
        </div>
      </div>

      <style>{`
        .contact-hero {
          background: #f5f2ee;
          text-align: center;
          padding: 80px 24px 60px;
          border-bottom: 1px solid #e8e8e8;
        }
        .contact-eyebrow {
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #c8a96e;
          font-weight: 600;
          margin-bottom: 14px;
        }
        .contact-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(48px, 5vw, 72px);
          font-weight: 300;
          color: #0a0a0a;
          margin-bottom: 16px;
        }
        .contact-sub { font-size: 15px; color: #888; }

        .container { max-width: 1300px; margin: 0 auto; padding: 0 24px; }
        .contact-layout {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 80px;
          padding-top: 60px;
          padding-bottom: 60px;
          align-items: start;
        }

        .form-heading {
          font-family: 'Cormorant Garamond', serif;
          font-size: 28px;
          font-weight: 400;
          color: #0a0a0a;
          margin-bottom: 8px;
        }
        .form-sub { font-size: 13px; color: #888; margin-bottom: 32px; line-height: 1.6; }

        .contact-form { display: flex; flex-direction: column; gap: 20px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #555;
        }
        .form-group input,
        .form-group select,
        .form-group textarea {
          border: 1px solid #e8e8e8;
          padding: 11px 14px;
          font-size: 14px;
          color: #0a0a0a;
          background: #fff;
          outline: none;
          transition: border-color 0.2s;
          font-family: inherit;
          resize: none;
        }
        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus { border-color: #0a0a0a; }
        .form-group input::placeholder,
        .form-group textarea::placeholder { color: #ccc; }

        .btn-submit {
          padding: 14px 40px;
          background: #0a0a0a;
          color: #fff;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
          border: none;
          font-family: inherit;
          transition: background 0.2s;
          align-self: flex-start;
        }
        .btn-submit:hover { background: #333; }

        .sent-success {
          text-align: center;
          padding: 60px 40px;
          border: 1px solid #e8e8e8;
        }
        .sent-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 56px; height: 56px;
          background: #c8a96e;
          color: #fff;
          border-radius: 50%;
          font-size: 22px;
          margin-bottom: 20px;
        }
        .sent-success h3 {
          font-family: 'Cormorant Garamond', serif;
          font-size: 26px;
          font-weight: 400;
          color: #0a0a0a;
          margin-bottom: 10px;
        }
        .sent-success p { font-size: 14px; color: #777; margin-bottom: 24px; }
        .btn-reset {
          padding: 10px 24px;
          background: transparent;
          border: 1px solid #0a0a0a;
          color: #0a0a0a;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
        }
        .btn-reset:hover { background: #0a0a0a; color: #fff; }

        .contact-info-side { padding-top: 44px; }
        .info-cards { display: flex; flex-direction: column; gap: 16px; margin-bottom: 32px; }
        .info-card {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 18px;
          background: #f9f7f4;
          border: 1px solid #e8e8e8;
        }
        .info-icon { font-size: 20px; flex-shrink: 0; margin-top: 2px; }
        .info-title { font-size: 13px; font-weight: 600; color: #0a0a0a; margin-bottom: 4px; }
        .info-line { font-size: 13px; color: #777; }

        .stores-heading {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #0a0a0a;
          margin-bottom: 16px;
          border-top: 1px solid #e8e8e8;
          padding-top: 24px;
        }
        .stores-list { display: flex; flex-direction: column; gap: 16px; }
        .store-item { padding-bottom: 16px; border-bottom: 1px solid #f0f0f0; }
        .store-city { font-size: 13px; font-weight: 600; color: #0a0a0a; margin-bottom: 3px; }
        .store-address { font-size: 12px; color: #777; margin-bottom: 2px; line-height: 1.5; }
        .store-phone { font-size: 12px; color: #c8a96e; font-weight: 500; }

        .social-section { margin-top: 28px; }
        .social-heading {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #555;
          margin-bottom: 12px;
        }
        .social-btns { display: flex; gap: 8px; flex-wrap: wrap; }
        .social-btn {
          padding: 7px 14px;
          border: 1px solid #e8e8e8;
          color: #555;
          text-decoration: none;
          font-size: 12px;
          font-weight: 500;
          transition: all 0.2s;
        }
        .social-btn:hover { border-color: #0a0a0a; color: #0a0a0a; }

        .map-placeholder {
          height: 280px;
          background: linear-gradient(135deg, #e8e0d5, #d4c9bc);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .map-text { font-size: 15px; color: #888; }

        @media (max-width: 768px) {
          .contact-layout { grid-template-columns: 1fr; gap: 40px; }
          .form-row { grid-template-columns: 1fr; }
          .contact-info-side { padding-top: 0; }
        }
      `}</style>
    </>
  );
}
