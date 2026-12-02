"use client";

import { useState, useTransition } from "react";
import { Check, ChevronDown, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { addItem, deleteItem, saveItem } from "@/app/admin/actions";
import { useToast } from "./ToastProvider";
import type { DbItem, DbProduct } from "@/lib/queries";

// Format angka gaya Indonesia: 11500 -> "11.500"
function fmt(s: string) {
  const digits = s.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function toNum(s: string): number | null {
  const digits = s.replace(/\D/g, "");
  return digits === "" ? null : Number(digits);
}
const nf = (n: number) => n.toLocaleString("id-ID");

function PriceRow({
  item,
  showLabel,
  onSaved,
  onDeleted,
}: {
  item: DbItem;
  showLabel: boolean;
  onSaved: (item: DbItem) => void;
  onDeleted: (id: string) => void;
}) {
  const toast = useToast();
  const [current, setCurrent] = useState(item);
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(item.label ?? "");
  const [value, setValue] = useState(item.value == null ? "" : fmt(String(item.value)));
  const [price, setPrice] = useState(fmt(String(item.price)));
  const [active, setActive] = useState(item.active);
  const [pending, start] = useTransition();

  const startEdit = () => {
    setLabel(current.label ?? "");
    setValue(current.value == null ? "" : fmt(String(current.value)));
    setPrice(fmt(String(current.price)));
    setActive(current.active);
    setEditing(true);
  };

  const save = () => {
    const prev = current;
    const next: DbItem = { ...current, label: label.trim(), value: toNum(value), price: toNum(price) ?? 0, active };
    setCurrent(next);
    onSaved(next);
    setEditing(false);
    start(async () => {
      const res = await saveItem({ id: current.id, label: next.label, value: next.value, price: next.price, active: next.active });
      if (!res.ok) {
        setCurrent(prev);
        onSaved(prev);
        setEditing(true);
        toast.error(res.message);
      } else {
        toast.success(res.message);
      }
    });
  };

  const remove = () => {
    if (!confirm("Hapus nominal ini?")) return;
    start(async () => {
      const res = await deleteItem(item.id);
      if (res.ok) {
        toast.success(res.message);
        onDeleted(current.id);
      } else {
        toast.error(res.message);
      }
    });
  };

  if (editing) {
    return (
      <div className="adm-price-row is-editing">
        {showLabel ? (
          <input
            className="adm-price-input"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="mis. 86 Diamonds / 5 GB 30 hari"
            autoFocus
          />
        ) : null}
        <input
          className="adm-price-input adm-price-num"
          inputMode="numeric"
          value={value}
          onChange={(e) => setValue(fmt(e.target.value))}
          placeholder="—"
        />
        <input
          className="adm-price-input adm-price-num"
          inputMode="numeric"
          value={price}
          onChange={(e) => setPrice(fmt(e.target.value))}
          placeholder="0"
        />
        <label className="adm-price-status">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          <span>{active ? "Aktif" : "Off"}</span>
        </label>
        <div className="adm-price-actions">
          <button
            type="button"
            className="adm-price-icon is-save"
            onClick={save}
            disabled={pending || price.trim() === ""}
            aria-label="Simpan"
            title="Simpan"
          >
            {pending ? <Loader2 size={16} className="adm-spin" /> : <Check size={16} />}
          </button>
          <button type="button" className="adm-price-icon" onClick={() => setEditing(false)} disabled={pending} aria-label="Batal" title="Batal">
            <X size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`adm-price-row${current.active ? "" : " is-inactive"}`}>
      {showLabel ? (
        <span className="adm-price-cell adm-price-label">{current.label || <span className="adm-price-empty">—</span>}</span>
      ) : null}
      <span className="adm-price-cell adm-price-num">{current.value == null ? "—" : nf(current.value)}</span>
      <span className="adm-price-cell adm-price-num adm-price-strong">{nf(current.price)}</span>
      <span>
        <span className={`adm-price-badge ${current.active ? "is-on" : "is-off"}`}>{current.active ? "Aktif" : "Off"}</span>
      </span>
      <div className="adm-price-actions">
        <button type="button" className="adm-price-icon" onClick={startEdit} disabled={pending} aria-label="Edit" title="Edit">
          <Pencil size={15} />
        </button>
        <button type="button" className="adm-price-icon is-danger" onClick={remove} disabled={pending} aria-label="Hapus" title="Hapus">
          {pending ? <Loader2 size={15} className="adm-spin" /> : <Trash2 size={15} />}
        </button>
      </div>
    </div>
  );
}

export function ProductItemsManager({ product, items }: { product: DbProduct; items: DbItem[] }) {
  const toast = useToast();
  const [list, setList] = useState<DbItem[]>(items);
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [price, setPrice] = useState("");
  const [pending, start] = useTransition();

  // Produk nominal (money) menampilkan "Rp<nominal>" otomatis, jadi nama item tak dipakai.
  const showLabel = !product.money;

  const handleSaved = (next: DbItem) => setList((l) => l.map((x) => (x.id === next.id ? next : x)));
  const handleDeleted = (id: string) => setList((l) => l.filter((x) => x.id !== id));

  const add = () =>
    start(async () => {
      const res = await addItem({ productId: product.id, label, value: toNum(value), price: toNum(price) ?? 0 });
      if (res.ok && res.item) {
        setList((l) => [...l, res.item as DbItem]);
        setLabel("");
        setValue("");
        setPrice("");
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });

  return (
    <div className="adm-price-editor">
      <button type="button" className="adm-price-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <ChevronDown size={16} className={open ? "is-open" : undefined} />
        Kelola nominal
        <span className="adm-price-count">{list.length}</span>
      </button>

      {open ? (
        <div className="adm-price-body">
          <p className="adm-price-note">
            {showLabel
              ? "Nama item = teks yang dilihat pembeli (mis. “86 Diamonds”, “5 GB / 30 hari”)."
              : "Produk nominal: nama otomatis dari nominal (mis. Rp5.000). Isi “Harga” = nominal yang dibayar."}
          </p>

          <div className={`adm-price-table${showLabel ? "" : " no-label"}`}>
            <div className="adm-price-head">
              {showLabel ? <span>Nama item</span> : null}
              <span className="adm-price-num">Nominal (Rp)</span>
              <span className="adm-price-num">Harga (Rp)</span>
              <span>Status</span>
              <span style={{ textAlign: "right" }}>Aksi</span>
            </div>

            {list.length === 0 ? (
              <div className="adm-price-row">
                <span className="adm-hint" style={{ gridColumn: "1 / -1" }}>
                  Belum ada nominal untuk produk ini.
                </span>
              </div>
            ) : (
              list.map((item) => (
                <PriceRow key={item.id} item={item} showLabel={showLabel} onSaved={handleSaved} onDeleted={handleDeleted} />
              ))
            )}
          </div>

          <div className="adm-price-add-head">Tambah nominal baru</div>
          <div className={`adm-price-add${showLabel ? "" : " no-label"}`}>
            {showLabel ? (
              <input
                className="adm-price-input"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Nama item, mis. 86 Diamonds"
              />
            ) : null}
            <input
              className="adm-price-input adm-price-num"
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(fmt(e.target.value))}
              placeholder="Nominal, mis. 50.000"
              title="Nominal pulsa/token/saldo (angka dasar)"
            />
            <input
              className="adm-price-input adm-price-num"
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(fmt(e.target.value))}
              placeholder="Harga jual, mis. 51.500"
              title="Harga yang dibayar pembeli"
            />
            <button type="button" className="adm-btn adm-btn-sm" onClick={add} disabled={pending || price.trim() === ""}>
              {pending ? <Loader2 size={15} className="adm-spin" /> : <Plus size={15} />}
              Tambah
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}