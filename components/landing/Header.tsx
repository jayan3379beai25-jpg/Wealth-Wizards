'use client';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Activity, User as UserIcon, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function Header() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      logout();
      router.push('/');
    } catch (e) {
      console.error('Logout failed');
    }
  };

  return (
    <header className="absolute top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between max-w-screen-xl mx-auto w-full">
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center group-hover:bg-violet-500 transition-colors">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">RiskWise<span className="text-violet-500">.ai</span></span>
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
               <UserIcon className="w-4 h-4 text-violet-400" />
               <span className="text-sm font-medium text-gray-300">{user.name}</span>
             </div>
             <button 
               onClick={handleLogout}
               className="text-sm font-medium text-gray-400 hover:text-white flex items-center gap-1 transition-colors"
             >
               <LogOut className="w-4 h-4" />
               Logout
             </button>
             <Link 
               href="/simulator"
               className="px-4 py-2 bg-white text-black text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
             >
               Dashboard
             </Link>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link 
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-white hover:text-violet-400 transition-colors"
            >
              Log in
            </Link>
            <Link 
              href="/signup"
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-lg transition-colors border border-violet-500"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
