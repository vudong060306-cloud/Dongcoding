export default function About() {
  return (
    <>
      {/* Hero */}
      <section className="about-hero">
        <div className="about-hero-content">
          <p className="about-eyebrow">Câu chuyện thương hiệu</p>
          <h1 className="about-hero-title">Về TORANO</h1>
          <p className="about-hero-sub">
            Định nghĩa lại phong cách nam Việt — tinh tế, hiện đại và đậm bản sắc
          </p>
        </div>
        <div className="about-hero-visual">
          <div className="about-hero-shape" />
          <div className="about-hero-card">
            <span className="about-hero-year">2015</span>
            <span className="about-hero-founded">Thành lập</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="about-stats">
        <div className="container">
          <div className="stats-grid">
            {[
              { number: "10+", label: "Năm kinh nghiệm" },
              { number: "50+", label: "Cửa hàng toàn quốc" },
              { number: "500K+", label: "Khách hàng tin dùng" },
              { number: "1000+", label: "Mẫu thiết kế mỗi năm" },
            ].map((s) => (
              <div key={s.label} className="stat-item">
                <p className="stat-number">{s.number}</p>
                <p className="stat-label">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="about-section">
        <div className="container about-story">
          <div className="about-story-img">
            <div className="story-img-placeholder">
              <span>TORANO<br/>Since 2015</span>
            </div>
          </div>
          <div className="about-story-text">
            <p className="section-eyebrow">Câu chuyện của chúng tôi</p>
            <h2 className="section-title">Bắt đầu từ niềm đam mê</h2>
            <p>
              TORANO ra đời năm 2015 với một sứ mệnh rõ ràng: mang đến cho người đàn ông Việt Nam
              những trang phục chất lượng cao, phong cách hiện đại mà không cần chi trả quá nhiều.
            </p>
            <p>
              Chúng tôi tin rằng ăn mặc tốt không phải là đặc quyền — mà là quyền của tất cả mọi người.
              Mỗi sản phẩm TORANO đều được nghiên cứu kỹ lưỡng về chất liệu, đường may và kiểu dáng
              để đảm bảo sự thoải mái và thẩm mỹ cao nhất.
            </p>
            <p>
              Từ một cửa hàng nhỏ tại Hà Nội, TORANO đã phát triển thành chuỗi thời trang nam hàng đầu
              với hơn 50 cửa hàng trên toàn quốc và cộng đồng khách hàng trung thành lên đến nửa triệu người.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="about-section about-section-alt">
        <div className="container">
          <div className="section-center">
            <p className="section-eyebrow">Giá trị cốt lõi</p>
            <h2 className="section-title">Những gì chúng tôi tin tưởng</h2>
          </div>
          <div className="values-grid">
            {[
              { icon: "✦", title: "Chất lượng trước tiên", desc: "Mỗi sản phẩm đều trải qua quy trình kiểm định nghiêm ngặt trước khi đến tay khách hàng." },
              { icon: "◈", title: "Thiết kế có chủ đích", desc: "Không theo xu hướng nhất thời — chúng tôi tạo ra những thiết kế bền vững theo thời gian." },
              { icon: "❋", title: "Khách hàng là trung tâm", desc: "Mọi quyết định đều xuất phát từ nhu cầu và trải nghiệm thực tế của khách hàng." },
              { icon: "◇", title: "Bền vững & Trách nhiệm", desc: "Cam kết sử dụng nguyên liệu thân thiện môi trường và quy trình sản xuất có trách nhiệm." },
            ].map((v) => (
              <div key={v.title} className="value-card">
                <span className="value-icon">{v.icon}</span>
                <h3 className="value-title">{v.title}</h3>
                <p className="value-desc">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="about-section">
        <div className="container">
          <div className="section-center">
            <p className="section-eyebrow">Đội ngũ</p>
            <h2 className="section-title">Những người đứng sau TORANO</h2>
          </div>
          <div className="team-grid">
            {[
              { name: "Nguyễn Minh Tuấn", role: "CEO & Nhà sáng lập" },
              { name: "Trần Thị Hương", role: "Giám đốc Sáng tạo" },
              { name: "Lê Quang Hải", role: "Giám đốc Vận hành" },
              { name: "Phạm Thu Nga", role: "Trưởng phòng Thiết kế" },
            ].map((m) => (
              <div key={m.name} className="team-card">
                <div className="team-avatar" />
                <p className="team-name">{m.name}</p>
                <p className="team-role">{m.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="about-cta">
        <div className="container">
          <h2 className="about-cta-title">Sẵn sàng khám phá TORANO?</h2>
          <p className="about-cta-sub">Hàng ngàn mẫu thiết kế đang chờ bạn</p>
          <a href="/product" className="about-cta-btn">Xem bộ sưu tập</a>
        </div>
      </section>

      <style>{`
        /* ===== HERO ===== */
        .about-hero {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 440px;
          background: #f5f2ee;
          overflow: hidden;
        }
        .about-hero-content {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 60px 80px 80px;
        }
        .about-eyebrow {
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #c8a96e;
          font-weight: 600;
          margin-bottom: 14px;
        }
        .about-hero-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(48px, 5vw, 72px);
          font-weight: 300;
          line-height: 1.05;
          color: #0a0a0a;
          margin-bottom: 20px;
        }
        .about-hero-sub {
          font-size: 15px;
          color: #555;
          line-height: 1.8;
          max-width: 400px;
        }
        .about-hero-visual {
          position: relative;
          background: linear-gradient(135deg, #e0d9d0, #ccc3b8);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .about-hero-shape {
          position: absolute;
          width: 320px; height: 320px;
          border-radius: 50%;
          background: rgba(200,169,110,0.15);
          top: -60px; right: -60px;
        }
        .about-hero-card {
          position: relative;
          z-index: 2;
          background: rgba(255,255,255,0.5);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255,255,255,0.7);
          padding: 40px 60px;
          text-align: center;
        }
        .about-hero-year {
          display: block;
          font-family: 'Cormorant Garamond', serif;
          font-size: 72px;
          font-weight: 300;
          color: #0a0a0a;
          line-height: 1;
        }
        .about-hero-founded {
          display: block;
          font-size: 12px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #888;
          margin-top: 8px;
        }

        /* ===== STATS ===== */
        .about-stats {
          background: #0a0a0a;
          padding: 56px 0;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
          text-align: center;
        }
        .stat-number {
          font-family: 'Cormorant Garamond', serif;
          font-size: 48px;
          font-weight: 300;
          color: #c8a96e;
          line-height: 1;
          margin-bottom: 8px;
        }
        .stat-label { font-size: 13px; color: #777; letter-spacing: 0.04em; }

        /* ===== SECTIONS ===== */
        .about-section { padding: 80px 0; }
        .about-section-alt { background: #f9f7f4; }
        .container { max-width: 1300px; margin: 0 auto; padding: 0 24px; }

        .section-eyebrow {
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #c8a96e;
          font-weight: 600;
          margin-bottom: 12px;
        }
        .section-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 36px;
          font-weight: 400;
          color: #0a0a0a;
          margin-bottom: 28px;
        }
        .section-center { text-align: center; margin-bottom: 48px; }
        .section-center .section-title { margin-bottom: 0; }

        /* Story */
        .about-story {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: center;
        }
        .about-story-img { position: relative; }
        .story-img-placeholder {
          background: linear-gradient(135deg, #e8e0d5, #d4c9bc);
          aspect-ratio: 4/5;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          font-family: 'Cormorant Garamond', serif;
          font-size: 24px;
          color: rgba(0,0,0,0.2);
          line-height: 1.6;
          letter-spacing: 0.08em;
        }
        .about-story-text p {
          font-size: 15px;
          color: #555;
          line-height: 1.9;
          margin-bottom: 16px;
        }

        /* Values */
        .values-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
        }
        .value-card {
          padding: 32px 24px;
          background: #fff;
          border: 1px solid #e8e8e8;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .value-card:hover {
          border-color: #c8a96e;
          box-shadow: 0 8px 32px rgba(0,0,0,0.06);
        }
        .value-icon {
          display: block;
          font-size: 24px;
          color: #c8a96e;
          margin-bottom: 16px;
        }
        .value-title {
          font-size: 15px;
          font-weight: 600;
          color: #0a0a0a;
          margin-bottom: 10px;
        }
        .value-desc { font-size: 13px; color: #777; line-height: 1.7; }

        /* Team */
        .team-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
          text-align: center;
        }
        .team-avatar {
          background: linear-gradient(135deg, #e8e0d5, #d4c9bc);
          aspect-ratio: 1;
          border-radius: 50%;
          margin: 0 auto 16px;
          width: 120px;
        }
        .team-name { font-size: 15px; font-weight: 600; color: #0a0a0a; margin-bottom: 4px; }
        .team-role { font-size: 13px; color: #888; }

        /* CTA */
        .about-cta {
          background: #0a0a0a;
          padding: 80px 24px;
          text-align: center;
        }
        .about-cta-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 44px;
          font-weight: 300;
          color: #fff;
          margin-bottom: 12px;
        }
        .about-cta-sub { font-size: 15px; color: #666; margin-bottom: 32px; }
        .about-cta-btn {
          display: inline-block;
          padding: 14px 40px;
          background: #c8a96e;
          color: #fff;
          text-decoration: none;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          transition: background 0.2s;
        }
        .about-cta-btn:hover { background: #a8893e; }

        /* Responsive */
        @media (max-width: 1024px) {
          .values-grid { grid-template-columns: repeat(2, 1fr); }
          .team-grid { grid-template-columns: repeat(2, 1fr); }
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .about-hero { grid-template-columns: 1fr; }
          .about-hero-visual { display: none; }
          .about-hero-content { padding: 60px 24px; }
          .about-story { grid-template-columns: 1fr; gap: 32px; }
          .values-grid { grid-template-columns: 1fr; }
          .team-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </>
  );
}
