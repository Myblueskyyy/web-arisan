'use client';

import { useRouter } from 'next/navigation';
import { Shield, LogOut } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    document.cookie = "admin_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-primary/30 selection:text-primary">
      {/* Admin Navbar */}
      <nav className="glass-card rounded-none border-b border-white/5 shrink-0 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/admin" className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <span className="font-bold text-xl tracking-tight hidden sm:block">Admin Panel</span>
            </Link>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-medium text-foreground/60 hover:text-foreground transition-all glass-card px-4 py-2 rounded-xl"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
