"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileDown, Plus, Printer, Save, Trash2, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DOCUMENT_CATALOG, PROGRAMS, type DocumentItem } from "@/data/document-catalog";
import skTemplates from "@/data/sk-templates.json";

type FieldState = {
  program_name: string; vocational_field: string; year: number; batch: string; document_date: string;
  letter_number: string; dipa_number: string; dipa_date: string; start_date: string; end_date: string;
  duration_days: string; training_hours: string; participant_count: string; week_number: string; month_name: string;
  signatory_name: string; signatory_nip: string; instructor_name: string; dudi_name: string; company_name: string;
  company_address: string; recipient: string; subject: string; place: string; time: string; body: string;
  title: string; speaker_name: string; reference_number: string; reference_date: string; contact_person: string;
  requirements: string; class_responsible: string; notes: string;
};
type Replacement = { id: string; from: string; to: string };
type ScheduleRow = { id: string; name: string; day: string; date: string; time: string; unit: string; hours: string; instructor: string };
type AttendancePerson = { id: string; name: string };
type SkTemplate = typeof skTemplates[number];
const today = () => new Date().toISOString().slice(0, 10);
const initialFields = (program = PROGRAMS[0]) : FieldState => ({
  program_name: program.name, vocational_field: program.vocationalField, year: new Date().getFullYear(), batch: "2", document_date: today(),
  letter_number: "", dipa_number: "", dipa_date: "", start_date: "", end_date: "", duration_days: "", training_hours: "", participant_count: "16", week_number: "1", month_name: "",
  signatory_name: "", signatory_nip: "", instructor_name: "", dudi_name: "", company_name: "", company_address: "", recipient: "", subject: "", place: "UPTD BLK Meulaboh Kabupaten Aceh Barat", time: "08.00 s/d 16.00 WIB", body: "", title: "", speaker_name: "", reference_number: "", reference_date: "", contact_person: "", requirements: "", class_responsible: "", notes: ""
});
const makeScheduleRow = (): ScheduleRow => ({ id: crypto.randomUUID(), name: "", day: "", date: "", time: "08:00-11:15", unit: "", hours: "", instructor: "" });
const makePerson = (): AttendancePerson => ({ id: crypto.randomUUID(), name: "" });
const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const days = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"];
function fmtDate(value: string) { if (!value) return "................................"; const d = new Date(`${value}T00:00:00`); return Number.isNaN(d.getTime()) ? value : `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`; }
function dateRange(f: FieldState) { if (f.start_date && f.end_date) return `${fmtDate(f.start_date)} s/d ${fmtDate(f.end_date)}`; return "........................................................"; }
function replaceText(source: string, f: FieldState, replacements: Replacement[]) {
  let text = source;
  const pairs: [string, string][] = [
    ["${ttd_pengirim}", ""], ["${nama_pengirim}", f.signatory_name || "........................................"], ["${nip_pengirim}", f.signatory_nip || "........................................"],
  ];
  for (const [from, to] of pairs) text = text.split(from).join(to);
  // Apply the BLK naming convention previously requested for SK documents only.
  text = text.replace(/UPTD\s+BALAI LATIHAN KERJA MEULABOH KABUPATEN ACEH BARAT/gi, "BLK MEULABOH KABUPATEN ACEH BARAT");
  text = text.replace(/UPTD\s+Balai Latihan Kerja Meulaboh Kabupaten Aceh Barat/g, "BLK Meulaboh Kabupaten Aceh Barat");
  text = text.replace(/UPTD\s+BALAI LATIHAN KERJA MEULABOH/gi, "BLK MEULABOH KABUPATEN ACEH BARAT");
  text = text.replace(/UPTD\s+Balai Latihan Kerja Meulaboh/g, "BLK Meulaboh Kabupaten Aceh Barat");
  if (f.letter_number) text = text.replace(/2\.14\/\d+\/LP\.00\.07\/[A-Z]+\/\d{4}/g, f.letter_number);
  if (f.dipa_number) text = text.replace(/026\.13\.2\.065106\/\d{4}/g, f.dipa_number);
  if (f.dipa_date) text = text.replace(/\d{1,2} [A-Za-z]+ \d{4}(?=\.)/g, (match) => match === "01 Desember 2025" ? fmtDate(f.dipa_date) : match);
  if (f.start_date && f.end_date) {
    const range = dateRange(f);
    text = text.replace(/\d{1,2} [A-Za-z]+ \d{4} sampai dengan \d{1,2} [A-Za-z]+ \d{4}/gi, range);
    text = text.replace(/\d{1,2} [A-Za-z]+ \d{4} s\.d\. \d{1,2} [A-Za-z]+ \d{4}/gi, range);
  }
  if (f.year) text = text.replace(/2026/g, String(f.year));
  if (f.program_name) {
    const p = f.program_name;
    // The selected source template is already program-specific. Keep its source wording unless the user chooses a different program.
    text = text.replace(/UPTD BLK MEULABOH KABUPATEN ACEH BARATTAHUN/g, "UPTD BLK MEULABOH KABUPATEN ACEH BARAT TAHUN");
    if (p.toLowerCase().includes("kopi")) text = text.replace(/PERACIKAN MINUMAN KOPI II/gi, p.toUpperCase());
  }
  for (const r of replacements) if (r.from.trim()) text = text.split(r.from).join(r.to);
  return text;
}

export default function DocumentBuilder({ item }: { item: DocumentItem }) {
  const supabase = createClient();
  const [fields, setFields] = useState<FieldState>(() => initialFields());
  const [participants, setParticipants] = useState<AttendancePerson[]>(Array.from({ length: 16 }, makePerson));
  const [scheduleRows, setScheduleRows] = useState<ScheduleRow[]>([makeScheduleRow()]);
  const [replacements, setReplacements] = useState<Replacement[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [savedId, setSavedId] = useState("");
  const [savedRecords, setSavedRecords] = useState<any[]>([]);
  const [savedNominativeDocs, setSavedNominativeDocs] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);

  const skType = item.slug === "sk-instruktur" ? "SK Instruktur" : item.slug === "sk-dudi" ? "SK DUDI" : item.slug === "sk-soft-skill" ? "SK Soft Skill" : item.slug === "sk-penyelenggaraan" ? "SK Penyelenggaraan PBK Non Boarding" : "";
  const availableSk = useMemo(() => (skTemplates as SkTemplate[]).filter((t) => t.type === skType).sort((a, b) => Number(b.name.toUpperCase().includes("REVISI")) - Number(a.name.toUpperCase().includes("REVISI"))), [skType]);
  const availableSkPrograms = useMemo(() => Array.from(new Set(availableSk.map((t) => t.program))), [availableSk]);
  const selectedSk = availableSk.find((t) => t.id === selectedTemplateId) ?? availableSk[0];

  useEffect(() => {
    if (availableSk.length && !selectedTemplateId) {
      setSelectedTemplateId(availableSk[0].id);
      setFields((old) => ({ ...old, program_name: availableSk[0].program, vocational_field: PROGRAMS.find((p) => p.name === availableSk[0].program)?.vocationalField ?? old.vocational_field }));
    }
  }, [availableSk, selectedTemplateId]);

  useEffect(() => {
    async function load() {
      if (!supabase) return;
      const [{ data }, { data: nominatives }] = await Promise.all([
        supabase.from("document_records").select("id,title,program_name,year,batch,created_at,payload").eq("document_slug", item.slug).order("created_at", { ascending: false }).limit(10),
        supabase.from("nominative_documents").select("id,program_name,batch,year,updated_at").order("updated_at", { ascending: false }).limit(20),
      ]);
      setSavedRecords(data ?? []);
      setSavedNominativeDocs(nominatives ?? []);
    }
    void load();
  }, [item.slug]);

  useEffect(() => {
    async function loadAnnualDefaults() {
      if (!supabase) return;
      const [{ data: annual }, { data: signer }] = await Promise.all([
        supabase.from("annual_settings").select("dipa_number,dipa_date").eq("year", fields.year).maybeSingle(),
        supabase.from("blk_signatories").select("display_name,nip").eq("is_default", true).limit(1).maybeSingle(),
      ]);
      setFields((old) => ({
        ...old,
        dipa_number: old.dipa_number || annual?.dipa_number || "",
        dipa_date: old.dipa_date || annual?.dipa_date || "",
        signatory_name: old.signatory_name || signer?.display_name || "",
        signatory_nip: old.signatory_nip || signer?.nip || "",
      }));
    }
    void loadAnnualDefaults();
  }, [fields.year]);

  function setField<K extends keyof FieldState>(key: K, value: FieldState[K]) {
    setFields((old) => {
      const next = { ...old, [key]: value };
      if (key === "program_name") {
        const found = PROGRAMS.find((p) => p.name === String(value));
        if (found) next.vocational_field = found.vocationalField;
      }
      return next;
    });
  }
  function addReplacement() { setReplacements((old) => [...old, { id: crypto.randomUUID(), from: "", to: "" }]); }
  function setReplacement(id: string, key: "from" | "to", value: string) { setReplacements((old) => old.map((r) => r.id === id ? { ...r, [key]: value } : r)); }
  function removeReplacement(id: string) { setReplacements((old) => old.filter((r) => r.id !== id)); }
  function addSchedule() { setScheduleRows((old) => [...old, makeScheduleRow()]); }
  function updateSchedule(id: string, key: keyof ScheduleRow, value: string) { setScheduleRows((old) => old.map((r) => r.id === id ? { ...r, [key]: value } : r)); }
  function addParticipant() { setParticipants((old) => [...old, makePerson()]); }
  function updateParticipant(id: string, value: string) { setParticipants((old) => old.map((p) => p.id === id ? { ...p, name: value } : p)); }
  function removeParticipant(id: string) { setParticipants((old) => old.filter((p) => p.id !== id)); }
  function importParticipants() {
    const names = pasteText.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    if (!names.length) return;
    setParticipants(names.map((name) => ({ ...makePerson(), name })));
    setPasteText(""); setPasteOpen(false);
  }
  async function loadNominativeParticipants(id: string) {
    if (!supabase || !id) return;
    const { data, error: loadError } = await supabase.from("nominative_participants").select("full_name").eq("document_id", id).order("sequence_number");
    if (loadError) { setError(loadError.message); return; }
    setParticipants((data ?? []).map((p) => ({ ...makePerson(), name: p.full_name ?? "" })));
    setMessage(`${(data ?? []).length} nama peserta diambil dari Daftar Nominatif.`);
  }

  async function save() {
    if (!supabase) { setError("Supabase belum tersambung."); return; }
    setSaving(true); setError(""); setMessage("");
    const payload = { fields, participants: participants.filter((p) => p.name.trim()), scheduleRows, replacements, selectedTemplateId };
    const record = { document_slug: item.slug, title: item.title, program_name: fields.program_name, year: fields.year, batch: fields.batch, document_date: fields.document_date || null, payload, updated_at: new Date().toISOString() };
    if (savedId) {
      const { error: updateError } = await supabase.from("document_records").update(record).eq("id", savedId);
      if (updateError) { setSaving(false); setError(updateError.message); return; }
    } else {
      const { data: inserted, error: insertError } = await supabase.from("document_records").insert(record).select("id").single();
      if (insertError || !inserted) { setSaving(false); setError(insertError?.message ?? "Dokumen gagal disimpan."); return; }
      setSavedId(inserted.id);
    }
    setSaving(false); setMessage("Data dokumen berhasil disimpan.");
    const { data } = await supabase.from("document_records").select("id,title,program_name,year,batch,created_at,payload").eq("document_slug", item.slug).order("created_at", { ascending: false }).limit(10);
    setSavedRecords(data ?? []);
  }
  function openSaved(record: any) {
    const p = record.payload ?? {};
    setFields({ ...initialFields(), ...(p.fields ?? {}) });
    setParticipants((p.participants ?? []).length ? p.participants : Array.from({ length: 16 }, makePerson));
    setScheduleRows((p.scheduleRows ?? []).length ? p.scheduleRows : [makeScheduleRow()]);
    setReplacements(p.replacements ?? []); setSelectedTemplateId(p.selectedTemplateId ?? ""); setSavedId(record.id); setMessage("Dokumen tersimpan dibuka."); setError("");
  }
  function print() { window.print(); }

  if (item.builder === "physical") return <main className="content"><div className="page-heading"><div><div className="eyebrow">DOKUMEN / ADMINISTRASI</div><h1 className="page-title">{item.title}</h1><p className="page-subtitle">Dokumen ini tidak perlu dibuat ulang melalui website.</p></div><Link className="btn btn-outline" href="/dashboard"><ArrowLeft size={15}/>Kembali</Link></div><section className="card physical-notice"><div className="physical-notice-icon"><ArchiveIcon/></div><h2>Dokumen sudah disiapkan dalam bentuk fisik</h2><p>{item.description} Sesuai alur kerja BLK yang kamu jelaskan, dokumen ini tetap dicantumkan dalam urutan map laporan, tetapi tidak dibuat atau diunggah ulang melalui website.</p><Link className="btn btn-primary" href="/dashboard">Kembali ke daftar dokumen</Link></section></main>;

  return (
    <main className="content generic-builder">
      <div className="page-heading no-print"><div><div className="eyebrow">PEMBUAT DOKUMEN / {item.group}</div><h1 className="page-title">{item.title}.</h1><p className="page-subtitle">{item.description}</p></div><div className="heading-actions"><Link className="btn btn-outline" href="/dashboard"><ArrowLeft size={15}/>Daftar dokumen</Link><button className="btn btn-light" onClick={save} disabled={saving}><Save size={14}/>{saving ? "Menyimpan…" : "Simpan data"}</button></div></div>
      <div className="builder-layout no-print">
        <section className="card builder-form-card">
          {message && <div className="alert success-alert">{message}</div>}{error && <div className="alert error">{error}</div>}
          {item.builder === "sk" && <>
            <div className="builder-section-title"><div className="stat-icon"><FileDown size={17}/></div><div><h2>Pilih template SK asli</h2><p>Setiap program menggunakan dokumen sumbernya sendiri.</p></div></div>
            <div className="field"><label>Template Word</label><select value={selectedTemplateId || availableSk[0]?.id || ""} onChange={(e) => { setSelectedTemplateId(e.target.value); const t = availableSk.find((x) => x.id === e.target.value); if (t) setField("program_name", t.program); }}>
              {availableSk.map((t) => <option key={t.id} value={t.id}>{t.program} — {t.name}</option>)}
            </select></div>
            {selectedSk && <><div className="alert info template-source-info">Template yang dipilih: <strong>{selectedSk.name}</strong>. Isi paragraf dan tabel sumber dipertahankan untuk pratinjau. Periksa kembali nomor, tanggal, nama, dan data yang berubah.</div><a className="btn btn-light btn-small" style={{marginTop:8}} href={`/api/templates/${selectedSk.id}`}><FileDown size={13}/>Unduh Word sumber</a></>}
            <div className="builder-section-title" style={{marginTop:18}}><div className="stat-icon"><FileText size={17}/></div><div><h2>Penyesuaian teks khusus</h2><p>Untuk nama, nomor, atau kalimat tertentu yang berbeda pada template sumber.</p></div></div>
            {replacements.map((r, i) => <div className="replacement-row" key={r.id}><div className="replacement-row-title">Teks yang diganti {i + 1}<button className="icon-button danger" onClick={() => removeReplacement(r.id)}><Trash2 size={13}/></button></div><div className="form-grid"><div className="field"><label>Teks lama (persis seperti template)</label><input value={r.from} onChange={(e) => setReplacement(r.id, "from", e.target.value)} placeholder="Nama atau kalimat lama"/></div><div className="field"><label>Teks pengganti</label><input value={r.to} onChange={(e) => setReplacement(r.id, "to", e.target.value)} placeholder="Nama atau kalimat baru"/></div></div></div>)}
            <button className="btn btn-light btn-small" onClick={addReplacement}><Plus size={14}/>Tambah penggantian teks</button>
          </>}
          <div className="builder-section-title"><div className="stat-icon"><FileText size={17}/></div><div><h2>Data dokumen</h2><p>Isian berikut akan dipakai pada pratinjau.</p></div></div>
          <div className="form-grid">
            <div className="field"><label>Tahun anggaran</label><input type="number" value={fields.year} onChange={(e) => setField("year", Number(e.target.value))}/></div>
            <div className="field"><label>Nomor Batch</label><input value={fields.batch} onChange={(e) => setField("batch", e.target.value)}/></div>
            <div className="field full"><label>Program pelatihan</label><select value={fields.program_name} onChange={(e) => { setField("program_name", e.target.value); if (item.builder === "sk") { const match = availableSk.find((t) => t.program === e.target.value); if (match) setSelectedTemplateId(match.id); } }}>{(item.builder === "sk" ? availableSkPrograms.map((name) => ({ name })) : PROGRAMS).map((p) => <option key={p.name}>{p.name}</option>)}</select>{item.builder === "sk" && !availableSkPrograms.includes("Peracikan Minuman Kopi II") && <small className="field-help">Template SK Peracikan Minuman Kopi II belum ditemukan dalam arsip sumber. Yang tersedia adalah template Peracikan Minuman Kopi I, termasuk versi revisi.</small>}</div>
            <div className="field full"><label>Kejuruan / Subkejuruan</label><input value={fields.vocational_field} onChange={(e) => setField("vocational_field", e.target.value)}/></div>
            <div className="field"><label>Tanggal dokumen / penetapan</label><input type="date" value={fields.document_date} onChange={(e) => setField("document_date", e.target.value)}/></div>
            <div className="field"><label>Nomor surat / SK</label><input value={fields.letter_number} onChange={(e) => setField("letter_number", e.target.value)} placeholder="Nomor dokumen"/></div>
            {(item.builder === "sk" || item.builder === "letter") && <>
              <div className="field full"><label>Nomor DIPA</label><input value={fields.dipa_number} onChange={(e) => setField("dipa_number", e.target.value)} placeholder="Nomor DIPA tahun berjalan"/></div>
              <div className="field"><label>Tanggal DIPA</label><input type="date" value={fields.dipa_date} onChange={(e) => setField("dipa_date", e.target.value)}/></div>
            </>}
            <div className="field"><label>Tanggal mulai pelatihan</label><input type="date" value={fields.start_date} onChange={(e) => setField("start_date", e.target.value)}/></div>
            <div className="field"><label>Tanggal selesai pelatihan</label><input type="date" value={fields.end_date} onChange={(e) => setField("end_date", e.target.value)}/></div>
            <div className="field"><label>Lama pelatihan (hari)</label><input value={fields.duration_days} onChange={(e) => setField("duration_days", e.target.value)} placeholder="Contoh: 33"/></div>
            <div className="field"><label>Jumlah jam pelatihan (JP)</label><input value={fields.training_hours} onChange={(e) => setField("training_hours", e.target.value)} placeholder="Contoh: 260"/></div>
            <div className="field"><label>Jumlah peserta</label><input value={fields.participant_count} onChange={(e) => setField("participant_count", e.target.value)}/></div>
            <div className="field"><label>Minggu ke</label><input value={fields.week_number} onChange={(e) => setField("week_number", e.target.value)}/></div>
            <div className="field"><label>Nama instruktur / narasumber</label><input value={fields.instructor_name} onChange={(e) => setField("instructor_name", e.target.value)}/></div>
            <div className="field"><label>Nama narasumber Soft Skill / DUDI</label><input value={fields.speaker_name} onChange={(e) => setField("speaker_name", e.target.value)}/></div>
            <div className="field"><label>Nama DUDI / perusahaan</label><input value={fields.company_name} onChange={(e) => setField("company_name", e.target.value)}/></div>
            <div className="field"><label>Penanggung jawab kelas</label><input value={fields.class_responsible} onChange={(e) => setField("class_responsible", e.target.value)}/></div>
            <div className="field"><label>Nama pejabat penandatangan</label><input value={fields.signatory_name} onChange={(e) => setField("signatory_name", e.target.value)}/></div>
            <div className="field"><label>NIP pejabat</label><input value={fields.signatory_nip} onChange={(e) => setField("signatory_nip", e.target.value)}/></div>
          </div>
          {item.builder === "letter" && <>
            <div className="builder-section-title"><div className="stat-icon"><FileText size={17}/></div><div><h2>Informasi surat</h2><p>Bagian tujuan dan isi surat.</p></div></div>
            <div className="form-grid">
              <div className="field"><label>Kepada / penerima</label><input value={fields.recipient} onChange={(e) => setField("recipient", e.target.value)}/></div>
              <div className="field"><label>Perihal</label><input value={fields.subject} onChange={(e) => setField("subject", e.target.value)}/></div>
              <div className="field"><label>Nama narasumber</label><input value={fields.dudi_name} onChange={(e) => setField("dudi_name", e.target.value)}/></div>
              <div className="field"><label>Nomor surat rujukan</label><input value={fields.reference_number} onChange={(e) => setField("reference_number", e.target.value)}/></div>
              <div className="field full"><label>Alamat perusahaan</label><input value={fields.company_address} onChange={(e) => setField("company_address", e.target.value)}/></div>
            </div>
          </>}
          {item.builder === "schedule" && <>
            <div className="builder-section-title"><div className="stat-icon"><FileSpreadsheet size={17}/></div><div><h2>Baris jadwal</h2><p>Tambah satu baris untuk setiap program atau sesi.</p></div></div>
            {scheduleRows.map((row, i) => <div className="schedule-edit-row" key={row.id}><div className="schedule-edit-head"><strong>Baris {i + 1}</strong><button className="icon-button danger" onClick={() => setScheduleRows((old) => old.filter((r) => r.id !== row.id))}><Trash2 size={14}/></button></div><div className="form-grid"><div className="field"><label>Program / kegiatan</label><input value={row.name} onChange={(e) => updateSchedule(row.id, "name", e.target.value)}/></div><div className="field"><label>Instruktur</label><input value={row.instructor} onChange={(e) => updateSchedule(row.id, "instructor", e.target.value)}/></div><div className="field"><label>Mulai</label><input type="date" value={row.date} onChange={(e) => updateSchedule(row.id, "date", e.target.value)}/></div><div className="field"><label>Selesai / jam</label><input value={row.time} onChange={(e) => updateSchedule(row.id, "time", e.target.value)}/></div><div className="field"><label>Jumlah JP</label><input value={row.hours} onChange={(e) => updateSchedule(row.id, "hours", e.target.value)}/></div><div className="field"><label>Hari</label><input value={row.day} onChange={(e) => updateSchedule(row.id, "day", e.target.value)}/></div></div></div>)}
            <button className="btn btn-light btn-small" onClick={addSchedule}><Plus size={14}/>Tambah baris jadwal</button>
          </>}
          {item.builder === "attendance" || item.builder === "consumption" || item.builder === "announcement" ? <>
            <div className="builder-section-title"><div className="stat-icon"><Users size={17}/></div><div><h2>Daftar peserta</h2><p>Masukkan nama peserta. Untuk pengumuman, nama akan ditampilkan pada daftar kelulusan.</p></div></div>
            {savedNominativeDocs.length > 0 && <div className="field" style={{marginBottom:10}}><label>Ambil nama dari Daftar Nominatif tersimpan</label><select defaultValue="" onChange={(e) => void loadNominativeParticipants(e.target.value)}><option value="">Pilih Daftar Nominatif…</option>{savedNominativeDocs.map((d) => <option key={d.id} value={d.id}>{d.program_name} · Batch {d.batch} · {d.year}</option>)}</select></div>}
            <div className="participant-toolbar"><span className="pill">{participants.filter((p) => p.name.trim()).length} peserta</span><div><button className="btn btn-light btn-small" onClick={() => setPasteOpen((v) => !v)}>Tempel nama</button><button className="btn btn-primary btn-small" onClick={addParticipant}><Plus size={14}/>Tambah</button></div></div>
            {pasteOpen && <div className="paste-panel"><label>Tempel satu nama per baris</label><textarea rows={4} value={pasteText} onChange={(e) => setPasteText(e.target.value)}/><button className="btn btn-primary btn-small" onClick={importParticipants}>Masukkan nama</button></div>}
            <div className="simple-input-list">{participants.map((p, i) => <div key={p.id}><span>{i + 1}</span><input value={p.name} onChange={(e) => updateParticipant(p.id, e.target.value)} placeholder="Nama peserta"/><button className="icon-button danger" onClick={() => removeParticipant(p.id)}><Trash2 size={13}/></button></div>)}</div>
          </> : null}
          {item.builder === "instructor-attendance" && <>
            <div className="builder-section-title"><div className="stat-icon"><FileSpreadsheet size={17}/></div><div><h2>Rincian kehadiran instruktur</h2><p>Struktur mengikuti file Excel sumber.</p></div></div>
            {scheduleRows.map((row, i) => <div className="schedule-edit-row" key={row.id}><div className="schedule-edit-head"><strong>Baris {i + 1}</strong><button className="icon-button danger" onClick={() => setScheduleRows((old) => old.filter((r) => r.id !== row.id))}><Trash2 size={14}/></button></div><div className="form-grid"><div className="field"><label>Nama</label><input value={row.name} onChange={(e) => updateSchedule(row.id, "name", e.target.value)}/></div><div className="field"><label>Instruktur / DUDI / Soft Skill</label><input value={row.instructor} onChange={(e) => updateSchedule(row.id, "instructor", e.target.value)}/></div><div className="field"><label>Hari</label><input value={row.day} onChange={(e) => updateSchedule(row.id, "day", e.target.value)}/></div><div className="field"><label>Tanggal</label><input type="date" value={row.date} onChange={(e) => updateSchedule(row.id, "date", e.target.value)}/></div><div className="field"><label>Jadwal</label><input value={row.time} onChange={(e) => updateSchedule(row.id, "time", e.target.value)}/></div><div className="field"><label>Kode unit kompetensi</label><input value={row.unit} onChange={(e) => updateSchedule(row.id, "unit", e.target.value)}/></div><div className="field"><label>Jumlah JP</label><input value={row.hours} onChange={(e) => updateSchedule(row.id, "hours", e.target.value)}/></div></div></div>)}
            <button className="btn btn-light btn-small" onClick={addSchedule}><Plus size={14}/>Tambah baris kehadiran</button>
          </>}
          {item.builder === "content" || item.builder === "materials" || item.builder === "announcement" || item.builder === "reference" ? <>
            <div className="builder-section-title"><div className="stat-icon"><FileText size={17}/></div><div><h2>Isi dokumen</h2><p>Masukkan isi yang ingin ditampilkan pada hasil cetak.</p></div></div>
            <div className="form-grid"><div className="field full"><label>Judul / subjudul</label><input value={fields.title} onChange={(e) => setField("title", e.target.value)} placeholder={item.title}/></div><div className="field full"><label>Isi / materi / keterangan</label><textarea rows={10} value={fields.body} onChange={(e) => setField("body", e.target.value)} placeholder="Tuliskan isi dokumen di sini…"/></div></div>
          </> : null}
          {item.builder === "schedule" && <div className="field" style={{marginTop:14}}><label>Tempat pelaksanaan</label><input value={fields.place} onChange={(e) => setField("place", e.target.value)}/></div>}
          <div className="builder-bottom-actions"><button className="btn btn-outline" onClick={() => { setFields(initialFields()); setSavedId(""); setMessage(""); }}>Reset</button><button className="btn btn-primary" onClick={save} disabled={saving}><Save size={15}/>{saving ? "Menyimpan…" : "Simpan data"}</button></div>
        </section>
        <aside className="card saved-docs-card"><div className="builder-section-title"><div className="stat-icon"><Save size={17}/></div><div><h2>Riwayat dokumen</h2><p>Data yang pernah disimpan untuk jenis dokumen ini.</p></div></div>{savedRecords.length ? <div className="saved-doc-list">{savedRecords.map((r) => <button key={r.id} className={`saved-doc-row ${savedId === r.id ? "active" : ""}`} onClick={() => openSaved(r)}><span className="saved-doc-name">{r.program_name || r.title}</span><span className="saved-doc-meta">{r.title} · {r.year || "-"}</span></button>)}</div> : <div className="empty-state small">Belum ada dokumen tersimpan.</div>}<div className="alert info" style={{marginTop:16}}>Periksa kembali nomor, tanggal, nama, dan isi sebelum hasil dokumen digunakan sebagai dokumen resmi.</div></aside>
      </div>

      <div className="preview-heading no-print"><div><div className="eyebrow">PRATINJAU</div><h2>Hasil dokumen</h2><p>Gunakan tombol cetak untuk mencetak atau memilih Save as PDF.</p></div><div className="preview-actions"><button className="btn btn-outline" onClick={print}><Printer size={15}/>Cetak</button><button className="btn btn-primary" onClick={print}><FileDown size={15}/>Simpan PDF</button></div></div>
      <div className="print-area generic-print-area">
        {item.builder === "sk" && selectedSk ? <SkPrint template={selectedSk} fields={fields} replacements={replacements} /> : <GenericPrint item={item} fields={fields} participants={participants} scheduleRows={scheduleRows} />}
      </div>
    </main>
  );
}

function SkPrint({ template, fields, replacements }: { template: SkTemplate; fields: FieldState; replacements: Replacement[] }) {
  const transform = (s: string) => replaceText(s, fields, replacements);
  return <article className="official-print sk-print">
    <div className="sk-template-label">{template.type} · {template.program}</div>
    {template.blocks.map((block: any, i: number) => {
      if (block.kind === "table") {
        return <table className="sk-content-table" key={`b-${i}`}><tbody>{block.rows.map((row: string[], ri: number) => <tr key={`r-${ri}`}>{row.map((cell, ci) => <td key={`c-${ci}`}>{transform(cell)}</td>)}</tr>)}</tbody></table>;
      }
      const txt = transform(block.text ?? "");
      const align = String(block.alignment ?? "").includes("CENTER") ? "center" : String(block.alignment ?? "").includes("RIGHT") ? "right" : "left";
      const isHeading = /^(KEPUTUSAN|NOMOR|TENTANG|MEMUTUSKAN|LAMPIRAN|SUSUNAN|DAFTAR)/i.test(txt.trim());
      const hasBold = (block.runs ?? []).some((run: any) => run.bold);
      return <p key={`b-${i}`} className={isHeading ? "sk-heading-paragraph" : "sk-paragraph"} style={{ textAlign: align, fontWeight: hasBold || isHeading ? 700 : 400 }}>{txt}</p>;
    })}
    <div className="sk-custom-replacements-note">Template sumber: {template.name}</div>
  </article>;
}

function GenericPrint({ item, fields: f, participants, scheduleRows }: { item: DocumentItem; fields: FieldState; participants: AttendancePerson[]; scheduleRows: ScheduleRow[] }) {
  const names = participants.filter((p) => p.name.trim());
  const commonHeader = <div className="official-letterhead"><img src="/logo-aceh-barat.jpeg" alt="Logo Aceh Barat"/><div><strong>PEMERINTAH KABUPATEN ACEH BARAT</strong><strong>DINAS TRANSMIGRASI DAN TENAGA KERJA</strong><b>UPTD BALAI LATIHAN KERJA (BLK) MEULABOH</b><span>Jl. Ujong Beurasok, Lapang, Meulaboh · meulabohuptdblk@gmail.com</span></div></div>;
  if (item.builder === "attendance" || item.builder === "consumption") return <article className="official-print attendance-print">{commonHeader}<h2>{item.builder === "attendance" ? "FORMULIR DAFTAR HADIR PESERTA" : "TANDA TERIMA KONSUMSI PESERTA"}</h2><div className="official-meta-grid"><span>KEJURUAN</span><b>: {f.vocational_field}</b><span>SUB. KEJURUAN</span><b>: {f.program_name}</b><span>TANGGAL PELAKSANAAN</span><b>: {dateRange(f)}</b><span>JUMLAH JAM PELATIHAN</span><b>: {f.training_hours} JP</b><span>JUMLAH PESERTA</span><b>: {names.length} Orang</b><span>MINGGU KE</span><b>: {f.week_number}</b><span>BULAN</span><b>: {f.month_name || monthNames[new Date().getMonth()]}</b></div><table className="official-table attendance-grid"><thead><tr><th rowSpan={2}>NO</th><th rowSpan={2}>NAMA</th><th colSpan={6}>PARAF PESERTA PELATIHAN</th><th colSpan={4}>KEHADIRAN</th><th rowSpan={2}>KET</th></tr><tr>{days.map((d) => <th key={d}>{d}</th>)}<th>S</th><th>I</th><th>A</th><th>JML</th></tr></thead><tbody>{Array.from({ length: Math.max(16, names.length) }, (_, i) => <tr key={i}><td>{i + 1}</td><td>{names[i]?.name ?? ""}</td>{days.map((d) => <td key={d}></td>)}<td></td><td></td><td></td><td></td><td></td></tr>)}</tbody></table><div className="attendance-legend">Keterangan: S = Sakit · I = Izin · A = Alpa · JML = Jumlah Kehadiran</div><SignatureTriple fields={f}/></article>;
  if (item.builder === "instructor-attendance") return <article className="official-print attendance-print">{commonHeader}<h2>DAFTAR HADIR INSTRUKTUR, SOFTSKILL, PRODUKTIVITAS, DAN DUDI</h2><div className="official-meta-grid"><span>KEJURUAN</span><b>: {f.vocational_field}</b><span>SUB. KEJURUAN</span><b>: {f.program_name}</b><span>TANGGAL PELAKSANAAN</span><b>: {dateRange(f)}</b><span>MINGGU KE</span><b>: {f.week_number}</b><span>JUMLAH JAM PELATIHAN</span><b>: {f.training_hours} JP</b><span>BULAN</span><b>: {f.month_name || monthNames[new Date().getMonth()]}</b></div><table className="official-table"><thead><tr>{["NO", "NAMA", "HARI", "TANGGAL", "JADWAL", "KODE UNIT KOMPETENSI", "JUMLAH JP", "TANDA TANGAN"].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{scheduleRows.map((r, i) => <tr key={r.id}><td>{i + 1}</td><td>{r.name || r.instructor}</td><td>{r.day}</td><td>{fmtDate(r.date)}</td><td>{r.time}</td><td>{r.unit}</td><td>{r.hours}</td><td>……………………</td></tr>)}</tbody></table><SignatureTriple fields={f}/></article>;
  if (item.builder === "schedule") return <article className="official-print"><h2>JADWAL {item.slug === "jadwal-rekrutmen" ? "PELAKSANAAN SELEKSI DAN WAWANCARA" : "KEGIATAN PELATIHAN PBK"}</h2><h3>SUMBER DANA APBN PADA BLK MEULABOH TAHUN {f.year}</h3>{item.slug === "jadwal-rekrutmen" && <p className="center-text">Diberitahukan kepada calon peserta Pelatihan Berbasis Kompetensi yang sudah mendaftar agar dapat mengikuti seleksi dan wawancara sesuai jadwal berikut.</p>}<table className="official-table"><thead><tr><th>NO</th><th>PROGRAM KEJURUAN</th><th>PROGRAM PELATIHAN</th><th>INSTRUKTUR</th><th>MULAI</th><th>BERAKHIR</th><th>LAMA KEGIATAN</th></tr></thead><tbody>{scheduleRows.map((r, i) => <tr key={r.id}><td>{i + 1}</td><td>{f.vocational_field}</td><td>{r.name || f.program_name}</td><td>{r.instructor}</td><td>{fmtDate(r.date || f.start_date)}</td><td>{r.time || fmtDate(f.end_date)}</td><td>{r.hours || f.training_hours} JP / {f.duration_days} hari</td></tr>)}</tbody></table>{item.slug === "jadwal-rekrutmen" && <><h3>WAKTU DAN TEMPAT SELEKSI</h3><p>Hari: {f.week_number} · Tanggal: {fmtDate(f.document_date)} · Pukul: {f.time} · Tempat: {f.place}</p><h3>PERSYARATAN SELEKSI</h3><p>{f.requirements || "Membawa tanda bukti pendaftaran; membawa alat tulis; memakai pakaian sopan dan rapi."}</p></>}<SignatureBlock fields={f}/></article>;
  if (item.builder === "letter") return <article className="official-print letter-print">{commonHeader}<div className="letter-topline"><div><div>Nomor : {f.letter_number || "........................"}</div><div>Lampiran : -</div><div>Perihal : <strong>{f.subject || (item.slug === "surat-undangan-dudi" ? "Permintaan Pengajar di Bidang Industri/Lembaga" : "Pengiriman Narasumber DUDI")}</strong></div></div><div className="letter-date">Meulaboh, {fmtDate(f.document_date)}<br/><br/>Kepada Yth.<br/>{f.recipient || "Pimpinan Perusahaan / Industri"}<br/>{f.company_name}<br/>di -<br/><u>{f.place || "Tempat"}</u></div></div><p>Dengan hormat,</p>{item.slug === "surat-undangan-dudi" ? <><p>Sehubungan dengan pelaksanaan pelatihan Dunia Usaha dan Industri Kejuruan {f.vocational_field} Program {f.program_name} bagi pencari kerja sumber dana APBN Tahun Anggaran {f.year} pada UPTD BLK Meulaboh Dinas Transmigrasi dan Tenaga Kerja Kabupaten Aceh Barat.</p><p>Berkenaan dengan hal tersebut di atas, kami mohon kepada Saudara kiranya berkenan mengirimkan pengajar di bidang industri/lembaga tempat usaha Saudara selama {f.training_hours || "……"} JP pada tanggal {dateRange(f)}.</p></> : <><p>Sehubungan dengan surat Kepala UPTD BLK Meulaboh Dinas Transmigrasi dan Tenaga Kerja Kabupaten Aceh Barat Nomor: {f.reference_number || "........................"} tanggal {fmtDate(f.reference_date)} tentang permintaan narasumber DUDI pada kegiatan pelatihan {f.program_name}.</p><p>Untuk memenuhi permintaan tersebut, dengan ini kami mengirim narasumber yang dimaksud dengan data sebagai berikut:</p><table className="official-table compact"><tbody><tr><td>Nama Perusahaan / Industri</td><td>:</td><td>{f.company_name}</td></tr><tr><td>Pengajar / Narasumber</td><td>:</td><td><strong>{f.dudi_name || f.speaker_name}</strong></td></tr></tbody></table></>}<p>Demikian yang dapat kami sampaikan. Atas bantuan dan kerjasamanya diucapkan terima kasih.</p><SignatureBlock fields={f}/></article>;
  if (item.builder === "announcement") return <article className="official-print announcement-print">{commonHeader}<h2>PENGUMUMAN</h2><h3>HASIL SELEKSI PESERTA PELATIHAN BERBASIS KOMPETENSI</h3><p>Dengan ini diumumkan nama-nama peserta yang dinyatakan lulus seleksi untuk mengikuti pelatihan:</p><div className="official-meta-grid"><span>PROGRAM</span><b>: {f.program_name}</b><span>KEJURUAN</span><b>: {f.vocational_field}</b><span>TAHUN ANGGARAN</span><b>: {f.year}</b></div><table className="official-table"><thead><tr><th>NO</th><th>NAMA PESERTA</th><th>KETERANGAN</th></tr></thead><tbody>{names.map((p, i) => <tr key={p.id}><td>{i + 1}</td><td>{p.name}</td><td>LULUS</td></tr>)}</tbody></table><SignatureBlock fields={f}/></article>;
  if (item.builder === "content" && item.slug === "daftar-isi") {
    const toc = [
      { title: "Daftar Isi", page: "i", level: 0 }, { title: "Kata Pengantar", page: "i", level: 0 },
      { title: "BAB I PENDAHULUAN", page: "1", level: 0 },
      { title: "A. LATAR BELAKANG", page: "1", level: 1 }, { title: "B. MAKSUD DAN TUJUAN", page: "1", level: 1 }, { title: "C. DASAR PELAKSANAAN", page: "1", level: 1 }, { title: "D. SK PENGELOLA SATKER", page: "1", level: 1 },
      { title: "BAB II PELAKSANAAN", page: "2", level: 0 }, { title: "A. PERSIAPAN", page: "2", level: 1 }, { title: "B. PELAKSANAAN", page: "3", level: 1 },
      { title: "BAB III PENUTUP", page: "5", level: 0 }, { title: "LAMPIRAN", page: "", level: 0 },
      ...DOCUMENT_CATALOG.filter((d) => d.group === "LAMPIRAN").map((d) => ({ title: d.title, page: "", level: 1 })),
    ];
    return <article className="official-print toc-print"><h2>DAFTAR ISI</h2><div className="toc-header"><span>Daftar Isi</span><span>Halaman</span></div>{toc.map((row, i) => <div className={`toc-line level-${row.level}`} key={`${i}-${row.title}`}><span>{row.title}</span><span>{row.page || "…………………"}</span></div>)}</article>;
  }
  return <article className="official-print content-print">{commonHeader}<h2>{f.title || item.title.toUpperCase()}</h2>{item.builder === "materials" && <div className="official-meta-grid"><span>PROGRAM</span><b>: {f.program_name}</b><span>NARASUMBER</span><b>: {f.speaker_name || f.instructor_name}</b><span>TANGGAL</span><b>: {fmtDate(f.document_date)}</b></div>}<div className="content-print-body">{f.body ? f.body.split("\n").map((line, i) => <p key={i}>{line}</p>) : <p>{item.description}</p>}</div><SignatureBlock fields={f}/></article>;
}

function SignatureBlock({ fields: f }: { fields: FieldState }) { return <div className="official-signature"><div>Meulaboh, {fmtDate(f.document_date)}</div><div>Kepala UPTD - BLK Meulaboh</div><div className="sign-space"/><strong>{f.signatory_name || "........................................"}</strong><div>NIP. {f.signatory_nip || "........................................"}</div></div>; }
function SignatureTriple({ fields: f }: { fields: FieldState }) { return <div className="signature-triple"><div><span>Disiapkan</span><b>Penanggung Jawab Kelas</b><div className="sign-space"/><strong>{f.class_responsible || f.instructor_name || "................................"}</strong></div><div><span>Diperiksa</span><b>Kasubbag TU BLK Meulaboh</b><div className="sign-space"/><strong>................................</strong></div><div><span>Disahkan</span><b>Kepala UPTD BLK Meulaboh</b><div className="sign-space"/><strong>{f.signatory_name || "................................"}</strong><span>NIP. {f.signatory_nip}</span></div></div>; }
function ArchiveIcon() { return <AlertCircle size={22}/>; }
