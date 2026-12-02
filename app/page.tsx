import JovikaApp from "@/components/sections/JovikaApp";
import { getCatalog, getSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  const slim = catalog.map((p) => ({
    slug: p.slug,
    items: p.items.map((i) => ({ id: i.id, label: i.label, price: i.price })),
  }));
  return <JovikaApp catalog={slim} qrisImageUrl={settings.qris_image_url} qrisNote={settings.qris_note} />;
}