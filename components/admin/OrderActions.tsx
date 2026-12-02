"use client";

import { useTransition } from "react";
import { markOrder } from "@/app/admin/actions";
import { useToast } from "./ToastProvider";

export function OrderActions({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  const run = (status: "paid" | "failed") => {
    startTransition(async () => {
      const result = await markOrder(id, status);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  return (
    <span style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
      <button type="button" className="adm-btn adm-btn-sm" disabled={pending} onClick={() => run("paid")}>
        {pending ? "Menyimpan..." : "Paid"}
      </button>
      <button type="button" className="adm-btn adm-btn-out adm-btn-sm" disabled={pending} onClick={() => run("failed")}>
        Failed
      </button>
    </span>
  );
}
