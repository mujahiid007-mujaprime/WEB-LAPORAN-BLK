"use client";
import { useMemo, useState } from "react";
import { Download, FileText, Search } from "lucide-react";

type Template={id:string;name:string;type:string;program:string;filePath:string};
export default function TemplateLibrary({templates}:{templates:Template[]}){const [query,setQuery]=useState("");const filtered=useMemo(()=>templates.filter(t=>`${t.name} ${t.type} ${t.program}`.toLowerCase().includes(query.toLowerCase())),[templates,query]);const grouped=useMemo(()=>{const map=new Map<string,Template[]>();filtered.forEach(t=>map.set(t.type,[...(map.get(t.type)??[]),t]));return [...map.entries()];},[filtered]);
 return <main className="content"><div className="page-heading"><div><div className="eyebrow">ARSIP TEMPLATE / WORD</div><h1 className="page-title">Template dokumen asli</h1><p className="page-subtitle">36 template SK dari ZIP yang kamu kirim disimpan sebagai referensi dan dapat diunduh setelah login.</p></div><span className="pill">{templates.length} template</span></div>
  <div className="alert info" style={{marginBottom:18}}>File ini adalah template Word asli. Pemetaan tanggal, nomor SK, nama instruktur/narasumber, dan data lain ke pengisian otomatis merupakan tahap berikutnya agar format dokumen tetap terjaga.</div>
  <div className="card section-card"><div className="field" style={{maxWidth:420,position:"relative"}}><Search size={15} style={{position:"absolute",left:12,top:12,color:"var(--muted)"}}/><input style={{paddingLeft:36}} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari nama program atau jenis SK…"/></div>
   {grouped.map(([group,items])=><section key={group} style={{marginTop:22}}><h2 className="section-title">{group} <span style={{color:"var(--muted)",fontWeight:500}}>({items.length})</span></h2><div className="template-grid" style={{marginTop:12}}>{items.map(t=><div className="card template-card" key={t.id}><div style={{display:"flex",gap:10,alignItems:"flex-start"}}><div className="stat-icon"><FileText size={17}/></div><div style={{minWidth:0}}><div className="template-name">{t.name}</div><div className="template-meta">{t.program}</div></div></div><a className="btn btn-light" style={{width:"100%"}} href={`/api/templates/${t.id}`}><Download size={14}/>Unduh Word asli</a></div>)}</div></section>)}
   {filtered.length===0&&<div className="empty-state">Template tidak ditemukan.</div>}
  </div>
 </main>;
}
