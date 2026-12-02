import { NextResponse } from "next/server";
import { getOrderByInvoice } from "@/lib/queries";

export async function GET(_request: Request, { params }: { params: Promise<{ invoice: string }> }) {
  const { invoice } = await params;
  const order = await getOrderByInvoice(invoice);
  if (!order) {
    return NextResponse.json({ error: "Invoice tidak ditemukan" }, { status: 404 });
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