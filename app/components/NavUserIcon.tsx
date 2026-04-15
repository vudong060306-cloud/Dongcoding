'use client';
import Link from 'next/link';
import { useAuth } from './Authcontext';

export default function NavUserIcon() {
  const { user } = useAuth();
  return (
    <Link href={user ? '/me' : '/login'} className="nav-icon" aria-label="Account">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    </Link>
  );
}
