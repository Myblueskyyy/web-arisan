import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import { supabase } from '@/lib/supabase';
import { AlertTriangle } from 'lucide-react';
import { ThemeProvider } from '@/components/ThemeProvider';
import { cookies } from 'next/headers';

const outfit = Outfit({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Arisan & Dapin By:R\'a🌈💞',
  description: 'Sistem Arisan & Dana Pinjaman (Dapin) Amanah & Transparan By:R\'a',
};

export const dynamic = 'force-dynamic';

function MaintenanceScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center relative overflow-hidden">
      {/* Decorative premium blob */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] -z-10"></div>
      
      <div className="glass-card p-10 rounded-3xl max-w-md w-full relative z-10">
        <AlertTriangle className="w-16 h-16 text-primary mx-auto mb-6 drop-shadow-lg" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Pembaruan Sistem</h1>
        <p className="text-muted-foreground mb-8 leading-relaxed">Arisan & Dapin By:R&apos;a🌈💞 sedang melakukan peningkatan layanan. Silakan coba kembali beberapa saat lagi.</p>
        <div className="text-sm font-medium tracking-widest text-primary/80 uppercase">HARAP MENUNGGU</div>
      </div>
    </div>
  );
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  cookies(); // Force dynamic rendering
  let isActive = true;
  try {
    // We remove .eq('id', 1) in case the user's manual DB change didn't have ID 1
    const { data, error } = await supabase
      .from('app_settings')
      .select('is_active')
      .limit(1)
      .single();
    
    if (data && !error) {
      isActive = data.is_active;
    }
    
    // Add more logging to help debugging
    if (error) {
      console.error(`[Maintenance Error] ${error.code}: ${error.message}`);
    }
    console.log(`[Maintenance Mode] is_active: ${isActive}`);
  } catch (err) {
    console.error("Error fetching maintenance status:", err);
  }

  return (
    <html lang="id" suppressHydrationWarning>
      <body className={outfit.className}>
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
          {isActive ? children : <MaintenanceScreen />}
        </ThemeProvider>
      </body>
    </html>
  );
}
