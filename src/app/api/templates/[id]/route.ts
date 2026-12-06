import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import manifest from "@/data/template-manifest.json";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  const { id } = await params;
  const item = (manifest as Array<{id:string;name:string;filePath:string}>).find((x) => x.id === id);
  if (!item) return NextResponse.json({ error: "Template tidak ditemukan." }, { status: 404 });
  const filePath = path.join(process.cwd(), "private-templates", item.filePath);
  try {
    const file = await readFile(filePath);
    const safeName = `${item.name.replace(/[\/:*?"<>|]/g,"-")}.docx`;
    return new NextResponse(file, { headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="template-${id}.docx"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
      "Cache-Control": "private, no-store",
    }});
  } catch {
    return NextResponse.json({ error: "File template tidak dapat dibaca dari server." }, { status: 500 });
  }
}
