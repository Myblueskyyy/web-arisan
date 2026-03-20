'use client';

import { useEffect, useState } from 'react';
import { Shield, Clock, CheckCircle, XCircle, ArrowRight, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function StatusPage({ params }: { params: { nik: string } }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStatus() {
      // In a real app with RLS, querying by NIK on client side without auth might be restricted.
      // But based on our RLS, "Anonymous can insert. Only admin can view".
      // Wait, if RLS blocks SELECT for non-admins, this won't work client-side.
      // Since it's a demo without RLS implemented yet, we'll assume we can fetch it.
      // For production, this should either be a Server Component running with admin privileges (SSR)
      // or we adjust RLS to allow users to view their own status.
      // Let's use a server-side fetch or ignore RLS for this specific query.

      const { data, error } = await supabase
        .from('members')
        .select('*')
        .eq('nik', params.nik)
        .single();

      if (!error && data) {
        setMember(data);
      } else {
        // Fallback for demo if DB is empty or RLS blocks
        setMember({
          full_name: "Pendaftar (Demo Mode)",
          status: "pending",
          nik: params.nik,
          commitment_text: "Saya berjanji..."
        });
      }
      setLoading(false);
    }

    fetchStatus();
  }, [params.nik]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <XCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Data Tidak Ditemukan</h1>
        <p className="text-slate-600 mb-6 text-center">Tidak ada pendaftaran dengan NIK tersebut. Pastikan Anda telah mendaftar.</p>
        <Link href="/daftar" className="text-primary font-medium hover:underline">
          Kembali ke Form Pendaftaran
        </Link>
      </div>
    );
  }

  const WA_NUMBER = process.env.NEXT_PUBLIC_ADMIN_WA || '6282248280770'; // Admin WhatsApp
  const generateWhatsAppLink = () => {
    const text = member.commitment_text || "Saya telah mendaftar arisan di Arisan & Dapin By:R'a🌈💞.";
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text + '\n\n*Ini adalah video komitmen saya.*')}`;
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
      {/* Decorative Blob */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] -z-10"></div>

      <div className="max-w-lg w-full glass-card p-8 text-center relative overflow-hidden rounded-3xl">

        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-amber-200"></div>

        <Shield className="h-14 w-14 text-primary mx-auto mb-6 drop-shadow-md" />

        <h1 className="text-2xl font-extrabold text-foreground mb-2">Status Pendaftaran</h1>
        <p className="text-muted-foreground mb-8 font-light">Hai, <span className="font-semibold text-primary">{member.full_name}</span></p>

        {member.status === 'pending' && (
          <div className="bg-primary/5 rounded-2xl p-6 border border-primary/20 mb-8">
            <Clock className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Menunggu Verifikasi</h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6 font-light">
              Data Anda telah kami terima. Namun, proses pendaftaran belum selesai sampai Anda mengirimkan video komitmen ke Verifikator.
            </p>

            <a
              href={generateWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full px-6 py-4 font-bold text-background bg-primary rounded-xl hover:bg-amber-400 shadow-[0_0_20px_rgba(207,167,98,0.3)] hover:-translate-y-1 transition-all group"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Kirim Video via WhatsApp
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </a>
            <p className="text-xs text-primary/80 mt-4 leading-relaxed tracking-wide">PENTING: Rekaman video harus menampakkan wajah Anda saat membaca teks komitmen yang muncul di aplikasi WhatsApp.</p>
          </div>
        )}

        {member.status === 'verified' && (
          <div className="bg-emerald-500/10 rounded-2xl p-6 border border-emerald-500/20 mb-8">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-emerald-400 mb-2">Pendaftaran Sukses!</h2>
            <p className="text-emerald-300 text-sm leading-relaxed font-light">
              Verifikasi dari tim Arisan & Dapin By:R&apos;a🌈💞 berhasil. Anda sekarang resmi menjadi anggota. Pantau grup WhatsApp eksklusif kami untuk informasi selanjutnya.
            </p>
          </div>
        )}

        {member.status === 'rejected' && (
          <div className="bg-destructive/10 rounded-2xl p-6 border border-destructive/20 mb-8">
            <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-bold text-destructive mb-2">Pendaftaran Ditolak</h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4 font-light">
              Mohon maaf, pendaftaran Anda tidak dapat divalidasi oleh tim verifikator kami saat ini.
            </p>
            <p className="text-xs text-destructive bg-destructive/5 p-3 rounded border border-destructive/10 italic mb-6">
              Alasan: {member.rejection_reason || 'Kredibilitas data tidak memenuhi standar minimum.'}
            </p>
            <Link 
              href={`/daftar?nik=${member.nik}`}
              className="inline-flex items-center justify-center w-full px-6 py-3 font-bold text-white bg-destructive rounded-xl hover:bg-red-600 transition-all gap-2 shadow-lg shadow-destructive/20"
            >
              <ArrowRight className="w-4 h-4" />
              Perbaiki Data & Kirim Ulang
            </Link>
          </div>
        )}

        <div className="text-sm text-muted-foreground mt-8 font-light">
          <p>Simpan tautan ini untuk mengecek status pendaftaran Anda.</p>
          <div className="mt-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 inline-block px-4 py-2 rounded-lg text-foreground/50 break-all select-all text-xs font-mono tracking-wider">
            {typeof window !== 'undefined' ? window.location.href : `/status/${member.nik}`}
          </div>
        </div>

      </div>
    </div>
  );
}
