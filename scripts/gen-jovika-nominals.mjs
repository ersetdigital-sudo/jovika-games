// Generates the expanded Jovika Games nominal catalog (researched denominations).
// Output: supabase/migrations/20261202000200_jovika_nominals.sql
import fs from "node:fs";

const g = (n, unit) => `${n.toLocaleString("id-ID")} ${unit}`;
const money = (n) => "Rp" + n.toLocaleString("id-ID");

const bpjs = [];
for (const [kelas, rate] of [[3, 42000], [2, 100000], [1, 150000]]) {
  for (const m of [1, 3, 6, 12]) bpjs.push([`Kelas ${kelas} · ${m} bulan`, rate * m]);
}

const items = {
  ml: [
    [5, 2000], [12, 3500], [19, 5500], [36, 9500], [56, 14500], [86, 19900], [172, 39500],
    [257, 58900], [344, 78500], [514, 117000], [706, 158000], [878, 195000], [1412, 315000],
    [2195, 489000], [2901, 645000], [3688, 820000], [5532, 1225000], [6238, 1380000], [9288, 2050000],
  ].map(([n, p]) => [g(n, "Diamond"), p]).concat([["Weekly Diamond Pass", 27500], ["Twilight Pass", 149000]]),

  ff: [
    [5, 1500], [12, 2500], [50, 7000], [70, 9500], [100, 13500], [140, 18900], [355, 47000],
    [720, 94000], [1450, 188000], [2180, 282000], [3640, 470000], [7290, 935000], [10980, 1400000],
  ].map(([n, p]) => [g(n, "Diamond"), p]),

  pubg: [
    [30, 7500], [60, 14500], [120, 28000], [180, 41000], [240, 54000], [325, 72000], [385, 85000],
    [445, 98000], [660, 145000], [780, 170000], [1320, 285000], [1800, 360000], [3120, 620000],
    [3850, 720000], [4835, 900000], [8100, 1440000],
  ].map(([n, p]) => [g(n, "UC"), p]),

  gi: [
    [60, 12000], [330, 63600], [1090, 190000], [2240, 385000], [3880, 620000], [8080, 1375000],
  ].map(([n, p]) => [g(n, "Genesis Crystal"), p]).concat([["Blessing of the Welkin Moon", 79000]]),

  val: [
    [375, 45000], [475, 56000], [1000, 112000], [2050, 224000], [3650, 389000], [5350, 569000], [11000, 1164000],
  ].map(([n, p]) => [g(n, "VP"), p]),

  hok: [
    [8, 1700], [16, 3000], [80, 13000], [240, 37000], [400, 62000], [560, 88000], [800, 124000], [1200, 186000],
  ].map(([n, p]) => [g(n, "Token"), p]),

  pulsa: [
    [5000, 6500], [10000, 11500], [15000, 16500], [20000, 21000], [25000, 26000], [30000, 31500],
    [40000, 41500], [50000, 50500], [75000, 76000], [100000, 99500], [150000, 150500], [200000, 200500],
    [300000, 300500], [500000, 500500],
  ].map(([n, p]) => ["Pulsa " + money(n), p]),

  data: [
    ["1 GB / 1 hari", 5000], ["2 GB / 3 hari", 9000], ["3 GB / 7 hari", 15000], ["5 GB / 7 hari", 22000],
    ["8 GB / 30 hari", 35000], ["10 GB / 30 hari", 45000], ["15 GB / 30 hari", 55000], ["25 GB / 30 hari", 79000],
    ["35 GB / 30 hari", 95000], ["50 GB / 30 hari", 119000], ["100 GB / 30 hari", 189000],
    ["Unlimited Harian 1 hari", 7000], ["Unlimited 7 hari", 35000], ["Unlimited 30 hari", 125000],
  ],

  pln: [
    [20000, 21500], [50000, 51500], [100000, 101500], [200000, 201500], [500000, 501500], [1000000, 1001500],
  ].map(([n, p]) => ["Token " + money(n), p]),

  plnpasca: [
    ["Tagihan Nov 2026 · 900 VA", 187400], ["Tagihan Nov 2026 · 1300 VA", 312650], ["Tagihan Nov 2026 · 2200 VA", 480900],
  ],

  bpjs,

  pdam: [["Tagihan Nov 2026 · Rumah tangga", 98500], ["Tagihan Nov 2026 · Niaga", 214000]],

  ewallet: [
    [10000, 11000], [20000, 21000], [25000, 26000], [50000, 51000], [75000, 76000], [100000, 101000],
    [150000, 151000], [200000, 201000], [300000, 301000], [500000, 501000], [1000000, 1001000],
  ].map(([n, p]) => ["Saldo " + money(n), p]),

  internet: [
    ["Tagihan Nov 2026 · 30 Mbps", 315000], ["Tagihan Nov 2026 · 50 Mbps", 385000], ["Tagihan Nov 2026 · 100 Mbps", 495000],
  ],
};

const rows = [];
for (const [slug, arr] of Object.entries(items)) {
  arr.forEach(([label, price], idx) => {
    rows.push(`('${slug}','${String(label).replace(/'/g, "''")}',${price},${idx})`);
  });
}

const sql = `-- Jovika Games: expanded nominals (auto-generated, researched denominations).
delete from public.product_items
where product_id in (
  select id from public.products where brand_id = (select id from public.brands where slug = 'jovika-games')
);

insert into public.product_items (product_id, label, value, price, position, active)
select p.id, d.label, null::numeric, d.price, d.pos, true
from (values
  ${rows.join(",\n  ")}
) as d(slug, label, price, pos)
join public.products p on p.slug = d.slug and p.brand_id = (select id from public.brands where slug = 'jovika-games');
`;

fs.writeFileSync(new URL("../supabase/migrations/20261202000200_jovika_nominals.sql", import.meta.url), sql);
console.log("rows:", rows.length, "products:", Object.keys(items).length);