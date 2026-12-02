import { requireAdmin } from "@/lib/auth";
import { adminOrders, getBrandPublic } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [brand, orders] = await Promise.all([getBrandPublic(), adminOrders()]);
  const actionCount = orders.filter((order) => order.status === "pending").length;

  return (
    <AdminShell brandName={brand.name} email={admin.email} actionCount={actionCount}>
      {children}
    </AdminShell>
  );
}
