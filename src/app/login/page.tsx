"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FileText, LockKeyhole } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const configured = isSupabaseConfigured();

  async function handleLogin(e: FormEvent) {
    e.preventDefault(); setError("");
    const supabase = createClient();
    if (!supabase) { setError("Supabase belum dikonfigurasi. Isi variabel .env.local atau Environment Variables di Vercel."); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { setError(error.message); return; }
    router.replace("/dashboard"); router.refresh();
  }

  return <main className="login-screen">
    <section className="login-hero">
      <div className="brand"><div className="brand-mark">BLK</div><div><div className="brand-title">KUMPULAN DOKUMEN LAPORAN</div><div className="brand-sub">BLK MEULABOH · BY MUJAHIDIN</div></div></div>
      <div><div className="eyebrow" style={{color:"#d7bd83"}}>DOCUMENT WORKSPACE</div><h1>Semua dokumen, dibuat langsung dari satu tempat.</h1><p>Pilih template, isi data pelatihan, lihat pratinjau, lalu cetak. Dokumen yang sudah memiliki pembuat otomatis tidak perlu disusun ulang di Word atau Excel.</p></div>
      <div style={{fontSize:11,color:"#a9c1b6"}}>BLK Meulaboh Kabupaten Aceh Barat</div>
    </section>
    <section className="login-form-wrap"><form className="login-form" onSubmit={handleLogin}>
      <div className="stat-icon" style={{width:46,height:46,marginBottom:20}}><LockKeyhole size={20}/></div>
      <h2>Selamat datang</h2><p>Masuk untuk membuka pusat pembuat dokumen BLK Meulaboh.</p>
      {!configured && <div className="alert" style={{marginBottom:16}}>Supabase belum tersambung. Isi <b>NEXT_PUBLIC_SUPABASE_URL</b> dan <b>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</b> setelah membuat project Supabase.</div>}
      {error && <div className="alert error" style={{marginBottom:16}}>{error}</div>}
      <div className="field"><label>Email</label><input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com" required/></div>
      <div className="field"><label>Kata sandi</label><input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan kata sandi" required/></div>
      <button className="btn btn-primary" style={{width:"100%",marginTop:8}} disabled={loading}>{loading?"Memproses…":"Masuk ke dashboard"}<FileText size={15}/></button>
      <div className="login-footer">Akun dibuat oleh administrator melalui Supabase Authentication. Pendaftaran umum tidak diaktifkan.</div>
    </form></section>
  </main>;
}
