"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, FileText, FileSpreadsheet, Users, Printer, PenLine, Archive, Settings2, ArrowUpRight, CheckCircle2, FolderOpen } from "lucide-react";
import { DOCUMENT_CATALOG, type BuilderKind } from "@/data/document-catalog";

const builderInfo: Record<BuilderKind, { label: string; color: string; icon: typeof FileText }> = {
  nominatif: { label: "Buat otomatis", color: "green", icon: Users },
  sk: { label: "Template SK", color: "blue", icon: FileText },
  attendance: { label: "Buat otomatis", color: "green", icon: FileSpreadsheet },
  "instructor-attendance": { label: "Buat otomatis", color: "green", icon: FileSpreadsheet },
  consumption: { label: "Buat otomatis", color: "green", icon: FileSpreadsheet },
  letter: { label: "Buat surat", color: "blue", icon: FileText },
  schedule: { label: "Buat jadwal", color: "blue", icon: FileSpreadsheet },
  announcement: { label: "Buat pengumuman", color: "blue", icon: FileText },
  content: { label: "Editor isi", color: "blue", icon: PenLine },
  materials: { label: "Editor materi", color: "blue", icon: FileText },
  physical: { label: "Dokumen fisik", color: "grey", icon: Archive },
  reference: { label: "Referensi foto", color: "grey", icon: FolderOpen },
};

export default function DocumentStudio() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("SEMUA");
  const filtered = useMemo(() => DOCUMENT_CATALOG.filter((d) => {
    const matchText = `${d.title} ${d.description}`.toLowerCase().includes(query.toLowerCase());
    const matchGroup = group === "SEMUA" || d.group === group;
    return matchText && matchGroup;
  }), [query, group]);
  const automatic = DOCUMENT_CATALOG.filter((d) => !["physical", "reference"].includes(d.builder)).length;
  const physical = DOCUMENT_CATALOG.filter((d) => d.builder === "physical").length;
  return (
    <main className="content">
      <div className="page-heading">
        <div><div className="eyebrow">BLK MEULABOH / RUANG KERJA</div><h1 className="page-title">Pusat pembuat dokumen.</h1><p className="page-subtitle">Pilih dokumen, isi data, lihat pratinjau, lalu cetak. Tidak perlu berpindah ke Word atau Excel untuk dokumen yang sudah memiliki pembuat otomatis.</p></div>
        <Link className="btn btn-primary" href="/dashboard/nominatif"><Users size={16}/>Buat Daftar Nominatif</Link>
      </div>
      <div className="studio-stats">
        <div className="card stat-card"><div className="stat-top"><span>Daftar dokumen</span><span className="stat-icon"><FolderOpen size={16}/></span></div><div className="stat-number">40</div><div className="stat-caption">Mengikuti daftar isi laporan asli</div></div>
        <div className="card stat-card"><div className="stat-top"><span>Pembuat dokumen</span><span className="stat-icon"><PenLine size={16}/></span></div><div className="stat-number">{automatic}</div><div className="stat-caption">Dokumen dengan formulir atau editor</div></div>
        <div className="card stat-card"><div className="stat-top"><span>Dokumen fisik</span><span className="stat-icon"><Archive size={16}/></span></div><div className="stat-number">{physical}</div><div className="stat-caption">Disiapkan bendahara atau admin BLK</div></div>
        <div className="card stat-card"><div className="stat-top"><span>Pengaturan</span><span className="stat-icon"><Settings2 size={16}/></span></div><div className="stat-number">DIPA</div><div className="stat-caption">Diatur satu kali per tahun</div></div>
      </div>
      <section className="card section-card">
        <div className="section-head-row"><div><h2 className="section-title">Pilih dokumen yang ingin dibuat</h2><p className="section-desc">Seluruh nama tetap mengikuti urutan Daftar Isi. Item yang disiapkan dalam bentuk fisik tetap ditampilkan.</p></div><span className="pill">{filtered.length} dokumen</span></div>
        <div className="studio-toolbar">
          <div className="search-box"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama dokumen…" /></div>
          <div className="segmented"><button className={group === "SEMUA" ? "selected" : ""} onClick={() => setGroup("SEMUA")}>Semua</button><button className={group === "LAPORAN UTAMA" ? "selected" : ""} onClick={() => setGroup("LAPORAN UTAMA")}>Laporan utama</button><button className={group === "LAMPIRAN" ? "selected" : ""} onClick={() => setGroup("LAMPIRAN")}>Lampiran</button></div>
        </div>
        {(["LAPORAN UTAMA", "LAMPIRAN"] as const).filter((g) => group === "SEMUA" || group === g).map((g) => {
          const items = filtered.filter((d) => d.group === g);
          if (!items.length) return null;
          return <div className="catalog-section" key={g}><div className="catalog-heading">{g === "LAPORAN UTAMA" ? "Laporan utama" : "Lampiran"}<span>{items.length} item</span></div><div className="document-grid">{items.map((item) => {
            const info = builderInfo[item.builder]; const Icon = info.icon;
            const href = item.builder === "nominatif" ? "/dashboard/nominatif" : `/dashboard/buat/${item.slug}`;
            return <Link href={href} className="document-card" key={item.slug}>
              <div className="document-card-top"><div className={`document-icon ${info.color}`}><Icon size={18}/></div><span className={`status-chip ${info.color}`}>{info.label}</span></div>
              <div className="document-card-title">{item.order}. {item.title}</div>
              <div className="document-card-desc">{item.description}</div>
              <div className="document-card-bottom"><span>{item.builder === "physical" ? "Tidak perlu dibuat ulang" : item.builder === "reference" ? "Lihat status template" : "Buka pembuat dokumen"}</span><ArrowUpRight size={15}/></div>
            </Link>;
          })}</div></div>;
        })}
        {filtered.length === 0 && <div className="empty-state">Dokumen tidak ditemukan.</div>}
      </section>
      <div className="alert info studio-tip"><CheckCircle2 size={17}/><span>Data yang sudah dimasukkan dapat digunakan kembali pada dokumen lain. Nomor DIPA diambil dari pengaturan tahunan; data peserta dapat dipakai pada Daftar Nominatif, Daftar Hadir, dan dokumen terkait.</span></div>
    </main>
  );
}
