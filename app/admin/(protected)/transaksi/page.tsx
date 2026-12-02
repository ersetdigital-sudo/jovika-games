import { ReceiptText } from "lucide-react";
import { adminOrders } from "@/lib/queries";
import { rp } from "@/lib/data";
import { PageHero } from "@/components/admin/PageHero";
import { StatusPill } from "@/components/admin/StatusPill";
import { OrderActions } from "@/components/admin/OrderActions";

export const dynamic = "force-dynamic";

export default async function AdminTransactionsPage() {
  const orders = await adminOrders();
  const pending = orders.filter((order) => order.status === "pending").length;

  return (
    <div className="adm-page">
      <PageHero
        icon={ReceiptText}
        title="Transaksi"
        subtitle="Pantau pembayaran QRIS dan verifikasi pesanan"
      />

      <div className="adm-card">
        <div className="adm-flex" style={{ alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
          <h2>Daftar pesanan</h2>
          <span className="adm-label">
            {orders.length} pesanan · {pending} menunggu verifikasi
          </span>
        </div>

        {orders.length === 0 ? (
          <p className="adm-hint">Belum ada pesanan.</p>
        ) : (
          <div className="adm-tx-list">
            <div className="adm-tx-row adm-tx-row-head">
              <span>Referensi</span>
              <span>Produk &amp; tujuan</span>
              <span>Total &amp; status</span>
            </div>
            {orders.map((order) => (
              <div key={order.id} className="adm-tx-row">
                <span className="adm-tx-ref">
                  <b>{order.invoice}</b>
                  <small>{new Date(order.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</small>
                </span>
                <span className="adm-tx-product">
                  <b>{order.product_name}</b>
                  <small>
                    {order.item_label} · {order.target}
                    {order.target2 ? ` (${order.target2})` : ""}
                    {order.choice ? ` · ${order.choice}` : ""}
                  </small>
                </span>
                <span className="adm-tx-total">
                  <b>{rp(Number(order.total))}</b>
                  <StatusPill status={order.status} />
                  {order.status === "pending" ? <OrderActions id={order.id} /> : null}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
