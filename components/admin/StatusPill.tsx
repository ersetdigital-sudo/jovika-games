import type { DbOrder } from "@/lib/queries";

const META: Record<DbOrder["status"], { label: string; pill: string }> = {
  pending: { label: "Menunggu bayar", pill: "adm-pill adm-pill-wait" },
  paid: { label: "Lunas", pill: "adm-pill adm-pill-done" },
  failed: { label: "Gagal", pill: "adm-pill adm-pill-cancel" },
  expired: { label: "Kedaluwarsa", pill: "adm-pill adm-pill-cancel" },
};

export function StatusPill({ status }: { status: DbOrder["status"] }) {
  const meta = META[status] ?? META.pending;
  return <span className={meta.pill}>{meta.label}</span>;
}
