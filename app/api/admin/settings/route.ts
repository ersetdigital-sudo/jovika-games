import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

export async function POST(request: Request) {
  const admin = await getAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData();
  const note = String(form.get("qris_note") ?? "");
  const existingUrl = String(form.get("qris_image_url") ?? "");
  const file = form.get("qris");

  const supabase = await createClient();
  let url = existingUrl;

  if (file instanceof File && file.size > 0) {
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ error: "Format harus PNG, JPG, atau WebP." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ukuran maksimal 2MB." }, { status: 400 });
    }

    const ext = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp";
    const path = `${admin.brandId}/qris-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("brand-assets").upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });
    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
    }

    url = supabase.storage.from("brand-assets").getPublicUrl(path).data.publicUrl;
  }

  if (!url) {
    return NextResponse.json({ error: "QRIS belum diisi." }, { status: 400 });
  }

  const { error } = await supabase.from("settings").upsert({
    brand_id: admin.brandId,
    qris_image_url: url,
    qris_note: note,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, qris_image_url: url, qris_note: note });
}