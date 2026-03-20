import Link from 'next/link';
import { Shield, Clock, Users, ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden selection:bg-primary/30 selection:text-primary">
      {/* Decorative premium blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] -z-10"></div>

      {/* Navigation */}
      <nav className="fixed w-full z-50 transition-all duration-300 backdrop-blur-xl bg-background/50 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary/20 p-2 rounded-lg"><Shield className="h-6 w-6 text-primary" /></div>
              <span className="font-bold text-xl tracking-wider text-foreground">Arisan & Dapin <span className="text-primary font-light">By:R&apos;a🌈💞</span></span>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Link href="/admin/login" className="text-sm font-medium text-foreground/70 hover:text-primary hover:bg-black/5 dark:hover:bg-white/5 px-4 py-2 rounded-full transition-all">
                Admin Area
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 border border-primary/20 shadow-[0_0_15px_rgba(207,167,98,0.2)]">
            <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
            Pendaftaran Batch Pertama Dibuka
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-foreground tracking-tight mb-8 leading-tight">
            Arisan & Dapin <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-200 drop-shadow-sm">
              By:R&apos;a🌈💞
            </span>
          </h1>
          <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            Bergabunglah dengan komunitas <span className="text-foreground font-medium underline decoration-primary/30 text-base">Arisan & Dapin By:R&apos;a🌈💞</span>. Kami mengutamakan eksklusivitas, komitmen, dan solusi Dana Pinjaman (Dapin) yang amanah bagi anggota terverifikasi.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
            <Link
              href="/daftar"
              className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-background transition-all duration-300 bg-primary rounded-full hover:bg-amber-400 hover:shadow-[0_0_20px_rgba(207,167,98,0.4)] hover:-translate-y-1 w-full sm:w-auto"
            >
              Daftar Sekarang
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#cara-kerja"
              className="inline-flex items-center justify-center px-8 py-4 font-medium text-foreground transition-all duration-300 glass-card rounded-full hover:bg-black/5 dark:hover:bg-white/10 w-full sm:w-auto backdrop-blur-sm"
            >
              Pelajari Sistem
            </a>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section id="cara-kerja" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent"></div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-sm font-bold tracking-widest text-primary uppercase mb-2">Keunggulan</h2>
            <h3 className="text-3xl md:text-5xl font-bold text-foreground mb-4">Mengapa Arisan & Dapin By:R&apos;a🌈💞?</h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">Sistem yang dirancang untuk memberikan ketenangan pikiran, eksklusivitas, dan solusi keuangan (Dapin) dengan kedisiplinan tingkat tinggi.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-card rounded-2xl p-8 hover:-translate-y-2 transition-transform duration-500 group">
              <div className="h-14 w-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 border border-primary/20 group-hover:bg-primary/20 transition-colors">
                <Shield className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Verifikasi Ekstensif</h3>
              <p className="text-muted-foreground leading-relaxed font-light">Pendekatan berlapis mulai dari identitas, rekening valid, hingga jejak digital untuk memastikan kredibilitas tinggi.</p>
            </div>

            <div className="glass-card rounded-2xl p-8 hover:-translate-y-2 transition-transform duration-500 group">
              <div className="h-14 w-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 border border-primary/20 group-hover:bg-primary/20 transition-colors">
                <Users className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Komitmen Mutlak</h3>
              <p className="text-muted-foreground leading-relaxed font-light">Setiap pendaftar wajib mengucapkan ikrar via video, meminimalisir niat buruk yang lazim terjadi di sistem nirkredibilitas.</p>
            </div>

            <div className="glass-card rounded-2xl p-8 hover:-translate-y-2 transition-transform duration-500 group">
              <div className="h-14 w-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 border border-primary/20 group-hover:bg-primary/20 transition-colors">
                <Clock className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Manajemen Dedikasi</h3>
              <p className="text-muted-foreground leading-relaxed font-light">Tim verifikator kami secara hati-hati meninjau setiap pengajuan, memastikan hanya mereka yang serius yang diterima.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16 relative z-10">
          <h2 className="text-sm font-bold tracking-widest text-primary uppercase mb-2">FAQ</h2>
          <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Pertanyaan Umum</h3>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative z-10">
          <div className="glass-card rounded-2xl p-8">
            <h3 className="text-xl font-bold text-foreground mb-3 flex items-center gap-3"><span className="text-primary">•</span> Apakah kerahasiaan data dijamin?</h3>
            <p className="text-muted-foreground font-light leading-relaxed pl-6">Tentu saja. Data identitas dan video Anda tersimpan dengan enkripsi pada peladen aman. Data hanya diakses oleh Admin untuk keperluan penjaminan kualitas komunitas arisan.</p>
          </div>

          <div className="glass-card rounded-2xl p-8">
            <h3 className="text-xl font-bold text-foreground mb-3 flex items-center gap-3"><span className="text-primary">•</span> Apa konsekuensi jika terlambat iuran?</h3>
            <p className="text-muted-foreground font-light leading-relaxed pl-6">Disiplin adalah kunci. Keterlambatan tanpa konfirmasi akan langsung diteruskan ke kontak darurat, dan identitas dapat dimasukkan ke daftar peringatan khusus demi menjaga integritas arisan.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-black/5 dark:border-white/5 bg-background relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl tracking-widest text-foreground uppercase text-center">Arisan & Dapin <br /> By:R&apos;a🌈💞</span>
          </div>
          <p className="text-muted-foreground text-sm font-light text-center">© {new Date().getFullYear()} Arisan & Dapin By:R&apos;a🌈💞. Seluruh Hak Cipta Dilindungi.</p>
        </div>
      </footer>
    </div>
  );
}
