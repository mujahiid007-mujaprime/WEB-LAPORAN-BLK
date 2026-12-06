"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FileSpreadsheet, FileText, LayoutDashboard, LogOut, Settings2, Users, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/dashboard", label: "Ruang Dokumen", icon: LayoutDashboard },
  { href: "/dashboard/nominatif", label: "Daftar Nominatif", icon: Users },
  { href: "/dashboard/template", label: "Pustaka Template", icon: BookOpen },
  { href: "/dashboard/pengaturan", label: "Pengaturan Tahunan", icon: Settings2 },
];

export default function AppShell({ children, email }: { children: ReactNode; email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  async function signOut() {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }
  return (
    <div className="app-shell">
      <aside className="sidebar no-print">
        <Link href="/dashboard" className="brand">
          <div className="brand-mark"><FileSpreadsheet size={22} /></div>
          <div><div className="brand-title">RUANG DOKUMEN</div><div className="brand-sub">BLK MEULABOH</div></div>
        </Link>
        <div className="nav-label">MENU UTAMA</div>
        <nav className="nav-list">
          {links.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
            return <Link key={item.href} className={`nav-link ${active ? "active" : ""}`} href={item.href}><Icon size={17} />{item.label}</Link>;
          })}
        </nav>
        <div className="sidebar-note">
          <div className="sidebar-note-icon"><FileText size={16} /></div>
          <strong>Template tetap, data dinamis.</strong>
          <span>Isi data di website, periksa hasil, lalu cetak.</span>
        </div>
        <div className="sidebar-foot">KUMPULAN DOKUMEN LAPORAN<br/>BLK MEULABOH KABUPATEN ACEH BARAT<br/><span>BY MUJAHIDIN</span></div>
      </aside>
      <div className="main-area">
        <header className="topbar no-print">
          <div className="topbar-title">Ruang Kerja Dokumen</div>
          <div className="topbar-right"><span className="user-email">{email}</span><div className="avatar">{email.slice(0, 1).toUpperCase()}</div><button className="btn btn-light" onClick={signOut}><LogOut size={14} />Keluar</button></div>
        </header>
        {children}
      </div>
    </div>
  );
}
