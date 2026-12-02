"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signOut } from "@/lib/auth";
import {
  addProductItem,
  deleteProductItem,
  saveProductItem,
  setOrderStatus,
  updateProduct,
} from "@/lib/queries";
import type { DbItem } from "@/lib/queries";

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

export async function markOrder(id: string, status: "paid" | "failed"): Promise<{ ok: boolean; message: string }> {
  if (!id) return { ok: false, message: "Pesanan tidak valid." };

  const ok = await setOrderStatus(id, status);
  if (!ok) return { ok: false, message: "Gagal memperbarui pesanan." };

  revalidatePath("/admin");
  revalidatePath("/admin/transaksi");
  return {
    ok: true,
    message: status === "paid" ? "Pesanan ditandai lunas." : "Pesanan ditandai gagal.",
  };
}

export async function toggleProduct(id: string, active: boolean): Promise<{ ok: boolean; message: string }> {
  if (!id) return { ok: false, message: "Produk tidak valid." };

  const ok = await updateProduct(id, { active });
  if (!ok) return { ok: false, message: "Gagal memperbarui produk." };

  revalidatePath("/admin/produk");
  return {
    ok: true,
    message: active ? "Produk diaktifkan." : "Produk dinonaktifkan.",
  };
}

function validAmount(n: number, allowZero: boolean) {
  return Number.isFinite(n) && (allowZero ? n >= 0 : n > 0);
}

export async function saveItem(input: {
  id: string;
  label: string;
  value: number | null;
  price: number;
  active: boolean;
}): Promise<{ ok: boolean; message: string }> {
  if (!input.id) return { ok: false, message: "Item tidak valid." };
  if (!validAmount(input.price, true)) return { ok: false, message: "Harga tidak valid." };
  if (input.value !== null && !Number.isFinite(input.value)) return { ok: false, message: "Nominal tidak valid." };

  const ok = await saveProductItem({
    id: input.id,
    label: input.label.trim(),
    value: input.value,
    price: input.price,
    active: input.active,
  });
  if (!ok) return { ok: false, message: "Gagal menyimpan item." };

  revalidatePath("/");
  revalidatePath("/admin/produk");
  return { ok: true, message: "Item disimpan." };
}

export async function addItem(input: {
  productId: string;
  label: string;
  value: number | null;
  price: number;
}): Promise<{ ok: boolean; message: string; item?: DbItem }> {
  if (!input.productId) return { ok: false, message: "Produk tidak valid." };
  if (!validAmount(input.price, true)) return { ok: false, message: "Harga tidak valid." };
  if (input.value !== null && !Number.isFinite(input.value)) return { ok: false, message: "Nominal tidak valid." };

  const item = await addProductItem({
    productId: input.productId,
    label: input.label.trim(),
    value: input.value,
    price: input.price,
  });
  if (!item) return { ok: false, message: "Gagal menambah nominal." };

  revalidatePath("/");
  revalidatePath("/admin/produk");
  return { ok: true, message: "Nominal ditambahkan.", item };
}

export async function deleteItem(id: string): Promise<{ ok: boolean; message: string }> {
  if (!id) return { ok: false, message: "Item tidak valid." };

  const ok = await deleteProductItem(id);
  if (!ok) return { ok: false, message: "Gagal menghapus item." };

  revalidatePath("/");
  revalidatePath("/admin/produk");
  return { ok: true, message: "Item dihapus." };
}
