import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kumpulan Dokumen Laporan BLK Meulaboh",
  description: "Pusat pembuat dokumen BLK Meulaboh by Mujahidin.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
