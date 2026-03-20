'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Shield, CheckCircle, ChevronRight, ChevronLeft, Upload, ArrowRight } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { supabase } from '@/lib/supabase';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Suspense } from 'react';

// --- Zod Schemas for each step ---
const step1Schema = z.object({
  fullName: z.string().min(3, 'Nama harus minimal 3 karakter'),
  nik: z.string().length(16, 'NIK harus tepat 16 digit').regex(/^\d+$/, 'NIK hanya boleh angka'),
  address: z.string().min(10, 'Alamat terlalu pendek'),
  phone: z.string().min(10, 'Nomor HP tidak valid').regex(/^\d+$/, 'Hanya angka'),
  occupation: z.string().min(2, 'Pekerjaan harus diisi'),
  bankName: z.string().min(2, 'Pilih bank / isi nama bank'),
  bankAccount: z.string().min(10, 'Nomor rekening minimal 10 digit').regex(/^\d+$/, 'Hanya angka'),
});

const step2Schema = z.object({
  emergencyName: z.string().min(3, 'Nama kontak darurat harus diisi'),
  emergencyRelation: z.string().min(2, 'Hubungan harus diisi'),
  emergencyPhone: z.string().min(10, 'Nomor HP tidak valid').regex(/^\d+$/, 'Hanya angka'),
  emergencyAddress: z.string().min(10, 'Alamat terlalu pendek'),
});

const step3Schema = z.object({
  platform1: z.enum(['facebook', 'instagram', 'tiktok', 'twitter']),
  profileUrl1: z.string().url('URL tidak valid'),
  platform2: z.enum(['facebook', 'instagram', 'tiktok', 'twitter']),
  profileUrl2: z.string().url('URL tidak valid'),
});

// We handle file upload manually outside react-hook-form to simplify state
type FormData = z.infer<typeof step1Schema> & z.infer<typeof step2Schema> & z.infer<typeof step3Schema>;

export default function DaftarPage() {
  return (
    <Suspense fallback={
       <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
       </div>
    }>
      <DaftarForm />
    </Suspense>
  );
}

function DaftarForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [existingMemberId, setExistingMemberId] = useState<string | null>(null);
  const [existingPhotoPath, setExistingPhotoPath] = useState<string | null>(null);

  // Initialize form
  const { register, trigger, getValues, formState: { errors }, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(
      step === 1 ? step1Schema :
        step === 2 ? step2Schema :
          step === 3 ? step3Schema :
            step1Schema // fallback
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ) as any,
    mode: 'onTouched',
  });

  // Watch for auto-fill
  const mainAddress = watch('address');

  // Load data if NIK is provided (Edit Mode for Rejected)
  useEffect(() => {
    const nikParam = searchParams.get('nik');
    if (nikParam && !isEditMode) {
      const fetchExisting = async () => {
        const { data: member } = await supabase
          .from('members')
          .select('*, emergency_contacts(*), social_media_links(*)')
          .eq('nik', nikParam)
          .single();

        if (member && member.status === 'rejected') {
          setIsEditMode(true);
          setExistingMemberId(member.id);
          setExistingPhotoPath(member.verification_photo_url);
          
          // Fill Step 1
          setValue('fullName', member.full_name);
          setValue('nik', member.nik);
          setValue('address', member.address);
          setValue('phone', member.phone);
          setValue('occupation', member.occupation);
          setValue('bankName', member.bank_name);
          setValue('bankAccount', member.bank_account_number);

          // Fill Step 2
          if (member.emergency_contacts?.[0]) {
            const ec = member.emergency_contacts[0];
            setValue('emergencyName', ec.name);
            setValue('emergencyRelation', ec.relationship);
            setValue('emergencyPhone', ec.phone);
            setValue('emergencyAddress', ec.address);
          }

          // Fill Step 3
          if (member.social_media_links) {
            if (member.social_media_links[0]) {
              setValue('platform1', member.social_media_links[0].platform);
              setValue('profileUrl1', member.social_media_links[0].profile_url);
            }
            if (member.social_media_links[1]) {
              setValue('platform2', member.social_media_links[1].platform);
              setValue('profileUrl2', member.social_media_links[1].profile_url);
            }
          }

          // Step 4 (Photo)
          if (member.verification_photo_url) {
            // We can't easily turn a partial URL into a File object, 
            // but we can show the preview if we can get the public link.
            const { data: { publicUrl } } = supabase.storage
              .from('verifications')
              .getPublicUrl(member.verification_photo_url);
            setPhotoPreview(publicUrl);
          }
        }
      };
      fetchExisting();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, isEditMode, setValue]);

  // Load draft & step from localStorage on mount
  useEffect(() => {
    const savedStep = localStorage.getItem('arisan_step');
    if (savedStep) {
      setStep(parseInt(savedStep, 10));
    }

    if (isEditMode) return;
    const draft = localStorage.getItem('arisan_draft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        Object.keys(parsed).forEach((key) => {
          setValue(key as keyof FormData, parsed[key]);
        });
      } catch (e) {
        console.error('Error parsing draft:', e);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setValue, isEditMode]);

  // Save step to localStorage
  useEffect(() => {
    localStorage.setItem('arisan_step', step.toString());
  }, [step]);

  // Save to localStorage whenever watching fields change (only if not in edit mode)
  useEffect(() => {
    if (isEditMode) return;
    const subscription = watch((value) => {
      localStorage.setItem('arisan_draft', JSON.stringify(value));
    });
    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, isEditMode]);

  const handleNext = async () => {
    const isStepValid = await trigger();
    if (isStepValid) {
      setStep((p) => p + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePrev = () => {
    setStep((p) => p - 1);
    window.scrollTo(0, 0);
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic size check before processing (e.g., > 15MB might be too much for some phones)
    if (file.size > 15 * 1024 * 1024) {
      alert('Ukuran file terlalu besar. Silakan pilih foto di bawah 15MB.');
      return;
    }

    // Compression options
    const options = {
      maxSizeMB: 0.8, // Slightly increased for better quality/less work
      maxWidthOrHeight: 1280, // Slightly increased for clarity
      useWebWorker: false, // Disabled web worker as it can be unstable/RAM hungry on mobile WebViews
      initialQuality: 0.7,
    };

    try {
      // Cleanup previous preview if exists
      if (photoPreview && photoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreview);
      }

      const compressedFile = await imageCompression(file, options);
      setPhotoFile(compressedFile);
      setPhotoPreview(URL.createObjectURL(compressedFile));
    } catch (error) {
      console.error('Error compressing image:', error);
      // Fallback: use original if compression fails but it's not too huge
      if (file.size < 2 * 1024 * 1024) {
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
      } else {
        alert('Gagal memproses gambar. Coba gunakan foto dengan ukuran lebih kecil.');
      }
    }
  };

  const copyAddress = () => {
    if (mainAddress) {
      setValue('emergencyAddress', mainAddress, { shouldValidate: true });
    }
  };

  const generateCommitmentText = () => {
    const nama = getValues('fullName') || '[NAMA]';
    const nik = getValues('nik') || '[NIK]';
    const date = new Date().toLocaleDateString('id-ID');

    return `Saya, ${nama}, dengan NIK ${nik}, pada tanggal ${date}, menyatakan dengan sadar dan tanpa paksaan bahwa saya bersedia mengikuti arisan Arisan & Dapin By:R'a🌈💞 dengan ketentuan yang berlaku. Saya berkomitmen untuk membayar iuran tepat waktu dan tidak akan meninggalkan arisan sebelum periode berakhir. Jika saya melanggar, saya bersedia data saya disebarluaskan sebagai peringatan kepada komunitas.`;
  };

  const handleSubmit = async () => {
    if (!agreed) return alert('Anda harus menyetujui syarat & ketentuan.');
    const isPhotoMissing = !photoFile && !isEditMode;
    if (isPhotoMissing) return alert('Foto verifikasi belum diunggah.');

    setIsSubmitting(true);

    try {
      const data = getValues();
      const commitmentText = generateCommitmentText();

      // 1. Upload Photo (only if new file selected)
      let filePath = existingPhotoPath || '';

      if (photoFile) {
        const fileExt = photoFile.name.split('.').pop();
        const fileName = `${data.nik}_${Date.now()}.${fileExt}`;
        filePath = `verifications/${fileName}`;

        if (supabase.storage) {
          const { error: uploadError } = await supabase.storage
            .from('verifications')
            .upload(filePath, photoFile);

          if (uploadError) {
            console.log("Storage upload error context:", uploadError);
          }
        }
      }

      // 2. Upsert to Members
      if (isEditMode && existingMemberId) {
        // Update existing member
        const { error: memberError } = await supabase
          .from('members')
          .update({
            full_name: data.fullName,
            nik: data.nik,
            address: data.address,
            phone: data.phone,
            occupation: data.occupation,
            bank_name: data.bankName,
            bank_account_number: data.bankAccount,
            verification_photo_url: filePath,
            commitment_text: commitmentText,
            status: 'pending',
            rejection_reason: null // Clear previous reason
          })
          .eq('id', existingMemberId);

        if (memberError) throw new Error(memberError.message);

        // Update Emergency Contact
        await supabase
          .from('emergency_contacts')
          .update({
            name: data.emergencyName,
            relationship: data.emergencyRelation,
            phone: data.emergencyPhone,
            address: data.emergencyAddress
          })
          .eq('member_id', existingMemberId);

        // Update Social Media (simpler to delete and re-insert for 2 rows)
        await supabase.from('social_media_links').delete().eq('member_id', existingMemberId);
        await supabase.from('social_media_links').insert([
          { member_id: existingMemberId, platform: data.platform1, profile_url: data.profileUrl1 },
          { member_id: existingMemberId, platform: data.platform2, profile_url: data.profileUrl2 }
        ]);

      } else {
        // Insert new member
        const newMemberId = crypto.randomUUID(); 
        const { error: memberError } = await supabase
          .from('members')
          .insert({
            id: newMemberId,
            full_name: data.fullName,
            nik: data.nik,
            address: data.address,
            phone: data.phone,
            occupation: data.occupation,
            bank_name: data.bankName,
            bank_account_number: data.bankAccount,
            verification_photo_url: filePath,
            commitment_text: commitmentText,
            status: 'pending'
          });

        if (memberError) throw new Error(memberError.message);

        // Insert Emergency Contact
        await supabase
          .from('emergency_contacts')
          .insert({
            member_id: newMemberId,
            name: data.emergencyName,
            relationship: data.emergencyRelation,
            phone: data.emergencyPhone,
            address: data.emergencyAddress
          });

        // Insert Social Media
        await supabase
          .from('social_media_links')
          .insert([
            { member_id: newMemberId, platform: data.platform1, profile_url: data.profileUrl1 },
            { member_id: newMemberId, platform: data.platform2, profile_url: data.profileUrl2 }
          ]);
      }

      // Clear draft & step
      localStorage.removeItem('arisan_draft');
      localStorage.removeItem('arisan_step');

      // Redirect to status page
      router.push(`/status/${data.nik}`);

    } catch (e) {
      console.error(e);
      alert('Terjadi kesalahan saat memproses pendaftaran. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1, title: 'Data Diri' },
    { num: 2, title: 'Kontak Darurat' },
    { num: 3, title: 'Sosial Media' },
    { num: 4, title: 'Verifikasi' },
    { num: 5, title: 'Komitmen' },
  ];

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative Blur */}
      <div className="fixed top-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px] pointer-events-none"></div>
      
      <div className="absolute top-4 right-4 z-50">
        <ThemeToggle />
      </div>
      
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-10">
          < Shield className="h-14 w-14 text-primary mx-auto mb-4 drop-shadow-lg" />
          <h1 className="text-3xl font-extrabold text-foreground tracking-widest uppercase">{isEditMode ? 'Perbaiki Data' : 'Pendaftar Eksklusif'}</h1>
          <p className="mt-3 text-muted-foreground font-light">
            {isEditMode 
              ? 'Silakan perbaiki data Anda sesuai saran admin lalu kirim ulang untuk verifikasi.' 
              : 'Lengkapi formulir di bawah ini dengan data sebenar-benarnya untuk bergabung dengan Arisan & Dapin By:R\'a🌈💞.'}
          </p>
        </div>

        {/* Progress Tracker */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-white/10 rounded-full z-0"></div>
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-primary/50 to-primary rounded-full z-0 transition-all duration-300 shadow-[0_0_10px_rgba(207,167,98,0.5)]"
              style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
            ></div>
            {steps.map((s) => (
              <div key={s.num} className="relative z-10 flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${step >= s.num ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(207,167,98,0.4)] scale-110' : 'glass-card text-muted-foreground'
                  }`}>
                  {step > s.num ? <CheckCircle className="w-5 h-5" /> : s.num}
                </div>
                <span className={`text-xs mt-3 hidden sm:block ${step >= s.num ? 'text-primary font-semibold' : 'text-muted-foreground font-light'}`}>{s.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-10">

          {/* STEP 1: Data Diri */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-foreground">
              <h2 className="text-2xl font-bold text-foreground border-b border-black/5 dark:border-white/10 pb-4">Data Diri & Rekening</h2>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground/80">Nama Lengkap (Sesuai KTP)</label>
                <input {...register('fullName')} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.fullName ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="Budi Santoso" />
                {errors.fullName && <p className="text-destructive text-sm mt-1">{errors.fullName.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground/80">Nomor Induk Kependudukan (NIK)</label>
                <input {...register('nik')} maxLength={16} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.nik ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="16 digit angka" />
                {errors.nik && <p className="text-destructive text-sm mt-1">{errors.nik.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground/80">Nomor HP / WhatsApp Aktif</label>
                <input {...register('phone')} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.phone ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="0812..." />
                {errors.phone && <p className="text-destructive text-sm mt-1">{errors.phone.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground/80">Pekerjaan / Usaha</label>
                <input {...register('occupation')} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.occupation ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="Wiraswasta" />
                {errors.occupation && <p className="text-destructive text-sm mt-1">{errors.occupation.message}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground/80">Nama Bank</label>
                  <select {...register('bankName')} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all [&>option]:bg-background [&>option]:text-foreground ${errors.bankName ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`}>
                    <option value="">Pilih Bank...</option>
                    <option value="BCA">BCA</option>
                    <option value="Mandiri">Mandiri</option>
                    <option value="BNI">BNI</option>
                    <option value="BRI">BRI</option>
                    <option value="BSI">BSI</option>
                    <option value="CIMB Niaga">CIMB Niaga</option>
                    <option value="Lainnya">Lainnya...</option>
                  </select>
                  {errors.bankName && <p className="text-destructive text-sm mt-1">{errors.bankName.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground/80">Nomor Rekening</label>
                  <input {...register('bankAccount')} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.bankAccount ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="Nomor Rekening" />
                  {errors.bankAccount && <p className="text-destructive text-sm mt-1">{errors.bankAccount.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground/80">Alamat Lengkap</label>
                <textarea {...register('address')} rows={3} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.address ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="Jl. Mawar Raya No. 1..." />
                {errors.address && <p className="text-destructive text-sm mt-1">{errors.address.message}</p>}
              </div>
            </div>
          )}

          {/* STEP 2: Kontak Darurat */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-foreground">
              <h2 className="text-2xl font-bold text-foreground border-b border-black/5 dark:border-white/10 pb-4">Kontak Darurat</h2>
              <p className="text-muted-foreground text-sm font-light">Wajib menyertakan minimal 1 kontak keluarga <strong className="text-primary">satu rumah</strong>.</p>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground/80">Nama Kontak</label>
                <input {...register('emergencyName')} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.emergencyName ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="Siti Aminah" />
                {errors.emergencyName && <p className="text-destructive text-sm mt-1">{errors.emergencyName.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground/80">Hubungan Kekeluargaan</label>
                <input {...register('emergencyRelation')} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.emergencyRelation ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="Ibu / Istri / Kakak" />
                {errors.emergencyRelation && <p className="text-destructive text-sm mt-1">{errors.emergencyRelation.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground/80">Nomor HP Aktif</label>
                <input {...register('emergencyPhone')} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.emergencyPhone ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="0813..." />
                {errors.emergencyPhone && <p className="text-destructive text-sm mt-1">{errors.emergencyPhone.message}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-medium text-foreground/80">Alamat Lengkap</label>
                  <button type="button" onClick={copyAddress} className="text-xs text-primary font-medium hover:underline">Samakan dengan pendaftar</button>
                </div>
                <textarea {...register('emergencyAddress')} rows={3} className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${errors.emergencyAddress ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="Jl. Mawar Raya No. 1..." />
                {errors.emergencyAddress && <p className="text-destructive text-sm mt-1">{errors.emergencyAddress.message}</p>}
              </div>
            </div>
          )}

          {/* STEP 3: Sosial Media */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-foreground">
              <h2 className="text-2xl font-bold text-foreground border-b border-black/5 dark:border-white/10 pb-4">Profil Sosial Media</h2>
              <p className="text-muted-foreground text-sm font-light">Wajib menyertakan minimal 2 link profil aktif Anda.</p>

              <div className="p-5 rounded-2xl glass-card space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-2">Platform 1</label>
                  <select {...register('platform1')} className="w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all glass-input [&>option]:bg-background [&>option]:text-foreground">
                    <option value="facebook">Facebook</option>
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                    <option value="twitter">Twitter/X</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-2">Link Profil</label>
                  <input {...register('profileUrl1')} className={`w-full px-4 py-3 rounded-xl border outline-none ${errors.profileUrl1 ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="https://..." />
                  {errors.profileUrl1 && <p className="text-destructive text-sm mt-1">{errors.profileUrl1.message}</p>}
                </div>
              </div>

              <div className="p-5 rounded-2xl glass-card space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-2">Platform 2</label>
                  <select {...register('platform2')} className="w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all glass-input [&>option]:bg-background [&>option]:text-foreground">
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                    <option value="tiktok">TikTok</option>
                    <option value="twitter">Twitter/X</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-2">Link Profil</label>
                  <input {...register('profileUrl2')} className={`w-full px-4 py-3 rounded-xl border outline-none ${errors.profileUrl2 ? 'border-destructive bg-destructive/10 text-foreground' : 'glass-input'}`} placeholder="https://..." />
                  {errors.profileUrl2 && <p className="text-red-500 text-sm mt-1">{errors.profileUrl2.message}</p>}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-bold text-foreground border-b border-black/5 dark:border-white/10 pb-4">{isEditMode ? 'Update Foto Verifikasi' : 'Foto Verifikasi'}</h2>
              <div className="bg-primary/5 text-primary p-4 rounded-xl text-sm border border-primary/20">
                <p className="font-bold mb-2">Instruksi:</p>
                <ul className="list-disc pl-5 space-y-1 font-light">
                  <li>Upload <strong>1 foto selfie</strong> holding KTP.</li>
                  {isEditMode && <li className="text-emerald-500 font-medium">Kosongkan jika foto lama sudah benar.</li>}
                  <li>Wajah terlihat jelas.</li>
                  <li>Memegang KTP asli.</li>
                  <li>Memegang kertas bertuliskan: <strong>ARISAN AMAN {new Date().toLocaleDateString('id-ID')} - {getValues('fullName') || 'NAMA ANDA'}</strong>.</li>
                </ul>
              </div>

              <div className="mt-4 border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors relative">
                {photoPreview ? (
                  <div className="w-full flex-col flex items-center">
                    <div className="relative h-64 w-full mb-4">
                      <Image 
                        src={photoPreview} 
                        alt="Preview" 
                        fill
                        className="object-contain rounded-lg shadow-sm" 
                        unoptimized
                      />
                    </div>
                    <button onClick={() => { setPhotoFile(null); setPhotoPreview(null); }} className="text-sm font-medium text-red-500 hover:text-red-700">
                      Hapus Foto
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center w-full h-full">
                    <Upload className="w-12 h-12 text-slate-400 mb-4" />
                    <span className="text-slate-600 font-medium font-sm mb-2">Klik atau drag untuk memilih foto</span>
                    <span className="text-slate-400 text-xs">Maksimal 2MB (Akan dikompres otomatis)</span>
                    <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                  </label>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: Video Komitmen */}
          {step === 5 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-white">
              <h2 className="text-2xl font-bold text-white border-b border-white/10 pb-4">Video Komitmen</h2>

              <p className="text-white/70 font-light">Terima kasih telah mengisi data awal Anda. Tahap terakhir untuk verifikasi adalah membacakan janji komitmen dalam bentuk video selfie.</p>

              <div className="bg-black/30 p-8 rounded-3xl relative border border-white/10 shadow-inner">
                <div className="absolute top-0 left-0 w-2 h-full bg-primary rounded-l-3xl"></div>
                <p className="text-primary font-medium italic leading-relaxed text-lg text-center font-serif">
                  &quot;{generateCommitmentText()}&quot;
                </p>
              </div>

              <div className="bg-primary/10 p-6 rounded-2xl border border-primary/20">
                <h3 className="font-bold text-primary mb-3 tracking-widest uppercase text-sm">Tugas Anda:</h3>
                <ol className="list-decimal pl-5 text-sm text-white/80 space-y-3 font-light">
                  <li>Rekam video selfie Anda secara langsung menggunakan kamera HP.</li>
                  <li>Bacakan teks janji di atas dengan jelas dan lantang.</li>
                  <li>Selesaikan pendaftaran ini dengan klik tombol &quot;Selesaikan Pendaftaran&quot;.</li>
                  <li>Kirimkan video ke Verifikator kami melalui WhatsApp dengan menekan tombol yang muncul setelah ini.</li>
                </ol>
              </div>

              <div className="flex items-start space-x-4 mt-8 p-5 border border-white/10 rounded-2xl bg-black/20">
                <input
                  type="checkbox"
                  id="agree"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-white/20 bg-black/50 text-primary focus:ring-primary focus:ring-offset-background"
                />
                <label htmlFor="agree" className="text-sm text-white/60 font-light leading-relaxed">
                  Saya menyatakan bahwa semua data yang saya masukkan adalah benar, dan saya bersedia diproses secara hukum serta disebarluaskan identitas saya di komunitas jika saya kabur atau mangkir dari kewajiban membayar arisan.
                </label>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="mt-10 flex justify-between border-t border-slate-100 pt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                disabled={isSubmitting}
                className="inline-flex items-center px-6 py-3 font-medium text-slate-600 bg-white border border-slate-300 rounded-full hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                <ChevronLeft className="w-5 h-5 mr-1" />
                Sebelumnya
              </button>
            ) : (
              <div></div> // Spacing
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center px-8 py-3 font-bold text-white bg-primary rounded-full hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all"
              >
                Selanjutnya
                <ChevronRight className="w-5 h-5 ml-1" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!agreed || !photoFile || isSubmitting}
                className="inline-flex items-center px-8 py-3 font-bold text-white bg-primary rounded-full hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Memproses...' : 'Kirim Pendaftaran'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
