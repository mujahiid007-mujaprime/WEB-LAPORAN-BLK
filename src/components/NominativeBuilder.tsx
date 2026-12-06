"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ClipboardPaste, FileDown, Plus, Printer, Save, Trash2, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PROGRAMS } from "@/data/document-catalog";

type Participant = {
  id: string;
  full_name: string;
  identity_number: string;
  birthplace: string;
  birth_date: string;
  gender: string;
  education: string;
  address: string;
  phone: string;
  email: string;
};
type SavedDoc = { id: string; title: string; program_name: string; batch: string; year: number; updated_at: string };
type NominativeDoc = {
  id?: string;
  batch: string;
  program_name: string;
  vocational_field: string;
  year: number;
  document_date: string;
  signatory_name: string;
  signatory_nip: string;
};
const emptyParticipant = (): Participant => ({ id: crypto.randomUUID(), full_name: "", identity_number: "", birthplace: "", birth_date: "", gender: "", education: "", address: "", phone: "", email: "" });
const initialDoc = (): NominativeDoc => ({ batch: "2", program_name: "Digital Marketing", vocational_field: "Bisnis dan Manajemen", year: new Date().getFullYear(), document_date: new Date().toISOString().slice(0, 10), signatory_name: "", signatory_nip: "" });
const COLS = [0.889, 3.607, 3.099, 2.591, 2.591, 1.767, 2.0, 5.53, 2.184, 3.688];
const HEADERS = ["NO.", "NAMA", "NIK KTP", "TEMPAT LAHIR", "TANGGAL LAHIR", "JENIS\nKELAMIN", "PENDIDIKAN", "ALAMAT", "NO. HP", "EMAIL"];
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
function formatDate(value: string) {
  if (!value) return "................................";
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
function parsePastedDate(value: string) {
  const v = value.trim();
  if (!v) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const m = v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return v;
}
function makePages(participants: Participant[]) {
  const list = participants.length ? participants : [];
  const total = Math.max(1, Math.ceil(list.length / 16));
  return Array.from({ length: total }, (_, pageIndex) => {
    const rows = list.slice(pageIndex * 16, pageIndex * 16 + 16);
    return { pageIndex, rows: Array.from({ length: 16 }, (_, i) => rows[i] ?? null) };
  });
}

export default function NominativeBuilder() {
  const supabase = createClient();
  const [doc, setDoc] = useState<NominativeDoc>(initialDoc);
  const [participants, setParticipants] = useState<Participant[]>([emptyParticipant()]);
  const [savedDocs, setSavedDocs] = useState<SavedDoc[]>([]);
  const [currentId, setCurrentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const pages = useMemo(() => makePages(participants.filter((p) => p.full_name.trim() || p.identity_number.trim())), [participants]);

  async function loadSaved() {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    const [{ data, error: loadError }, { data: signer }] = await Promise.all([
      supabase.from("nominative_documents").select("id,title,program_name,batch,year,updated_at").order("updated_at", { ascending: false }).limit(30),
      supabase.from("blk_signatories").select("display_name,nip").eq("is_default", true).limit(1).maybeSingle(),
    ]);
    if (loadError) setError(loadError.message);
    setSavedDocs((data ?? []) as SavedDoc[]);
    if (signer) setDoc((old) => ({ ...old, signatory_name: old.signatory_name || signer.display_name || "", signatory_nip: old.signatory_nip || signer.nip || "" }));
    setLoading(false);
  }
  useEffect(() => { void loadSaved(); }, []);

  function updateDoc<K extends keyof NominativeDoc>(key: K, value: NominativeDoc[K]) {
    setDoc((old) => {
      const next = { ...old, [key]: value };
      if (key === "program_name") {
        const found = PROGRAMS.find((p) => p.name === String(value));
        if (found) next.vocational_field = found.vocationalField;
      }
      return next;
    });
  }
  function updateParticipant(id: string, key: keyof Participant, value: string) {
    setParticipants((old) => old.map((p) => p.id === id ? { ...p, [key]: value } : p));
  }
  function addParticipant() { setParticipants((old) => [...old, emptyParticipant()]); }
  function removeParticipant(id: string) { setParticipants((old) => old.filter((p) => p.id !== id)); }

  function importPastedRows() {
    const lines = pasteText.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    const imported = lines.map((line) => {
      const cells = line.includes("\t") ? line.split("\t") : line.split(";");
      let v = cells.map((x) => x.trim());
      if (/nama/i.test(v[0] ?? "") && /nik/i.test(v[1] ?? "")) return null;
      if (v.length >= 10 && /^\d+$/.test(v[0] ?? "")) v = v.slice(1);
      return {
        ...emptyParticipant(),
        full_name: v[0] ?? "", identity_number: v[1] ?? "", birthplace: v[2] ?? "",
        birth_date: parsePastedDate(v[3] ?? ""), gender: v[4] ?? "", education: v[5] ?? "",
        address: v[6] ?? "", phone: v[7] ?? "", email: v[8] ?? "",
      };
    }).filter((p): p is Participant => Boolean(p && (p.full_name || p.identity_number)));
    if (!imported.length) { setError("Tidak ada baris peserta yang terbaca. Urutan kolom: Nama, NIK, Tempat Lahir, Tanggal Lahir, Jenis Kelamin, Pendidikan, Alamat, No. HP, Email."); return; }
    setParticipants(imported);
    setPasteText(""); setPasteOpen(false); setError(""); setMessage(`${imported.length} peserta berhasil dimasukkan. Periksa kembali data sebelum mencetak.`);
  }

  async function loadDocument(id: string) {
    if (!supabase || !id) return;
    setError(""); setMessage("");
    const [{ data: d, error: dErr }, { data: p, error: pErr }] = await Promise.all([
      supabase.from("nominative_documents").select("*").eq("id", id).single(),
      supabase.from("nominative_participants").select("*").eq("document_id", id).order("sequence_number"),
    ]);
    if (dErr || !d) { setError(dErr?.message ?? "Dokumen tidak ditemukan."); return; }
    if (pErr) { setError(pErr.message); return; }
    setDoc({ id: d.id, batch: d.batch ?? "1", program_name: d.program_name, vocational_field: d.vocational_field ?? "", year: d.year, document_date: d.document_date ?? "", signatory_name: d.signatory_name ?? "", signatory_nip: d.signatory_nip ?? "" });
    setParticipants((p ?? []).map((x: any) => ({ id: x.id ?? crypto.randomUUID(), full_name: x.full_name ?? "", identity_number: x.identity_number ?? "", birthplace: x.birthplace ?? "", birth_date: x.birth_date ?? "", gender: x.gender ?? "", education: x.education ?? "", address: x.address ?? "", phone: x.phone ?? "", email: x.email ?? "" })));
    setCurrentId(id); setMessage("Dokumen tersimpan berhasil dibuka.");
  }

  async function saveDocument() {
    if (!supabase) { setError("Koneksi Supabase belum tersedia."); return; }
    if (!doc.program_name.trim()) { setError("Nama program pelatihan wajib diisi."); return; }
    setSaving(true); setError(""); setMessage("");
    const clean = participants.filter((p) => p.full_name.trim() || p.identity_number.trim()).map((p, i) => ({
      sequence_number: i + 1, full_name: p.full_name.trim(), identity_number: p.identity_number.trim() || null,
      birthplace: p.birthplace.trim() || null, birth_date: p.birth_date || null, gender: p.gender || null,
      education: p.education.trim() || null, address: p.address.trim() || null, phone: p.phone.trim() || null, email: p.email.trim() || null,
    }));
    const payload = { title: `Data Nominatif Batch ${doc.batch}`, batch: doc.batch, program_name: doc.program_name, vocational_field: doc.vocational_field, year: doc.year, document_date: doc.document_date || null, signatory_name: doc.signatory_name || null, signatory_nip: doc.signatory_nip || null, updated_at: new Date().toISOString() };
    let id = currentId;
    if (id) {
      const { error: updateError } = await supabase.from("nominative_documents").update(payload).eq("id", id);
      if (updateError) { setSaving(false); setError(updateError.message); return; }
      const { error: deleteError } = await supabase.from("nominative_participants").delete().eq("document_id", id);
      if (deleteError) { setSaving(false); setError(deleteError.message); return; }
    } else {
      const { data, error: insertError } = await supabase.from("nominative_documents").insert(payload).select("id").single();
      if (insertError || !data) { setSaving(false); setError(insertError?.message ?? "Dokumen gagal disimpan."); return; }
      id = data.id; setCurrentId(id);
    }
    if (clean.length) {
      const { error: participantError } = await supabase.from("nominative_participants").insert(clean.map((p) => ({ ...p, document_id: id })));
      if (participantError) { setSaving(false); setError(participantError.message); return; }
    }
    setSaving(false); setMessage("Data Daftar Nominatif berhasil disimpan di Supabase."); await loadSaved();
  }

  function newDocument() {
    setDoc(initialDoc()); setParticipants([emptyParticipant()]); setCurrentId(""); setMessage("Formulir baru siap diisi."); setError("");
  }
  function printDocument() { window.print(); }
  const pageList = pages.length ? pages : makePages([]);

  return (
    <main className="content nominative-workspace">
      <div className="page-heading no-print">
        <div><div className="eyebrow">PEMBUAT DOKUMEN / DAFTAR NOMINATIF</div><h1 className="page-title">Daftar Nominatif Peserta.</h1><p className="page-subtitle">Isi data di sini. Tata letak cetak mengikuti file Word asli yang kamu berikan.</p></div>
        <div className="heading-actions"><Link className="btn btn-outline" href="/dashboard"><ArrowLeft size={15}/>Ruang dokumen</Link><a className="btn btn-light" href="/api/templates/tpl-nominatif-01"><FileDown size={14}/>Template Word asli</a><button className="btn btn-light" onClick={newDocument}>Dokumen baru</button></div>
      </div>

      <div className="builder-layout no-print">
        <section className="card builder-form-card">
          <div className="builder-section-title"><div className="stat-icon"><FileDown size={17}/></div><div><h2>Identitas dokumen</h2><p>Bagian yang bisa kamu ubah pada template.</p></div></div>
          {message && <div className="alert success-alert">{message}</div>}{error && <div className="alert error">{error}</div>}
          <div className="form-grid">
            <div className="field"><label>Nomor Batch</label><input value={doc.batch} onChange={(e) => updateDoc("batch", e.target.value)} placeholder="Contoh: 2" /></div>
            <div className="field"><label>Tahun Anggaran</label><input type="number" min="2020" max="2100" value={doc.year} onChange={(e) => updateDoc("year", Number(e.target.value))} /></div>
            <div className="field full"><label>Program Pelatihan</label><select value={doc.program_name} onChange={(e) => updateDoc("program_name", e.target.value)}>{PROGRAMS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}</select></div>
            <div className="field full"><label>Sub Kejuruan</label><input value={doc.vocational_field} onChange={(e) => updateDoc("vocational_field", e.target.value)} placeholder="Isi sub kejuruan" /></div>
            <div className="field"><label>Tanggal dokumen</label><input type="date" value={doc.document_date} onChange={(e) => updateDoc("document_date", e.target.value)} /></div>
            <div className="field"><label>Nama Kepala BLK</label><input value={doc.signatory_name} onChange={(e) => updateDoc("signatory_name", e.target.value)} placeholder="Nama lengkap" /></div>
            <div className="field full"><label>NIP Kepala BLK</label><input value={doc.signatory_nip} onChange={(e) => updateDoc("signatory_nip", e.target.value)} placeholder="Nomor Induk Pegawai" /></div>
          </div>
          <div className="builder-section-title participants-title"><div className="stat-icon"><Users size={17}/></div><div><h2>Data peserta</h2><p>Urutan kolom mengikuti template nominatif.</p></div></div>
          <div className="participant-toolbar"><span className="pill">{participants.filter((p) => p.full_name.trim()).length} peserta terisi</span><div><button className="btn btn-light btn-small" onClick={() => setPasteOpen((v) => !v)}><ClipboardPaste size={14}/>Tempel banyak data</button><button className="btn btn-primary btn-small" onClick={addParticipant}><Plus size={14}/>Tambah baris</button></div></div>
          {pasteOpen && <div className="paste-panel"><label>Tempel data dari Excel (9 kolom dipisahkan Tab)</label><textarea rows={5} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder={'Nama [Tab] NIK [Tab] Tempat Lahir [Tab] Tanggal Lahir [Tab] L/P [Tab] Pendidikan [Tab] Alamat [Tab] No. HP [Tab] Email'} /><div className="paste-actions"><button className="btn btn-outline btn-small" onClick={() => setPasteOpen(false)}>Batal</button><button className="btn btn-primary btn-small" onClick={importPastedRows}>Masukkan data peserta</button></div></div>}
          <div className="participant-editor-wrap"><table className="participant-editor"><thead><tr><th>No.</th><th>Nama</th><th>NIK KTP</th><th>Tempat lahir</th><th>Tanggal lahir</th><th>Jenis kelamin</th><th>Pendidikan</th><th>Alamat</th><th>No. HP</th><th>Email</th><th></th></tr></thead><tbody>{participants.map((p, index) => <tr key={p.id}><td>{index + 1}</td><td><input aria-label="Nama" value={p.full_name} onChange={(e) => updateParticipant(p.id, "full_name", e.target.value)} placeholder="Nama lengkap" /></td><td><input aria-label="NIK KTP" value={p.identity_number} onChange={(e) => updateParticipant(p.id, "identity_number", e.target.value)} maxLength={16} /></td><td><input aria-label="Tempat lahir" value={p.birthplace} onChange={(e) => updateParticipant(p.id, "birthplace", e.target.value)} /></td><td><input aria-label="Tanggal lahir" type="date" value={p.birth_date} onChange={(e) => updateParticipant(p.id, "birth_date", e.target.value)} /></td><td><select aria-label="Jenis kelamin" value={p.gender} onChange={(e) => updateParticipant(p.id, "gender", e.target.value)}><option value="">-</option><option value="L">L</option><option value="P">P</option></select></td><td><input aria-label="Pendidikan" value={p.education} onChange={(e) => updateParticipant(p.id, "education", e.target.value)} placeholder="SMA/SMK" /></td><td><input aria-label="Alamat" value={p.address} onChange={(e) => updateParticipant(p.id, "address", e.target.value)} /></td><td><input aria-label="Nomor HP" value={p.phone} onChange={(e) => updateParticipant(p.id, "phone", e.target.value)} /></td><td><input aria-label="Email" type="email" value={p.email} onChange={(e) => updateParticipant(p.id, "email", e.target.value)} /></td><td><button className="icon-button danger" title="Hapus peserta" onClick={() => removeParticipant(p.id)}><Trash2 size={14}/></button></td></tr>)}</tbody></table></div>
          <div className="form-footnote">Data NIK, tanggal lahir, nomor HP, dan email merupakan data pribadi. Akun yang dapat login harus dibatasi untuk petugas yang berwenang.</div>
          <div className="builder-bottom-actions"><button className="btn btn-outline" onClick={newDocument}>Kosongkan formulir</button><button className="btn btn-primary" onClick={saveDocument} disabled={saving}><Save size={15}/>{saving ? "Menyimpan…" : currentId ? "Simpan perubahan" : "Simpan dokumen"}</button></div>
        </section>
        <aside className="card saved-docs-card">
          <div className="builder-section-title"><div className="stat-icon"><Check size={17}/></div><div><h2>Dokumen tersimpan</h2><p>Buka kembali data nominatif sebelumnya.</p></div></div>
          {loading ? <div className="empty-state small">Memuat dokumen…</div> : savedDocs.length ? <div className="saved-doc-list">{savedDocs.map((d) => <button key={d.id} className={`saved-doc-row ${currentId === d.id ? "active" : ""}`} onClick={() => loadDocument(d.id)}><span className="saved-doc-name">{d.program_name}</span><span className="saved-doc-meta">Batch {d.batch} · {d.year}</span></button>)}</div> : <div className="empty-state small">Belum ada Daftar Nominatif tersimpan.</div>}
          <div className="alert info" style={{marginTop:16}}>Satu dokumen dapat memuat lebih dari 16 peserta. Website membuat halaman lanjutan dan mengulang kop, judul, serta header tabel.</div>
          <div className="preview-summary"><span>Jumlah halaman</span><strong>{pageList.length}</strong><span>Peserta terisi</span><strong>{participants.filter((p) => p.full_name.trim()).length}</strong><span>Baris per halaman</span><strong>16</strong></div>
        </aside>
      </div>

      <section className="preview-section no-print"><div className="preview-heading"><div><div className="eyebrow">PRATINJAU CETAK</div><h2>Hasil dokumen</h2><p>Periksa kembali isi dan ejaan sebelum mencetak.</p></div><div className="preview-actions"><button className="btn btn-outline" onClick={printDocument}><Printer size={15}/>Cetak langsung</button><button className="btn btn-primary" onClick={printDocument}><FileDown size={15}/>Simpan PDF</button></div></div></section>
      <div className="print-area nominative-print-area">
        {pageList.map((page) => <section className="nominative-paper" key={page.pageIndex}>
          <div className="nominative-letterhead">
            <img src="/logo-aceh-barat.jpeg" alt="Logo Kabupaten Aceh Barat" />
            <div className="nominative-letterhead-text">
              <div>PEMERINTAH KABUPATEN ACEH BARAT</div>
              <strong>DINAS TRANSMIGRASI DAN TENAGA KERJA</strong>
              <b>UPTD - BALAI LATIHAN KERJA (BLK) MEULABOH</b>
              <small>Jalan Gajah Mada, Lapang Teungoh, Meulaboh</small>
              <small>Email : meulabohuptdblk@gmail.com</small>
            </div>
          </div>
          <div className="nominative-rule" />
          <div className="nominative-title-block">
            <strong>DATA NOMINATIF BATCH {doc.batch || "…"}</strong>
            <b>PESERTA PELATIHAN BERBASIS KOMPETENSI (PBK) {doc.program_name.toUpperCase()}</b>
            <b>SUB KEJURUAN {doc.vocational_field.toUpperCase()}</b>
            <strong>TAHUN ANGGARAN {doc.year}</strong>
          </div>
          <table className="nominative-table">
            <colgroup>{COLS.map((w, i) => <col key={i} style={{ width: `${w}cm` }} />)}</colgroup>
            <thead><tr>{HEADERS.map((h) => <th key={h}>{h.split("\n").map((part, i) => <span key={i}>{part}</span>)}</th>)}</tr></thead>
            <tbody>
              <tr className="nominative-number-row">{Array.from({ length: 10 }, (_, i) => <td key={i}>{i === 0 ? "" : i}</td>)}</tr>
              {page.rows.map((p, i) => <tr className="nominative-person-row" key={p?.id ?? `blank-${page.pageIndex}-${i}`}>
                <td>{page.pageIndex * 16 + i + 1}</td><td>{p?.full_name ?? ""}</td><td>{p?.identity_number ?? ""}</td><td>{p?.birthplace ?? ""}</td><td>{p?.birth_date ? formatDate(p.birth_date) : ""}</td><td>{p?.gender ?? ""}</td><td>{p?.education ?? ""}</td><td>{p?.address ?? ""}</td><td>{p?.phone ?? ""}</td><td>{p?.email ?? ""}</td>
              </tr>)}
            </tbody>
          </table>
          {page.pageIndex === pageList.length - 1 && <div className="nominative-signature"><div>Meulaboh, {formatDate(doc.document_date)} </div><div>Kepala UPTD - BLK Meulaboh</div><div className="signature-space"/><strong>{doc.signatory_name || "................................................"}</strong><div>NIP. {doc.signatory_nip || "........................................"}</div></div>}
          <div className="nominative-page-indicator">Halaman {page.pageIndex + 1} dari {pageList.length}</div>
        </section>)}
      </div>
    </main>
  );
}
