import type { Metadata } from "next";
import { getBrandPublic } from "@/lib/queries";
import LoginScreen from "@/components/admin/LoginScreen";

export const metadata: Metadata = { title: "Admin Login" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const brand = await getBrandPublic();
  return <LoginScreen brand={brand} />;
}
