"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, Files, FolderOpen, LayoutDashboard, LogOut, Settings2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href:"/dashboard", label:"Ringkasan", icon:LayoutDashboard },
  { href:"/dashboard/template", label:"Template Word", icon:Files },
  { href:"/dashboard/pengaturan", label:"Pengaturan Tahunan", icon:Settings2 },
];
export default function AppShell({children,email}:{children:ReactNode;email:string}) {
  const pathname=usePathname(); const router=useRouter();
  async function signOut(){const supabase=createClient(); if(supabase) await supabase.auth.signOut(); router.replace("/login"); router.refresh();}
  const initial=email.slice(0,1).toUpperCase();
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">BLK</div><div><div className="brand-title">KUMPULAN DOKUMEN</div><div className="brand-sub">LAPORAN BLK MEULABOH</div></div></div>
      <div><div className="nav-label">MENU UTAMA</div><nav className="nav-list">{links.map(item=>{const Icon=item.icon;const active=pathname===item.href || (item.href!=="/dashboard"&&pathname.startsWith(item.href));return <Link key={item.href} className={`nav-link ${active?"active":""}`} href={item.href}><Icon size={17}/>{item.label}</Link>})}</nav></div>
      <div><div className="nav-label">ARSIP</div><nav className="nav-list"><Link className={`nav-link ${pathname.includes("/laporan/")?"active":""}`} href="/dashboard"><FolderOpen size={17}/>Paket Laporan</Link><Link className="nav-link" href="/dashboard"><CalendarDays size={17}/>Laporan Bulanan</Link></nav></div>
      <div className="sidebar-foot">Sistem pengelolaan dokumen<br/>UPTD BLK Meulaboh<br/><span style={{color:"#e4c37c"}}>BY MUJAHIDIN</span></div>
    </aside>
    <div className="main-area"><header className="topbar"><div className="topbar-title">Ruang Kerja Dokumen</div><div className="topbar-right"><span style={{fontSize:11,color:"var(--muted)"}}>{email}</span><div className="avatar">{initial}</div><button className="btn btn-light" onClick={signOut} title="Keluar"><LogOut size={14}/>Keluar</button></div></header>{children}</div>
  </div>;
}
