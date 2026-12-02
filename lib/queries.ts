import "server-only";
import { BRAND_SLUG, supabaseConfigured } from "./supabase/env";
import { createClient } from "./supabase/server";

export type DbProduct = {
  id: string;
  brand_id: string;
  slug: string;
  name: string;
  publisher: string | null;
  category: string;
  kind: string;
  unit: string;
  id_label: string;
  id2_label: string | null;
  choice_label: string | null;
  choices: string[];
  money: boolean;
  txt: boolean;
  image_url: string | null;
  active: boolean;
  sort: number;
};

export type DbItem = {
  id: string;
  product_id: string;
  label: string;
  value: number | null;
  price: number;
  position: number;
  active: boolean;
};

export type DbOrder = {
  id: string;
  invoice: string;
  brand_id: string;
  product_id: string | null;
  product_slug: string;
  product_name: string;
  item_id: string | null;
  item_label: string;
  target: string;
  target2: string | null;
  choice: string | null;
  amount: number;
  fee: number;
  unique_code: number;
  total: number;
  status: "pending" | "paid" | "failed" | "expired";
  qris_ref: string | null;
  created_at: string;
};

export type Settings = { qris_image_url: string; qris_note: string };

export type PublicBrand = {
  name: string;
  domain: string | null;
  logo_url: string | null;
  primary_color: string;
  tagline: string | null;
};

const DEFAULT_SETTINGS: Settings = { qris_image_url: "/assets/images/payments/qris-baru.png", qris_note: "" };

const DEFAULT_BRAND: PublicBrand = {
  name: "Jovika Games",
  domain: "jovikagames.com",
  logo_url: null,
  primary_color: "#5b3df5",
  tagline: "Top up game, pulsa & tagihan. Satu tempat.",
};

async function brandId() {
  const supabase = await createClient();
  const { data } = await supabase.from("brands").select("id").eq("slug", BRAND_SLUG).eq("status", "active").maybeSingle();
  return { supabase, id: (data?.id as string | undefined) ?? null };
}

function num(n: unknown): number {
  return Number(n ?? 0);
}

export async function getBrandPublic(): Promise<PublicBrand> {
  if (!supabaseConfigured) return DEFAULT_BRAND;
  try {
    const { supabase, id } = await brandId();
    if (!id) return DEFAULT_BRAND;
    const { data } = await supabase
      .from("brands")
      .select("name, domain, logo_url, primary_color, tagline")
      .eq("id", id)
      .maybeSingle();
    const brand = (data ?? {}) as Partial<PublicBrand>;
    return {
      name: brand.name ?? DEFAULT_BRAND.name,
      domain: brand.domain ?? DEFAULT_BRAND.domain,
      logo_url: brand.logo_url ?? null,
      primary_color: brand.primary_color ?? DEFAULT_BRAND.primary_color,
      tagline: brand.tagline ?? DEFAULT_BRAND.tagline,
    };
  } catch {
    return DEFAULT_BRAND;
  }
}

export async function getSettings(): Promise<Settings> {
  if (!supabaseConfigured) return DEFAULT_SETTINGS;
  const { supabase, id } = await brandId();
  if (!id) return DEFAULT_SETTINGS;
  const { data } = await supabase.from("settings").select("qris_image_url, qris_note").eq("brand_id", id).maybeSingle();
  return { ...DEFAULT_SETTINGS, ...(data ?? {}) };
}

export async function adminSettings(): Promise<Settings> {
  return getSettings();
}

export async function adminOrders(): Promise<DbOrder[]> {
  const { supabase, id } = await brandId();
  if (!id) return [];
  const { data } = await supabase
    .from("orders")
    .select("*")
    .eq("brand_id", id)
    .order("created_at", { ascending: false })
    .limit(200);
  return ((data ?? []) as DbOrder[]).map((o) => ({
    ...o,
    amount: num(o.amount),
    fee: num(o.fee),
    total: num(o.total),
    unique_code: num(o.unique_code),
  }));
}

export async function adminProducts(): Promise<DbProduct[]> {
  const { supabase, id } = await brandId();
  if (!id) return [];
  const { data } = await supabase.from("products").select("*").eq("brand_id", id).order("sort", { ascending: true });
  return (data ?? []) as DbProduct[];
}

export async function adminProductItems(productIds: string[]): Promise<DbItem[]> {
  if (!productIds.length) return [];
  const { supabase } = await brandId();
  const { data } = await supabase
    .from("product_items")
    .select("*")
    .in("product_id", productIds)
    .order("position", { ascending: true });
  return ((data ?? []) as DbItem[]).map((i) => ({
    ...i,
    value: i.value == null ? null : num(i.value),
    price: num(i.price),
    position: num(i.position),
  }));
}

export async function setOrderStatus(orderId: string, status: "paid" | "failed", qrisRef?: string): Promise<boolean> {
  const { supabase, id } = await brandId();
  if (!id) return false;
  const { data, error } = await supabase
    .from("orders")
    .update({ status, qris_ref: qrisRef || null })
    .eq("id", orderId)
    .eq("brand_id", id)
    .eq("status", "pending")
    .select("id");
  return !error && (data?.length ?? 0) === 1;
}

export async function updateProduct(productId: string, patch: { active?: boolean }): Promise<boolean> {
  const { supabase, id } = await brandId();
  if (!id) return false;
  if (typeof patch.active === "boolean") {
    const { error } = await supabase.from("products").update({ active: patch.active }).eq("id", productId).eq("brand_id", id);
    return !error;
  }
  return true;
}

export async function saveProductItem(input: {
  id: string;
  label: string;
  value: number | null;
  price: number;
  active: boolean;
}): Promise<boolean> {
  const { supabase } = await brandId();
  const { data, error } = await supabase
    .from("product_items")
    .update({ label: input.label, value: input.value, price: input.price, active: input.active })
    .eq("id", input.id)
    .select("id");
  return !error && (data?.length ?? 0) === 1;
}

export async function addProductItem(input: {
  productId: string;
  label: string;
  value: number | null;
  price: number;
}): Promise<DbItem | null> {
  const { supabase, id } = await brandId();
  if (!id) return null;

  const { data: product } = await supabase
    .from("products")
    .select("id")
    .eq("id", input.productId)
    .eq("brand_id", id)
    .maybeSingle();
  if (!product) return null;

  const { data: last } = await supabase
    .from("product_items")
    .select("position")
    .eq("product_id", input.productId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabase
    .from("product_items")
    .insert({
      product_id: input.productId,
      label: input.label,
      value: input.value,
      price: input.price,
      position: (last?.position ?? -1) + 1,
      active: true,
    })
    .select("*")
    .single();

  if (error || !data) return null;
  const row = data as DbItem;
  return { ...row, value: row.value == null ? null : num(row.value), price: num(row.price), position: num(row.position) };
}

export async function deleteProductItem(itemId: string): Promise<boolean> {
  const { supabase } = await brandId();
  const { data, error } = await supabase.from("product_items").delete().eq("id", itemId).select("id");
  return !error && (data?.length ?? 0) === 1;
}

export async function saveSettings(s: Settings): Promise<boolean> {
  const { supabase, id } = await brandId();
  if (!id) return false;
  const { error } = await supabase.from("settings").upsert({ brand_id: id, ...s, updated_at: new Date().toISOString() });
  return !error;
}

// ---- storefront ----

export type CatalogItem = { id: string; label: string; value: number | null; price: number; position: number };
export type CatalogProduct = DbProduct & { items: CatalogItem[] };

export async function getCatalog(): Promise<CatalogProduct[]> {
  if (!supabaseConfigured) return [];
  try {
    const { supabase, id } = await brandId();
    if (!id) return [];
    const { data: products } = await supabase
      .from("products")
      .select("*")
      .eq("brand_id", id)
      .eq("active", true)
      .order("sort", { ascending: true });
    const list = (products ?? []) as DbProduct[];
    if (!list.length) return [];
    const { data: items } = await supabase
      .from("product_items")
      .select("id, product_id, label, value, price, position, active")
      .in("product_id", list.map((p) => p.id))
      .eq("active", true)
      .order("position", { ascending: true });
    const grouped = new Map<string, CatalogItem[]>();
    for (const it of (items ?? []) as (CatalogItem & { product_id: string })[]) {
      const arr = grouped.get(it.product_id) ?? [];
      arr.push({ id: it.id, label: it.label, value: it.value == null ? null : num(it.value), price: num(it.price), position: num(it.position) });
      grouped.set(it.product_id, arr);
    }
    return list.map((p) => ({ ...p, items: grouped.get(p.id) ?? [] }));
  } catch {
    return [];
  }
}

export async function createOrder(input: {
  productSlug: string;
  itemId: string;
  target: string;
  target2?: string | null;
  choice?: string | null;
  discount?: number;
}): Promise<DbOrder | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createClient();
  const discount = Math.max(0, Math.min(15000, Number(input.discount ?? 0)));
  const { data, error } = await supabase.rpc("create_order", {
    p_brand_slug: BRAND_SLUG,
    p_product_slug: input.productSlug,
    p_item_id: input.itemId,
    p_target: input.target,
    p_target2: input.target2 ?? null,
    p_choice: input.choice ?? null,
    p_discount: discount,
  });
  const payload = data as { order?: DbOrder } | null;
  if (error || !payload?.order) return null;
  const o = payload.order;
  return { ...o, amount: num(o.amount), fee: num(o.fee), total: num(o.total), unique_code: num(o.unique_code) };
}

export async function getOrderByInvoice(invoice: string): Promise<DbOrder | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_order", { p_invoice: invoice });
  const payload = data as { order?: DbOrder } | null;
  if (error || !payload?.order) return null;
  const o = payload.order;
  return { ...o, amount: num(o.amount), fee: num(o.fee), total: num(o.total), unique_code: num(o.unique_code) };
}