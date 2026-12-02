import { NextResponse } from "next/server";
import { createOrder } from "@/lib/queries";
import { PRODUCT_SLUG } from "@/lib/slugs";

type Body = {
  svc?: string;
  itemId?: string;
  target?: string;
  target2?: string | null;
  choice?: string | null;
  discount?: number;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }

  if (!body.svc || !body.itemId || !body.target) {
    return NextResponse.json({ error: "Data pesanan kurang" }, { status: 400 });
  }

  const productSlug = PRODUCT_SLUG[body.svc];
  if (!productSlug) {
    return NextResponse.json({ error: "Layanan tidak dikenal" }, { status: 400 });
  }

  const order = await createOrder({
    productSlug,
    itemId: body.itemId,
    target: body.target,
    target2: body.target2 ?? null,
    choice: body.choice ?? null,
    discount: body.discount,
  });
  if (!order) {
    return NextResponse.json({ error: "Gagal membuat pesanan" }, { status: 400 });
  }

  return NextResponse.json({
    id: order.invoice,
    product: order.product_name,
    item: order.item_label,
    target: order.target,
    target2: order.target2,
    choice: order.choice,
    price: order.amount,
    fee: order.fee,
    va: order.unique_code,
    total: order.total,
    status: order.status,
    created: new Date(order.created_at).getTime(),
  });
}