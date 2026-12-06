export type BuilderKind =
  | "nominatif"
  | "sk"
  | "attendance"
  | "instructor-attendance"
  | "consumption"
  | "letter"
  | "schedule"
  | "announcement"
  | "content"
  | "materials"
  | "physical"
  | "reference";

export type DocumentItem = {
  slug: string;
  title: string;
  group: "LAPORAN UTAMA" | "LAMPIRAN";
  order: number;
  builder: BuilderKind;
  description: string;
  sourceNote?: string;
};

export const DOCUMENT_CATALOG: DocumentItem[] = [
  { slug: "daftar-isi", title: "Daftar Isi", group: "LAPORAN UTAMA", order: 1, builder: "content", description: "Susunan daftar isi mengikuti urutan map laporan." },
  { slug: "kata-pengantar", title: "Kata Pengantar", group: "LAPORAN UTAMA", order: 2, builder: "content", description: "Susun kata pengantar dari data pelatihan." },
  { slug: "latar-belakang", title: "A. LATAR BELAKANG", group: "LAPORAN UTAMA", order: 3, builder: "content", description: "Bagian latar belakang laporan pelatihan." },
  { slug: "maksud-tujuan", title: "B. MAKSUD DAN TUJUAN", group: "LAPORAN UTAMA", order: 4, builder: "content", description: "Bagian maksud dan tujuan laporan." },
  { slug: "dasar-pelaksanaan", title: "C. DASAR PELAKSANAAN", group: "LAPORAN UTAMA", order: 5, builder: "content", description: "Dasar pelaksanaan kegiatan." },
  { slug: "sk-pengelola-satker", title: "D. SK PENGELOLA SATKER", group: "LAPORAN UTAMA", order: 6, builder: "physical", description: "Dokumen disediakan dari administrasi BLK." },
  { slug: "persiapan", title: "A. PERSIAPAN", group: "LAPORAN UTAMA", order: 7, builder: "content", description: "Bagian persiapan pelaksanaan pelatihan." },
  { slug: "pelaksanaan", title: "B. PELAKSANAAN", group: "LAPORAN UTAMA", order: 8, builder: "content", description: "Bagian pelaksanaan kegiatan pelatihan." },
  { slug: "bab-iii-penutup", title: "BAB III PENUTUP", group: "LAPORAN UTAMA", order: 9, builder: "content", description: "Bagian penutup laporan pelatihan." },
  { slug: "brosur-informasi-pbk", title: "Brosur Informasi Pelatihan Berbasis Kompetensi", group: "LAMPIRAN", order: 10, builder: "reference", description: "Contoh brosur tersedia sebagai foto referensi.", sourceNote: "Rekonstruksi digital dapat disempurnakan dari contoh foto." },
  { slug: "sk-tim-rekrutmen", title: "SK Penetapan/Pengangkatan Tim Rekrutmen", group: "LAMPIRAN", order: 11, builder: "physical", description: "Dokumen disediakan dari administrasi BLK." },
  { slug: "jadwal-rekrutmen", title: "Jadwal Rekrutmen Calon Peserta PBK", group: "LAMPIRAN", order: 12, builder: "schedule", description: "Buat jadwal seleksi dan wawancara dari contoh foto." },
  { slug: "daftar-hadir-rekrutmen", title: "Daftar Hadir Rekrutmen", group: "LAMPIRAN", order: 13, builder: "physical", description: "Dokumen disiapkan oleh administrasi BLK." },
  { slug: "formulir-tes-tertulis", title: "Formulir Hasil Tes Tertulis", group: "LAMPIRAN", order: 14, builder: "physical", description: "Dokumen disiapkan oleh administrasi BLK." },
  { slug: "formulir-wawancara", title: "Formulir Hasil Wawancara", group: "LAMPIRAN", order: 15, builder: "physical", description: "Dokumen disiapkan oleh administrasi BLK." },
  { slug: "laporan-rekrutmen", title: "Laporan Rekrutmen", group: "LAMPIRAN", order: 16, builder: "physical", description: "Dokumen disiapkan oleh administrasi BLK." },
  { slug: "pengumuman-lulus-peserta", title: "Pengumuman Lulus Peserta Pelatihan Berbasis Kompetensi", group: "LAMPIRAN", order: 17, builder: "announcement", description: "Buat pengumuman berdasarkan foto contoh." },
  { slug: "daftar-nominatif-peserta", title: "Daftar Nominatif Peserta", group: "LAMPIRAN", order: 18, builder: "nominatif", description: "Template Word asli 30 × 21,6 cm, 10 kolom dan 16 baris peserta per halaman." },
  { slug: "sk-instruktur", title: "SK Instruktur/Tenaga Pengajar", group: "LAMPIRAN", order: 19, builder: "sk", description: "9 program, menggunakan 9 template sumber SK Instruktur." },
  { slug: "sk-dudi", title: "SK DUDI", group: "LAMPIRAN", order: 20, builder: "sk", description: "9 program, menggunakan template sumber SK DUDI." },
  { slug: "sk-soft-skill", title: "SK Soft Skill", group: "LAMPIRAN", order: 21, builder: "sk", description: "9 program, menggunakan template sumber SK Soft Skill." },
  { slug: "sk-penyelenggaraan", title: "SK Penyelenggaraan PBK Non Boarding", group: "LAMPIRAN", order: 22, builder: "sk", description: "9 program, menggunakan template sumber SK Penyelenggaraan." },
  { slug: "sertifikat-persyaratan-instruktur", title: "Sertifikat Instruktur dan Persyaratan Instruktur", group: "LAMPIRAN", order: 23, builder: "physical", description: "Dokumen pendukung disiapkan oleh administrasi BLK." },
  { slug: "jadwal-pelatihan", title: "Jadwal Pelatihan Berbasis Kompetensi", group: "LAMPIRAN", order: 24, builder: "schedule", description: "Buat tabel jadwal pelatihan dari foto contoh." },
  { slug: "surat-undangan-dudi", title: "Surat Undangan DUDI", group: "LAMPIRAN", order: 25, builder: "letter", description: "Buat surat permintaan pengajar industri dari contoh foto." },
  { slug: "surat-balasan-dudi", title: "Surat Balasan DUDI", group: "LAMPIRAN", order: 26, builder: "letter", description: "Buat surat balasan dan data narasumber dari contoh foto." },
  { slug: "surat-undangan-soft-skill", title: "Surat Undangan Soft Skill", group: "LAMPIRAN", order: 27, builder: "physical", description: "Dokumen disiapkan oleh administrasi BLK." },
  { slug: "surat-balasan-soft-skill", title: "Surat Balasan Soft Skill", group: "LAMPIRAN", order: 28, builder: "physical", description: "Dokumen disiapkan oleh administrasi BLK." },
  { slug: "materi-dudi", title: "Materi DUDI", group: "LAMPIRAN", order: 29, builder: "materials", description: "Editor materi untuk isi dan bahan narasumber DUDI.", sourceNote: "Folder sumber tidak berisi file template; halaman ini menyediakan editor materi baru." },
  { slug: "materi-soft-skill", title: "Materi Soft Skill", group: "LAMPIRAN", order: 30, builder: "materials", description: "Editor materi untuk isi dan bahan narasumber Soft Skill.", sourceNote: "Folder sumber tidak berisi file template; halaman ini menyediakan editor materi baru." },
  { slug: "kurikulum", title: "Kurikulum", group: "LAMPIRAN", order: 31, builder: "physical", description: "Kurikulum disiapkan oleh pihak administrasi BLK." },
  { slug: "daftar-hadir-instruktur-dudi-soft-skill", title: "Daftar Hadir Instruktur, DUDI dan Soft Skill", group: "LAMPIRAN", order: 32, builder: "instructor-attendance", description: "Mengikuti struktur Excel sumber: nama, hari, tanggal, jadwal, unit kompetensi, JP, dan tanda tangan." },
  { slug: "daftar-hadir-peserta", title: "Daftar Hadir Peserta", group: "LAMPIRAN", order: 33, builder: "attendance", description: "Mengikuti lembar Excel sumber dengan minggu, tanggal pelaksanaan, paraf peserta dan rekap kehadiran." },
  { slug: "tanda-terima-konsumsi", title: "Tanda Terima Konsumsi Peserta", group: "LAMPIRAN", order: 34, builder: "consumption", description: "Mengikuti struktur Excel tanda terima konsumsi mingguan." },
  { slug: "bon-permintaan-bahan", title: "Bon Permintaan Bahan Pelatihan PBK", group: "LAMPIRAN", order: 35, builder: "physical", description: "Dokumen fisik disiapkan bendahara atau Kepala BLK." },
  { slug: "daftar-pemakaian-bahan", title: "Daftar Pemakaian Bahan PBK", group: "LAMPIRAN", order: 36, builder: "physical", description: "Dokumen fisik disiapkan bendahara atau Kepala BLK." },
  { slug: "tanda-terima-modul", title: "Tanda Terima Modul", group: "LAMPIRAN", order: 37, builder: "physical", description: "Dokumen fisik disiapkan bendahara atau Kepala BLK." },
  { slug: "tanda-terima-pakaian-kerja", title: "Tanda Terima Pakaian Kerja", group: "LAMPIRAN", order: 38, builder: "physical", description: "Dokumen fisik disiapkan bendahara atau Kepala BLK." },
  { slug: "tanda-terima-uang-transport", title: "Tanda Terima Uang Transport", group: "LAMPIRAN", order: 39, builder: "physical", description: "Dokumen fisik disiapkan bendahara atau Kepala BLK." },
  { slug: "sertifikat-peserta", title: "Sertifikat Peserta dari UPTD BLK Meulaboh", group: "LAMPIRAN", order: 40, builder: "physical", description: "Dokumen fisik disiapkan oleh administrasi BLK." },
];

export const PROGRAMS = [
  { name: "Digital Marketing", vocationalField: "Bisnis dan Manajemen" },
  { name: "Menjahit Pakaian Sesuai Style", vocationalField: "Garment Apparel" },
  { name: "Menjahit Pakaian Wanita Dewasa", vocationalField: "Garment Apparel" },
  { name: "Pembuatan Roti dan Kue I", vocationalField: "Processing" },
  { name: "Pembuatan Roti dan Kue II", vocationalField: "Processing" },
  { name: "Peracikan Minuman Kopi I", vocationalField: "Pariwisata" },
  { name: "Peracikan Minuman Kopi II", vocationalField: "Pariwisata" },
  { name: "Teknisi AC Residensial", vocationalField: "Refrigeration" },
  { name: "Penata Rambut Junior", vocationalField: "Tata Kecantikan" },
];

export const BUILDER_LABELS: Record<BuilderKind, string> = {
  nominatif: "Pembuat Daftar Nominatif",
  sk: "Pembuat SK dari Template Asli",
  attendance: "Pembuat Daftar Hadir Peserta",
  "instructor-attendance": "Pembuat Daftar Hadir Instruktur",
  consumption: "Pembuat Tanda Terima Konsumsi",
  letter: "Pembuat Surat",
  schedule: "Pembuat Jadwal",
  announcement: "Pembuat Pengumuman",
  content: "Editor Isi Laporan",
  materials: "Editor Materi Pelatihan",
  physical: "Dokumen Fisik dari Administrasi",
  reference: "Template Rekonstruksi",
};
