import type { Metadata } from "next";
import "./styles/admin.css";
import "./styles/pages.css";
import "./styles/catalog.css";
import "./styles/management.css";
import "./styles/toast.css";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel",
    template: "%s — Admin",
  },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root" data-admin-root>
      {children}
    </div>
  );
}
