export const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

export function formatMonth(month: number, year: number) {
  return `${MONTHS[month - 1] ?? "—"} ${year}`;
}

export function statusLabel(status: string) {
  const labels: Record<string, string> = {
    belum_ditentukan: "Belum ditentukan",
    dibuat_di_website: "Dibuat melalui website",
    file_digital: "File digital tersedia",
    fisik_tersedia: "Sudah dicetak / tersedia fisik",
    tidak_ada: "Tidak ada",
  };
  return labels[status] ?? status;
}
