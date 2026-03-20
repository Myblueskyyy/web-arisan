'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .order('registered_at', { ascending: false });

    if (!error && data) {
      setMembers(data);
    } else {
      console.warn("Could not fetch real members, loading mock data for demo.");
      setMembers([
        { id: '1', full_name: 'Budi Santoso', nik: '3201****0001', status: 'pending', phone: '08123456789', registered_at: new Date().toISOString() },
        { id: '2', full_name: 'Siti Aminah', nik: '3201****0002', status: 'verified', phone: '08123456788', registered_at: new Date(Date.now() - 86400000).toISOString() },
        { id: '3', full_name: 'Udin Sedunia', nik: '3201****0003', status: 'rejected', phone: '08123456787', registered_at: new Date(Date.now() - 172800000).toISOString() },
      ]);
    }
    setLoading(false);
  };

  const filteredMembers = members.filter(m => {
    const matchesSearch = m.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || m.nik?.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || m.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200"><CheckCircle className="w-3.5 h-3.5" /> Verified</span>;
      case 'rejected':
        return <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-md text-xs font-semibold bg-red-100 text-red-800 border border-red-200"><XCircle className="w-3.5 h-3.5" /> Rejected</span>;
      default:
        return <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-md text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200"><Clock className="w-3.5 h-3.5" /> Pending</span>;
    }
  };

  // Stats
  const statPending = members.filter(m => m.status === 'pending').length;
  const statVerified = members.filter(m => m.status === 'verified').length;
  const statRejected = members.filter(m => m.status === 'rejected').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-widest uppercase">Data Pendaftar</h1>
          <p className="text-muted-foreground text-sm font-light mt-1">Kelola proses verifikasi calon anggota Arisan & Dapin By:R&apos;a🌈💞.</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl flex flex-col hover:-translate-y-1 transition-transform">
          <span className="text-muted-foreground text-xs tracking-widest uppercase font-medium">Total Pendaftar</span>
          <span className="text-3xl font-bold text-foreground mt-2">{members.length}</span>
        </div>
        <div className="glass-card p-5 rounded-2xl flex flex-col hover:-translate-y-1 transition-transform border-primary/20">
          <span className="text-primary text-xs tracking-widest uppercase font-medium">Menunggu</span>
          <span className="text-3xl font-bold text-foreground mt-2">{statPending}</span>
        </div>
        <div className="glass-card p-5 rounded-2xl flex flex-col hover:-translate-y-1 transition-transform border-emerald-500/20">
          <span className="text-emerald-400 text-xs tracking-widest uppercase font-medium">Verified</span>
          <span className="text-3xl font-bold text-foreground mt-2">{statVerified}</span>
        </div>
        <div className="glass-card p-5 rounded-2xl flex flex-col hover:-translate-y-1 transition-transform border-destructive/20">
          <span className="text-destructive text-xs tracking-widest uppercase font-medium">Ditolak</span>
          <span className="text-3xl font-bold text-foreground mt-2">{statRejected}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
          <input 
            type="text" 
            placeholder="Cari nama atau NIK..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="glass-input !bg-black/5 dark:!bg-black/20 pl-10"
          />
        </div>
        <div className="w-full sm:w-auto">
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="glass-input !bg-black/5 dark:!bg-black/20 px-4"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table Area */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-muted-foreground">
            <thead className="bg-black/5 dark:bg-white/5 border-b border-black/5 dark:border-white/10 text-muted-foreground/70 font-medium whitespace-nowrap tracking-wider text-xs uppercase">
              <tr>
                <th className="px-6 py-4">Nama Lengkap</th>
                <th className="px-6 py-4">NIK (Masked)</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Tanggal Daftar</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground/60">
                    <div className="inline-flex items-center gap-2">
                       <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></span>
                       Memuat data pendaftar...
                    </div>
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground/60 font-light">Tidak ada pendaftar ditemukan.</td>
                </tr>
              ) : (
                filteredMembers.map((m) => {
                  // Mask NIK: e.g. 3201****0001
                  const nikStr = m.nik || '';
                  const maskedNik = nikStr.length >= 8 
                    ? `${nikStr.substring(0, 4)}••••••••${nikStr.substring(nikStr.length - 4)}` 
                    : nikStr;
                  const dateReg = m.registered_at ? new Date(m.registered_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'}) : '-';

                  return (
                    <tr key={m.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-semibold text-foreground">{m.full_name}</td>
                      <td className="px-6 py-4 font-mono text-xs text-muted-foreground/60">{maskedNik}</td>
                      <td className="px-6 py-4">{getStatusBadge(m.status)}</td>
                      <td className="px-6 py-4 text-muted-foreground/60">{dateReg}</td>
                      <td className="px-6 py-4 text-right">
                        <Link 
                          href={`/admin/member/${m.id}`}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors border border-primary/20"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1.5" />
                          Detail
                        </Link>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
