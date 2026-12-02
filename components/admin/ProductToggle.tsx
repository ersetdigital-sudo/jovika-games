"use client";

import { useTransition } from "react";
import { toggleProduct } from "@/app/admin/actions";
import { useToast } from "./ToastProvider";

export function ProductToggle({ id, active }: { id: string; active: boolean }) {
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  const onClick = () => {
    startTransition(async () => {
      const result = await toggleProduct(id, !active);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  return (
    <button type="button" className="adm-btn adm-btn-out adm-btn-sm" disabled={pending} onClick={onClick}>
      {pending ? "Menyimpan..." : active ? "Nonaktifkan" : "Aktifkan"}
    </button>
  );
}
