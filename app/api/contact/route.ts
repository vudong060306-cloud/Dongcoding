import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    const { name, email, phone, subject, message } = await request.json();

    // Validation cơ bản
    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Vui lòng điền đầy đủ thông tin bắt buộc!' }, { status: 400 });
    }

    // Cấu hình transporter (SMTP với Gmail)
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // true cho 465, false cho 587
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Nội dung email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: 'hquocdong06@gmail.com',
      subject: `Liên hệ từ ${name}: ${subject}`,
      text: `Tên: ${name}\nEmail: ${email}\nSố điện thoại: ${phone}\nChủ đề: ${subject}\nNội dung: ${message}`,
    };

    // Gửi email
    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: 'Email đã gửi thành công!' });
  } catch (error) {
    console.error('Lỗi gửi email:', error);
    return NextResponse.json({ error: 'Gửi email thất bại, vui lòng thử lại!' }, { status: 500 });
  }
}
