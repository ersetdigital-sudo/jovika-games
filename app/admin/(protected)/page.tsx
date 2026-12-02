import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ReceiptText,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { adminOrders, getBrandPublic } from "@/lib/queries";
import { rp } from "@/lib/data";
import { PageHero } from "@/components/admin/PageHero";
import { StatusPill } from "@/components/admin/StatusPill";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  tone,
  tag,
}: {
  label: string;
  value: string | number;
  description: string;
  icon?: React.ComponentType<{ size?: number }>;
  tone?: "profit" | "loss";
  tag?: "PROFIT" | "RUGI";
}) {
  return (
    <div className="adm-stat">
      {tag ? <span className={tag === "PROFIT" ? "adm-profit-tag" : "adm-profit-tag is-loss"}>{tag}</span> : null}
      <span className="adm-stat-label">
        {Icon ? <Icon size={18} /> : null}
        {label}
      </span>
      <span className={tone === "profit" ? "adm-stat-value is-profit" : tone === "loss" ? "adm-stat-value is-loss" : "adm-stat-value"}>
        {value}
      </span>
      <span className="adm-stat-desc">{description}</span>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const [orders, brand] = await Promise.all([adminOrders(), getBrandPublic()]);
  const pending = orders.filter((order) => order.status === "pending");
  const paid = orders.filter((order) => order.status === "paid");
  const failed = orders.filter((order) => order.status === "failed" || order.status === "expired");
  const revenue = paid.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const recent = orders.slice(0, 6);

  return (
    <div className="adm-page">
      <PageHero
        icon={LayoutDashboard}
        title="Dashboard"
        subtitle={`Ringkasan transaksi ${brand.name}`}
        actions={
          <Link href="/admin/transaksi" className="adm-btn adm-btn-out">
            Lihat transaksi <ArrowRight size={18} />
          </Link>
        }
      >
        <div className="adm-grid adm-grid-4">
          <StatCard
            label="Total transaksi"
            value={orders.length}
            description="Semua pesanan masuk"
            icon={ReceiptText}
          />
          <StatCard
            label="Menunggu verifikasi"
            value={pending.length}
            description="Perlu dicek admin"
            icon={Clock}
          />
          <StatCard
            label="Lunas"
            value={paid.length}
            description="Pembayaran terverifikasi"
            icon={CheckCircle2}
          />
          <StatCard
            label="Omzet lunas"
            value={rp(revenue)}
            description="Dari transaksi lunas"
            icon={Wallet}
            tone="profit"
            tag="PROFIT"
          />
        </div>
      </PageHero>

      <Link href="/admin/transaksi" className="adm-card adm-alert-row">
        <span className="adm-alert-icon">
          <Clock size={24} />
        </span>
        <span className="adm-alert-copy">
          <b>Transaksi perlu diproses</b>
          <span className="adm-label">{pending.length} menunggu verifikasi QRIS</span>
        </span>
        <span className="adm-alert-count">{pending.length}</span>
        <ArrowRight size={20} />
      </Link>

      <div className="adm-flex">
        <div className="adm-card adm-flex-2">
          <h2>Transaksi terbaru</h2>
          <div className="adm-recent-list">
            {recent.length === 0 ? (
              <p className="adm-hint">Belum ada transaksi.</p>
            ) : (
              recent.map((order) => (
                <Link key={order.id} href="/admin/transaksi" className="adm-tx-row adm-tx-row-flat">
                  <span className="adm-tx-ref">
                    <b>{order.invoice}</b>
                    <small>{new Date(order.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</small>
                  </span>
                  <span className="adm-tx-product">
                    <b>{order.product_name}</b>
                    <small>
                      {order.item_label} · {order.target}
                    </small>
                  </span>
                  <span className="adm-tx-total">
                    <b>{rp(Number(order.total))}</b>
                    <StatusPill status={order.status} />
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="adm-card adm-flex-1">
          <h2>Status pesanan</h2>
          <div className="adm-popular-list">
            {[
              { label: "Menunggu", value: pending.length, icon: Clock },
              { label: "Lunas", value: paid.length, icon: CheckCircle2 },
              { label: "Gagal / kedaluwarsa", value: failed.length, icon: TrendingUp },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="adm-popular-item"
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "#475569" }}>
                    <Icon size={16} /> {item.label}
                  </span>
                  <b style={{ fontSize: 16 }}>{item.value}</b>
                </div>
              );
            })}
          </div>
          <p className="adm-hint" style={{ marginTop: 16 }}>
            Verifikasi manual dilakukan di halaman Transaksi.
          </p>
        </div>
      </div>
    </div>
  );
}
