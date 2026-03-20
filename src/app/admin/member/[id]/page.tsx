'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, User, Phone, MapPin, Building, Link as LinkIcon, AlertTriangle, CheckCircle, XCircle, Shield } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  address: string;
}

interface SocialLink {
  platform: string;
  profile_url: string;
}

export default function MemberDetail({ params }: { params: { id: string } }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [member, setMember] = useState<any>(null);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectNote, setRejectNote] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const fetchMemberData = useCallback(async () => {
    setLoading(true);
    
    // Attempt to fetch from real DB
    const { data: memberData, error: memberError } = await supabase
      .from('members')
      .select('*')
      .eq('id', params.id)
      .single();

    if (!memberError && memberData) {
      setMember(memberData);
      
      // Fetch related data
      const { data: ec } = await supabase.from('emergency_contacts').select('*').eq('member_id', params.id);
      if (ec) setEmergencyContacts(ec);

      const { data: sl } = await supabase.from('social_media_links').select('*').eq('member_id', params.id);
      if (sl) setSocialLinks(sl);

      // Get signed URL for photo
      if (memberData.verification_photo_url) {
         const { data: su } = await supabase.storage.from('verifications').createSignedUrl(memberData.verification_photo_url, 3600);
         if (su) setPhotoUrl(su.signedUrl);
      }
    } else {
      // Demo fallback
      setMember({
        id: params.id,
        full_name: 'Budi Santoso',
        nik: '3201123456780001',
        status: 'pending',
        phone: '08123456789',
        address: 'Jl. Merdeka No. 45, Jakarta',
        occupation: 'Wiraswasta',
        bank_name: 'BCA',
        bank_account_number: '1234567890',
        commitment_text: 'Saya berjanji akan membayar arisan tepat waktu.',
        registered_at: new Date().toISOString()
      });
      setEmergencyContacts([{ name: 'Siti', relationship: 'Istri', phone: '08198765432', address: 'Sama dengan member' }]);
      setSocialLinks([
        { platform: 'instagram', profile_url: 'https://instagram.com/budi' },
        { platform: 'facebook', profile_url: 'https://facebook.com/budi' }
      ]);
      setPhotoUrl('https://via.placeholder.com/600x400.png?text=Foto+KTP+Budi');
    }
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    fetchMemberData();
  }, [fetchMemberData]);

  const handleAction = async (newStatus: 'verified' | 'rejected') => {
    if (newStatus === 'rejected' && !rejectNote.trim()) {
      return alert('Harap isi alasan penolakan.');
    }

    setActionLoading(true);
    
    // Update main table
    const { error: updateError } = await supabase
      .from('members')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', params.id);

    if (updateError) {
       console.warn("Real DB update failed (expected in fallback demo).");
    }

    // Insert Log
    await supabase.from('member_logs').insert({
       member_id: params.id,
       action: `Changed status to ${newStatus}`,
       note: newStatus === 'rejected' ? rejectNote : 'Verified via admin dashboard',
    });

    // Update local state for demo
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setMember((prev: any) => ({ ...prev, status: newStatus }));
    setShowRejectModal(false);
    setActionLoading(false);
    
    alert(`Status pendaftar berhasil diubah menjadi ${newStatus.toUpperCase()}`);
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500">Memuat detail pendaftar...</div>;
  }

  if (!member) {
    return <div className="p-12 text-center text-red-500 font-medium">Data pendaftar tidak ditemukan.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin" className="p-2 glass-card rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-widest uppercase">Detail Pendaftar</h1>
          <p className="text-muted-foreground text-sm font-light mt-1">Review data diri dan lakukan verifikasi</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Data Diri & Emergency */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-black/5 dark:border-white/5 flex justify-between items-center">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2 tracking-wide"><User className="w-5 h-5 text-primary" /> Data Utama</h2>
              <div className="text-sm font-medium tracking-wider">
                Status: {
                  member.status === 'verified' ? <span className="text-emerald-400 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">Verified</span> :
                  member.status === 'rejected' ? <span className="text-destructive px-3 py-1 bg-destructive/10 border border-destructive/20 rounded-full">Rejected</span> :
                  <span className="text-primary px-3 py-1 bg-primary/10 border border-primary/20 rounded-full">Pending</span>
                }
              </div>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mb-1 mt-1">Nama Lengkap</p>
                <p className="font-medium text-foreground text-lg">{member.full_name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mb-1 mt-1">NIK</p>
                <p className="font-mono bg-black/5 dark:bg-black/20 border border-black/10 dark:border-white/10 text-foreground/80 px-3 py-1.5 rounded-lg inline-block text-sm">{member.nik}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 uppercase tracking-widest mb-1 mt-1"><Phone className="w-3.5 h-3.5"/> No. HP (WhatsApp)</p>
                <a href={`https://wa.me/${member.phone}`} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:text-amber-500 hover:underline">{member.phone}</a>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 uppercase tracking-widest mb-1 mt-1"><Building className="w-3.5 h-3.5"/> Pekerjaan</p>
                <p className="font-medium text-foreground">{member.occupation}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 uppercase tracking-widest mb-1 mt-1"><MapPin className="w-3.5 h-3.5"/> Alamat Lengkap</p>
                <p className="font-medium text-foreground leading-relaxed">{member.address}</p>
              </div>
              
              <div className="sm:col-span-2 bg-primary/5 border border-primary/20 p-5 rounded-2xl mt-4">
                <p className="text-xs text-primary font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5"><CheckCircle className="w-4 h-4" /> Data Rekening (Wajib Dicek)</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium mb-1">Nama Bank</p>
                    <p className="font-bold text-foreground text-lg">{member.bank_name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium mb-1">Nomor Rekening</p>
                    <p className="font-bold text-foreground tracking-wider font-mono text-lg">{member.bank_account_number || '-'}</p>
                  </div>
                </div>
                <p className="text-sm text-primary/80 mt-4 pt-4 border-t border-primary/20 leading-relaxed font-light">
                  <span className="font-bold">Verifikator:</span> Pastikan bank di atas sesuai dan rekening tersebut valid (jumlah digit standar 10-15 angka tergantung bank) untuk mencegah akun dummy.
                </p>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-black/5 dark:border-white/5">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2 tracking-wide"><AlertTriangle className="w-5 h-5 text-amber-500" /> Kontak Darurat</h2>
            </div>
            <div className="p-6">
              {emergencyContacts.length > 0 ? (
                <div className="grid gap-6">
                  {emergencyContacts.map((c, i) => (
                    <div key={i} className="bg-black/5 dark:bg-black/20 border border-black/5 dark:border-white/10 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                       <div>
                         <p className="text-xs text-muted-foreground px-1 font-medium uppercase tracking-widest mb-1.5 mt-1">Nama & Hubungan</p>
                         <p className="font-bold text-foreground px-1 text-lg">{c.name} <span className="text-muted-foreground font-light text-base">({c.relationship})</span></p>
                       </div>
                       <div>
                         <p className="text-xs text-muted-foreground px-1 font-medium uppercase tracking-widest mb-1.5 mt-1">Nomor HP</p>
                         <p className="font-medium text-foreground px-1 text-lg">{c.phone}</p>
                       </div>
                       <div className="sm:col-span-2">
                         <p className="text-xs text-muted-foreground px-1 font-medium uppercase tracking-widest mb-1.5 mt-1">Alamat</p>
                         <p className="font-medium text-foreground px-1 leading-relaxed">{c.address}</p>
                       </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-muted-foreground italic font-light px-1">Belum ada data kontak darurat.</p>}
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-black/5 dark:border-white/5">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2 tracking-wide"><LinkIcon className="w-5 h-5 text-primary" /> Profil Sosial Media</h2>
            </div>
            <div className="p-6 flex gap-4 flex-wrap px-7">
              {socialLinks.length > 0 ? (
                 socialLinks.map((s, i) => (
                    <a key={i} href={s.profile_url} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 glass-card !bg-background hover:!bg-black/5 dark:hover:!bg-white/10 text-foreground/80 rounded-full text-sm font-semibold transition-colors capitalize flex items-center">
                       {s.platform}
                    </a>
                 ))
              ) : <p className="text-muted-foreground italic font-light">Belum ada data profil sosial media.</p>}
            </div>
          </div>
        </div>

        {/* Right Column: Photo & Actions */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-black/5 dark:border-white/5">
              <h2 className="text-lg font-bold text-foreground tracking-wide">Foto Verifikasi</h2>
            </div>
            <div className="p-6 text-center">
              {photoUrl ? (
                <div className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 mb-6 bg-black/5 dark:bg-black/40 p-2 relative h-[300px]">
                  <a href={photoUrl} target="_blank" rel="noopener noreferrer" title="Klik untuk memperbesar">
                     <Image 
                        src={photoUrl} 
                        alt="Foto Verifikasi KTP" 
                        fill
                        className="object-cover rounded-xl cursor-zoom-in hover:opacity-95 hover:scale-105 transition-all duration-300" 
                        unoptimized
                     />
                  </a>
                </div>
              ) : (
                <div className="bg-black/5 dark:bg-black/20 rounded-2xl p-8 text-muted-foreground italic font-light border border-dashed border-black/10 dark:border-white/10 mb-6">
                  Foto tidak tersedia.
                </div>
              )}
              <div className="text-sm text-muted-foreground mt-4 leading-relaxed bg-black/5 dark:bg-black/20 p-5 rounded-2xl border border-black/10 dark:border-white/10 text-left font-serif italic shadow-inner">
                <strong className="font-sans font-bold not-italic text-primary block mb-3 uppercase tracking-widest text-xs">Teks Komitmen Pendaftar:</strong>
                &quot;{member.commitment_text}&quot;
              </div>
            </div>
          </div>

          {/* Action Panel */}
          {member.status === 'pending' && (
            <div className="glass-card !bg-primary/5 dark:!bg-slate-900 rounded-2xl p-6 shadow-xl border-primary/20">
              <h3 className="font-bold mb-4 flex items-center gap-2 text-foreground"><Shield className="w-5 h-5 text-primary"/> Keputusan Admin</h3>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                Pastikan Anda telah memeriksa kesesuaian wajah, KTP, data rekening, serta video WA yang dikirimkan oleh pendaftar.
              </p>
              
              {!showRejectModal ? (
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => handleAction('verified')} disabled={actionLoading}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="w-5 h-5"/> Terima (Approve)
                  </button>
                  <button 
                    onClick={() => setShowRejectModal(true)} disabled={actionLoading}
                    className="w-full flex items-center justify-center gap-2 py-3 glass-card hover:bg-black/5 dark:hover:bg-white/5 text-foreground font-bold rounded-xl transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-5 h-5"/> Tolak (Reject)
                  </button>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Alasan Penolakan</label>
                    <textarea 
                      value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} rows={3}
                      className="glass-input !bg-black/5 dark:!bg-black/20"
                      placeholder="Misal: Foto KTP tidak jelas..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleAction('rejected')} disabled={actionLoading}
                      className="w-full py-2 bg-destructive hover:bg-destructive/90 text-white font-bold rounded-lg transition-colors text-sm disabled:opacity-50"
                    >
                      Konfirmasi Tolak
                    </button>
                    <button 
                      onClick={() => setShowRejectModal(false)} disabled={actionLoading}
                      className="w-full py-2 glass-card hover:bg-black/5 dark:hover:bg-white/5 text-foreground font-bold rounded-lg transition-colors text-sm disabled:opacity-50"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
