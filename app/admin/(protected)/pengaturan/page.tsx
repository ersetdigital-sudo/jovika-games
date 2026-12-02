import { CreditCard } from "lucide-react";
import { adminSettings } from "@/lib/queries";
import { PageHero } from "@/components/admin/PageHero";
import SettingsClient from "./SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await adminSettings();

  return (
    <div className="adm-page">
      <PageHero
        icon={CreditCard}
        title="Pembayaran & QRIS"
        subtitle="Satu QRIS untuk semua web; verifikasi manual per pesanan"
      />
      <SettingsClient settings={settings} />
    </div>
  );
}
