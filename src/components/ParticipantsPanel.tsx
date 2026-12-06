"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Participant = {
  id: string;
  sequence_number: number | null;
  full_name: string;
  gender: string | null;
  identity_number: string | null;
  address: string | null;
  phone: string | null;
};

export default function ParticipantsPanel({
  trainingId,
  onCountChange,
}: {
  trainingId: string;
  onCountChange: (count: number) => void;
}) {
  const supabase = createClient();
  const [rows, setRows] = useState<Participant[]>([]);
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [identity, setIdentity] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("participants")
      .select("id,sequence_number,full_name,gender,identity_number,address,phone")
      .eq("report_training_id", trainingId)
      .order("sequence_number", { ascending: true });
    if (error) setError(error.message);
    const list = (data ?? []) as Participant[];
    setRows(list);
    onCountChange(list.length);
    await supabase.from("report_trainings").update({ participant_count: list.length }).eq("id", trainingId);
    setLoading(false);
  }

  useEffect(() => { load(); }, [trainingId]);

  async function addParticipant(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !name.trim()) return;
    setSaving(true);
    setError("");
    const { error } = await supabase.from("participants").insert({
      report_training_id: trainingId,
      sequence_number: rows.length + 1,
      full_name: name.trim(),
      gender: gender || null,
      identity_number: identity || null,
      address: address || null,
      phone: phone || null,
    });
    if (error) {
      setError(error.message);
      setSaving(false);
      return;
    }
    setName(""); setGender(""); setIdentity(""); setAddress(""); setPhone("");
    await load();
    setSaving(false);
  }

  async function removeParticipant(id: string) {
    if (!supabase || !window.confirm("Hapus peserta ini dari daftar?")) return;
    const { error } = await supabase.from("participants").delete().eq("id", id);
    if (error) { setError(error.message); return; }
    await load();
  }

  return (
    <section className="card section-card" style={{ marginTop: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div>
          <h2 className="section-title">Daftar nominatif peserta</h2>
          <p className="section-desc">Nama peserta disimpan terpisah untuk setiap jurusan pelatihan.</p>
        </div>
        <span className="pill">{rows.length} peserta</span>
      </div>
      {error && <div className="alert error" style={{ marginBottom: 12 }}>{error}</div>}
      <form onSubmit={addParticipant} className="form-grid" style={{ marginBottom: 18 }}>
        <div className="field"><label>Nama lengkap peserta</label><input value={name} onChange={e => setName(e.target.value)} placeholder="Nama sesuai identitas" required /></div>
        <div className="field"><label>Jenis kelamin</label><select value={gender} onChange={e => setGender(e.target.value)}><option value="">Pilih (opsional)</option><option value="Laki-laki">Laki-laki</option><option value="Perempuan">Perempuan</option></select></div>
        <div className="field"><label>NIK (opsional)</label><input value={identity} onChange={e => setIdentity(e.target.value)} placeholder="Nomor identitas" /></div>
        <div className="field"><label>Nomor HP (opsional)</label><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" /></div>
        <div className="field" style={{ gridColumn: "1 / -1" }}><label>Alamat (opsional)</label><input value={address} onChange={e => setAddress(e.target.value)} placeholder="Alamat peserta" /></div>
        <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}><button className="btn btn-primary" disabled={saving || !name.trim()}><Plus size={14} />{saving ? "Menyimpan…" : "Tambah peserta"}</button></div>
      </form>
      {loading ? <div className="empty-state">Memuat daftar peserta…</div> : rows.length === 0 ? <div className="empty-state"><div className="empty-icon"><Users size={21} /></div><div className="empty-title">Belum ada peserta</div><p className="empty-copy">Tambahkan nama peserta satu per satu. Data ini akan menjadi dasar untuk pengembangan daftar nominatif dan daftar hadir otomatis.</p></div> : (
        <div className="table-wrap">
          <table className="simple-table">
            <thead><tr><th>No.</th><th>Nama peserta</th><th>Jenis kelamin</th><th>NIK</th><th>Nomor HP</th><th></th></tr></thead>
            <tbody>{rows.map((p, i) => <tr key={p.id}><td>{i + 1}</td><td style={{ fontWeight: 700 }}>{p.full_name}</td><td>{p.gender || "—"}</td><td>{p.identity_number || "—"}</td><td>{p.phone || "—"}</td><td><button className="btn btn-danger" style={{ padding: "7px 9px" }} onClick={() => removeParticipant(p.id)} title="Hapus peserta"><Trash2 size={13} /></button></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
