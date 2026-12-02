import { Package } from "lucide-react";
import { adminProductItems, adminProducts } from "@/lib/queries";
import { PageHero } from "@/components/admin/PageHero";
import { ProductToggle } from "@/components/admin/ProductToggle";
import { ProductItemsManager } from "@/components/admin/ProductItemsManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await adminProducts();
  const items = await adminProductItems(products.map((product) => product.id));
  const active = products.filter((product) => product.active).length;

  return (
    <div className="adm-page">
      <PageHero
        icon={Package}
        title="Produk & Harga"
        subtitle="Atur harga, nominal, dan status tampil di storefront"
        actions={
          <span className="adm-label">
            {active} aktif · {products.length} total
          </span>
        }
      />

      <div className="adm-grid adm-grid-2">
        {products.map((product) => (
          <div key={product.id} className="adm-card">
            <div className="adm-flex" style={{ alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              <div>
                <b>{product.name}</b>
                <div className="adm-label" style={{ marginTop: 4 }}>
                  {product.category} · {product.slug}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span className={product.active ? "adm-mini-badge" : "adm-mini-badge is-off"}>
                  {product.active ? "Aktif" : "Nonaktif"}
                </span>
                <ProductToggle id={product.id} active={product.active} />
              </div>
            </div>

            <ProductItemsManager
              product={product}
              items={items.filter((item) => item.product_id === product.id)}
            />
          </div>
        ))}
      </div>

      {products.length === 0 ? <p className="adm-hint">Belum ada produk untuk brand ini.</p> : null}
    </div>
  );
}