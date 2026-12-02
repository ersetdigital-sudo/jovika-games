"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUp, Loader2, Pencil, Save, X } from "lucide-react";
import type { Settings } from "@/lib/queries";
import { useToast } from "@/components/admin/ToastProvider";

export default function SettingsClient({ settings }: { settings: Settings }) {
  const router = useRouter();
  const toast = useToast();
  const [saved, setSaved] = useState({ note: settings.qris_note, url: settings.qris_image_url });
  const [note, setNote] = useState(settings.qris_note);
  const [url, setUrl] = useState(settings.qris_image_url);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [editing, setEditing] = useState(!settings.qris_image_url);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const startEdit = () => {
    setEditing(true);
    setError("");
    setOk("");
    setNote(saved.note);
    setUrl(saved.url);
    setFile(null);
    setPreview(null);
  };

  const cancelEdit = () => {
    setEditing(false);
    setError("");
    setOk("");
    setNote(saved.note);
    setUrl(saved.url);
    setFile(null);
    setPreview(null);
  };

  const pickFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(selected.type)) {
      setError("Format harus PNG, JPG, atau WebP.");
      return;
    }
    if (selected.size > 2 * 1024 * 1024) {
      setError("Ukuran maksimal 2MB.");
      return;
    }
    setError("");
    setOk("");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setOk("");

    const data = new FormData();
    data.set("qris_note", note);
    data.set("qris_image_url", url);
    if (file) data.set("qris", file);

    try {
      const response = await fetch("/api/admin/settings", { method: "POST", body: data });
      const json = (await response.json()) as {
        ok?: boolean;
        error?: string;
        qris_image_url?: string;
        qris_note?: string;
      };

      if (!response.ok || !json.ok) {
        setError(json.error ?? "Gagal menyimpan pengaturan.");
        toast.error(json.error ?? "Gagal menyimpan pengaturan.");
        setBusy(false);
        return;
      }

      const next = {
        note: json.qris_note ?? note,
        url: json.qris_image_url ?? url,
      };
      setSaved(next);
      setNote(next.note);
      setUrl(next.url);
      setFile(null);
      setPreview(null);
      setEditing(false);
      setBusy(false);
      setOk("Pengaturan tersimpan.");
      toast.success("Pengaturan tersimpan.");
      router.refresh();
    } catch {
      setError("Gagal menyimpan pengaturan.");
      toast.error("Gagal menyimpan pengaturan.");
      setBusy(false);
    }
  };

  const shownPreview = preview ?? (editing ? url : saved.url);

  return (
    <div className="adm-grid adm-grid-2">
      {editing ? (
        <form onSubmit={submit} className="adm-card">
          <div className="adm-flex" style={{ alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <h2>QRIS</h2>
            <button type="button" className="adm-btn adm-btn-out adm-btn-sm" onClick={cancelEdit} disabled={busy}>
              <X size={16} /> Batal
            </button>
          </div>
          <p className="adm-hint" style={{ marginBottom: 16 }}>
            Upload foto QRIS baru atau ganti catatan pembayaran. File disimpan di Supabase Storage.
          </p>

          <div className="adm-field">
            <span>Upload foto QRIS</span>
            <label className="adm-btn adm-btn-out" style={{ cursor: "pointer", marginTop: 8 }}>
              <ImageUp size={18} />
              {file ? "Ganti foto" : "Pilih foto"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={pickFile}
                style={{ display: "none" }}
              />
            </label>
            <p className="adm-hint" style={{ marginTop: 8 }}>
              PNG/JPG/WebP · maks 2MB{file ? ` · ${file.name}` : ""}
            </p>
          </div>

          <label className="adm-field">
            <span>URL gambar QRIS (opsional)</span>
            <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://..." />
          </label>

          <label className="adm-field">
            <span>Catatan pembayaran</span>
            <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} />
          </label>

          {error ? <p style={{ color: "#b91c1c", fontSize: 13, fontWeight: 600 }}>{error}</p> : null}

          <button className="adm-btn" disabled={busy} style={{ marginTop: 16 }}>
            {busy ? <Loader2 size={18} className="adm-spin" /> : <Save size={18} />}
            {busy ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </form>
      ) : (
        <div className="adm-card">
          <div className="adm-flex" style={{ alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <h2>QRIS</h2>
            <button type="button" className="adm-btn adm-btn-out adm-btn-sm" onClick={startEdit}>
              <Pencil size={16} /> Edit
            </button>
          </div>
          <p className="adm-hint" style={{ marginBottom: 16 }}>
            QRIS aktif yang tampil di invoice pembayaran.
          </p>

          <div className="adm-label">Catatan pembayaran</div>
          <p style={{ marginTop: 6, fontSize: 14, lineHeight: 1.6, color: "#334155" }}>
            {saved.note || "-"}
          </p>

          <div style={{ marginTop: 16 }}>
            <a href={saved.url} target="_blank" rel="noreferrer" className="adm-link-btn">
              Lihat gambar QRIS
            </a>
          </div>

          {ok ? <p style={{ color: "#047857", fontSize: 13, fontWeight: 600, marginTop: 12 }}>{ok}</p> : null}
        </div>
      )}

      <div className="adm-card">
        <h2>Pratinjau QRIS</h2>
        {shownPreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shownPreview}
            alt="QRIS"
            style={{ width: "100%", maxWidth: 280, marginTop: 12, borderRadius: 16, border: "1px solid #e2e8f0", background: "#fff", padding: 8 }}
          />
        ) : (
          <p className="adm-hint" style={{ marginTop: 12 }}>
            Belum ada gambar QRIS.
          </p>
        )}
        <p className="adm-hint" style={{ marginTop: 12 }}>
          Setiap pesanan mendapat kode unik; admin mencocokkan nominal + kode sebelum menandai lunas.
        </p>
      </div>
    </div>
  );
}
