"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Save, Settings2, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Annual = { year: number; dipa_number: string | null; dipa_date: string | null; institution_name: string; notes: string | null };
export default function SettingsClient() {
  const supabase = createClient();
  const [year, setYear] = useState(new Date().getFullYear());
  const [dipa, setDipa] = useState("");
  const [date, setDate] = useState("");
  const [institution, setInstitution] = useState("BLK Meulaboh Kabupaten Aceh Barat");
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState<Annual[]>([]);
  const [signatoryId, setSignatoryId] = useState("");
  const [signatoryName, setSignatoryName] = useState("");
  const [signatoryNip, setSignatoryNip] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savingSignatory, setSavingSignatory] = useState(false);

  async function load() {
    if (!supabase) return;
    const [{ data }, { data: signer }] = await Promise.all([
      supabase.from("annual_settings").select("*").order("year", { ascending: false }),
      supabase.from("blk_signatories").select("id,display_name,nip").eq("is_default", true).limit(1).maybeSingle(),
    ]);
    setRows((data ?? []) as Annual[]);
    if (signer) { setSignatoryId(signer.id); setSignatoryName(signer.display_name ?? ""); setSignatoryNip(signer.nip ?? ""); }
  }
  useEffect(() => { void load(); }, []);

  function choose(r: Annual) { setYear(r.year); setDipa(r.dipa_number ?? ""); setDate(r.dipa_date ?? ""); setInstitution(r.institution_name); setNotes(r.notes ?? ""); setMessage(""); setError(""); }
  async function saveAnnual(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    setSaving(true); setMessage(""); setError("");
    const { error: saveError } = await supabase.from("annual_settings").upsert({ year, dipa_number: dipa || null, dipa_date: date || null, institution_name: institution, notes: notes || null, updated_at: new Date().toISOString() }, { onConflict: "year" });
    setSaving(false);
    if (saveError) { setError(saveError.message); return; }
    setMessage(`Pengaturan tahun ${year} berhasil disimpan.`); await load();
  }
  async function saveSigner(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    if (!signatoryName.trim()) { setError("Nama pejabat wajib diisi."); return; }
    setSavingSignatory(true); setMessage(""); setError("");
    await supabase.from("blk_signatories").update({ is_default: false }).eq("is_default", true);
    const payload = { display_name: signatoryName.trim(), nip: signatoryNip.trim() || null, position: "Kepala UPTD - BLK Meulaboh", is_default: true, updated_at: new Date().toISOString() };
    const result = signatoryId
      ? await supabase.from("blk_signatories").update(payload).eq("id", signatoryId).select("id").single()
      : await supabase.from("blk_signatories").insert(payload).select("id").single();
    setSavingSignatory(false);
    if (result.error || !result.data) { setError(result.error?.message ?? "Data pejabat gagal disimpan."); return; }
    setSignatoryId(result.data.id); setMessage("Nama Kepala BLK dan NIP default berhasil disimpan. Formulir dokumen baru akan mengisinya otomatis."); await load();
  }

  return <main className="content">
    <div className="page-heading"><div><div className="eyebrow">PENGATURAN / REFERENSI</div><h1 className="page-title">Pengaturan dokumen.</h1><p className="page-subtitle">Simpan data tahunan dan pejabat penandatangan agar dapat dipakai kembali oleh seluruh pembuat dokumen.</p></div></div>
    {message && <div className="alert success-alert" style={{ marginBottom: 14 }}>{message}</div>}{error && <div className="alert error" style={{ marginBottom: 14 }}>{error}</div>}
    <div className="two-col">
      <section className="card section-card">
        <div className="builder-section-title"><div className="stat-icon"><Settings2 size={18}/></div><div><h2>Pengaturan DIPA tahunan</h2><p>Nomor DIPA berlaku sama untuk seluruh jurusan pada tahun yang sama.</p></div></div>
        <form onSubmit={saveAnnual}>
          <div className="form-grid">
            <div className="field"><label>Tahun anggaran</label><input type="number" min="2020" max="2100" value={year} onChange={(e) => setYear(Number(e.target.value))} required/></div>
            <div className="field"><label>Tanggal DIPA</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)}/></div>
            <div className="field full"><label>Nomor DIPA</label><input value={dipa} onChange={(e) => setDipa(e.target.value)} placeholder="Masukkan nomor DIPA tahun ini"/></div>
            <div className="field full"><label>Nama instansi</label><input value={institution} onChange={(e) => setInstitution(e.target.value)}/></div>
            <div className="field full"><label>Catatan (opsional)</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan pengaturan tahun anggaran"/></div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 18 }} disabled={saving}><Save size={14}/>{saving ? "Menyimpan…" : "Simpan pengaturan tahun"}</button>
        </form>
        <div className="section-title" style={{ marginTop: 26 }}>Riwayat pengaturan tahun</div>
        <p className="section-desc">Pilih tahun lama untuk melihat atau memperbarui datanya.</p>
        {rows.length === 0 ? <div className="empty-state small">Belum ada data tahunan.</div> : <div className="report-list">{rows.map((r) => <button key={r.year} className="report-row" style={{ width: "100%", textAlign: "left", background: "white", border: "1px solid var(--line)" }} onClick={() => choose(r)}><div><div className="report-name">Tahun Anggaran {r.year}</div><div className="report-meta">{r.dipa_number || "Nomor DIPA belum diisi"}</div></div><span className="pill">Pilih</span></button>)}</div>}
        <div className="alert info" style={{ marginTop: 16 }}>Nomor DIPA disimpan berdasarkan tahun. Data DIPA tahun sebelumnya tidak tertimpa saat kamu menambahkan tahun baru.</div>
      </section>
      <section className="card section-card">
        <div className="builder-section-title"><div className="stat-icon"><UserRound size={18}/></div><div><h2>Pejabat penandatangan default</h2><p>Nama dan NIP akan otomatis muncul pada formulir dokumen baru, tetapi tetap bisa diubah per dokumen.</p></div></div>
        <form onSubmit={saveSigner}>
          <div className="form-grid">
            <div className="field full"><label>Nama Kepala BLK</label><input value={signatoryName} onChange={(e) => setSignatoryName(e.target.value)} placeholder="Nama lengkap Kepala BLK" required/></div>
            <div className="field full"><label>NIP</label><input value={signatoryNip} onChange={(e) => setSignatoryNip(e.target.value)} placeholder="Nomor Induk Pegawai"/></div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 18 }} disabled={savingSignatory}><Save size={14}/>{savingSignatory ? "Menyimpan…" : "Simpan pejabat default"}</button>
        </form>
        <div className="alert info" style={{ marginTop: 18 }}>Jika pejabat berganti, ubah data di sini. Dokumen lama tetap menyimpan nama dan NIP yang sudah tercatat pada saat dokumen dibuat.</div>
      </section>
    </div>
  </main>;
}
