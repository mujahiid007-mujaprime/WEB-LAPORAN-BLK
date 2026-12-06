"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, FileSpreadsheet, FileText, Search } from "lucide-react";

type Template = { id: string; name: string; type: string; program: string; filePath: string };
type SourceFile = { id: string; name: string; type: string; filePath: string };
type ImageRef = { id: string; name: string; type: string; filePath: string };
export default function TemplateLibrary({ templates, sourceFiles, imageRefs }: { templates: Template[]; sourceFiles: SourceFile[]; imageRefs: ImageRef[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => templates.filter((t) => `${t.name} ${t.type} ${t.program}`.toLowerCase().includes(query.toLowerCase())), [templates, query]);
  const grouped = useMemo(() => { const map = new Map<string, Template[]>(); filtered.forEach((t) => map.set(t.type, [...(map.get(t.type) ?? []), t])); return [...map.entries()]; }, [filtered]);
  const filteredSources = sourceFiles.filter((f) => `${f.name} ${f.type}`.toLowerCase().includes(query.toLowerCase()));
  const filteredImages = imageRefs.filter((f) => `${f.name} ${f.type}`.toLowerCase().includes(query.toLowerCase()));
  return <main className="content"><div className="page-heading"><div><div className="eyebrow">PUSTAKA TEMPLATE / REFERENSI</div><h1 className="page-title">Pustaka template asli.</h1><p className="page-subtitle">Template Word dan Excel dari arsip sumber tetap disimpan. Pembuat dokumen di website menggunakan data yang kamu isi tanpa harus membuka file sumber.</p></div><Link href="/dashboard" className="btn btn-outline">Kembali ke ruang dokumen</Link></div>
    <div className="card section-card"><div className="search-box template-search"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama template, jurusan, atau jenis file…"/></div>
      <div className="alert info" style={{ marginTop: 16 }}>File sumber ini disediakan sebagai arsip dan pembanding. Untuk dokumen yang sudah memiliki pembuat otomatis, gunakan menu Ruang Dokumen agar perubahan data dapat langsung dipratinjau dan dicetak.</div>
      {grouped.map(([group, items]) => <section key={group} className="catalog-section"><div className="catalog-heading">{group}<span>{items.length} file Word</span></div><div className="document-grid">{items.map((t) => <div className="document-card template-card" key={t.id}><div className="document-card-top"><div className="document-icon blue"><FileText size={18}/></div><span className="status-chip blue">DOCX</span></div><div className="document-card-title">{t.name}</div><div className="document-card-desc">{t.program}</div><a className="btn btn-light" href={`/api/templates/${t.id}`}><Download size={14}/>Unduh template Word</a></div>)}</div></section>)}
      <section className="catalog-section"><div className="catalog-heading">Template Excel sumber<span>{filteredSources.length} file Excel</span></div><div className="document-grid">{filteredSources.map((f) => <div className="document-card template-card" key={f.id}><div className="document-card-top"><div className="document-icon green"><FileSpreadsheet size={18}/></div><span className="status-chip green">XLSX</span></div><div className="document-card-title">{f.name}</div><div className="document-card-desc">Arsip Excel asli dari ZIP</div><a className="btn btn-light" href={`/api/source/${f.id}`}><Download size={14}/>Unduh template Excel</a></div>)}</div></section>
      <section className="catalog-section"><div className="catalog-heading">Foto referensi dokumen<span>{filteredImages.length} foto</span></div><div className="document-grid">{filteredImages.map((f) => <div className="document-card template-card" key={f.id}><div className="document-card-top"><div className="document-icon grey"><FileText size={18}/></div><span className="status-chip grey">JPG / PNG</span></div><div className="document-card-title">{f.name}</div><div className="document-card-desc">Foto/scan sebagai acuan rekonstruksi dokumen.</div><a className="btn btn-light" href={`/api/references/${f.id}`} target="_blank" rel="noreferrer"><Download size={14}/>Lihat foto sumber</a></div>)}</div></section>
      {filtered.length === 0 && filteredSources.length === 0 && filteredImages.length === 0 && <div className="empty-state">Template tidak ditemukan.</div>}
    </div>
  </main>;
}
