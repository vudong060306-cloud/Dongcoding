'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export interface User {
  id: string;
  id_user: number;
  ho_ten: string;
  email: string;
  sdt: string;
  vai_tro: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  register: (ho_ten: string, email: string, mat_khau: string, sdt: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<{ ok: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | null>(null);
const API = '/api';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('torano_user');
      if (saved) setUser(JSON.parse(saved));
    } catch {}
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API}/user?email=${encodeURIComponent(email)}&mat_khau=${encodeURIComponent(password)}`);
      const data = await res.json();
      if (data.length === 0) return { ok: false, message: 'Email hoặc mật khẩu không đúng' };
      const u = data[0];
      setUser(u);
      localStorage.setItem('torano_user', JSON.stringify(u));
      document.cookie = `torano_user=${encodeURIComponent(JSON.stringify(u))}; path=/; max-age=86400`;
      return { ok: true, message: 'Đăng nhập thành công' };
    } catch {
      return { ok: false, message: 'Lỗi kết nối server' };
    }
  };

  const register = async (ho_ten: string, email: string, mat_khau: string, sdt: string) => {
    try {
      // Kiểm tra email đã tồn tại
      const check = await fetch(`${API}/user?email=${encodeURIComponent(email)}`);
      const existing = await check.json();
      if (existing.length > 0) return { ok: false, message: 'Email này đã được đăng ký' };

      // Lấy id_user lớn nhất để tạo id mới
      const all = await fetch(`${API}/user`);
      const allUsers = await all.json();
      const maxId = allUsers.reduce((m: number, u: User) => Math.max(m, u.id_user || 0), 0);

      const newUser = {
        id_user: maxId + 1,
        ho_ten,
        email,
        mat_khau,
        sdt,
        vai_tro: 'khach_hang',
      };

      const res = await fetch(`${API}/user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });
      const created = await res.json();
      setUser(created);
      localStorage.setItem('torano_user', JSON.stringify(created));
      document.cookie = `torano_user=${encodeURIComponent(JSON.stringify(created))}; path=/; max-age=86400`;
      return { ok: true, message: 'Đăng ký thành công' };
    } catch {
      return { ok: false, message: 'Lỗi kết nối server' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('torano_user');
    document.cookie = 'torano_user=; path=/; max-age=0';
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!user) return { ok: false, message: 'Chưa đăng nhập' };
    try {
      const updated = { ...user, ...data };
      const res = await fetch(`${API}/user/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      setUser(updated);
      localStorage.setItem('torano_user', JSON.stringify(updated));
      return { ok: true, message: 'Cập nhật thành công' };
    } catch {
      return { ok: false, message: 'Lỗi khi cập nhật' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
