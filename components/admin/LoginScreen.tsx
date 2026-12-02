import {
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  LockKeyhole,
  ShieldCheck,
  SlidersHorizontal,
  Store,
} from "lucide-react";
import LoginForm from "@/app/admin/login/LoginForm";
import BrandMark from "@/components/BrandMark";
import type { PublicBrand } from "@/lib/queries";

function BrandBadge({ brand, size = 44 }: { brand: PublicBrand; size?: number }) {
  if (brand.logo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={brand.logo_url}
        alt={brand.name}
        width={size}
        height={size}
        style={{ width: size, height: size, borderRadius: 12, objectFit: "contain", background: "#fff" }}
      />
    );
  }

  return <BrandMark size={size} accent={brand.primary_color} />;
}

export default function LoginScreen({ brand }: { brand: PublicBrand }) {
  return (
    <div className="adm-login-screen" style={{ "--adm-brand": brand.primary_color } as React.CSSProperties}>
      <section className="adm-login-left" aria-label="Tentang dashboard">
        <div className="adm-login-brand">
          <BrandBadge brand={brand} />
          <div>
            <b>{brand.name}</b>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="adm-login-copy">
          <span className="adm-login-deco" aria-hidden="true">
            <LockKeyhole size={30} />
          </span>
          <h1>Operasional toko digital, dalam satu dashboard.</h1>
          <p>{brand.tagline ?? "Pantau pesanan, verifikasi pembayaran QRIS, dan atur katalog tanpa pindah aplikasi."}</p>
          <ul className="adm-login-features">
            <li>
              <ChartNoAxesColumnIncreasing size={19} />
              <span>Omzet dan pesanan harian</span>
            </li>
            <li>
              <ClipboardCheck size={19} />
              <span>Verifikasi pembayaran QRIS</span>
            </li>
            <li>
              <SlidersHorizontal size={19} />
              <span>Produk, harga, dan pengaturan brand</span>
            </li>
          </ul>
        </div>

        <div className="adm-login-domain">
          <Store size={16} />
          <span>{brand.domain ?? "aurelinadigital.com"}</span>
        </div>
      </section>

      <section className="adm-login-right" aria-label="Form login">
        <div className="adm-login-mobile-brand">
          <BrandBadge brand={brand} size={36} />
          <b>{brand.name}</b>
        </div>

        <div className="adm-login-card">
          <LoginForm />
        </div>

        <p className="adm-login-footnote">
          <ShieldCheck size={15} />
          Akses khusus admin {brand.name}
        </p>
      </section>
    </div>
  );
}
