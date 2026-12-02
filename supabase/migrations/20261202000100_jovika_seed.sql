-- Jovika Games brand + catalog. Additive & idempotent.

insert into public.brands (slug, name, domain, status, primary_color, tagline)
values ('jovika-games', 'Jovika Games', 'jovikagames.com', 'active', '#5b3df5', 'Top up game, pulsa & tagihan. Satu tempat.')
on conflict (slug) do update
  set name = excluded.name, domain = excluded.domain, status = 'active',
      primary_color = excluded.primary_color, tagline = excluded.tagline;

insert into public.settings (brand_id, qris_image_url, qris_note)
select id, '/assets/images/payments/qris-baru.png', 'Scan QRIS, transfer sesuai total, lalu admin verifikasi.'
from public.brands where slug = 'jovika-games'
on conflict (brand_id) do update
  set qris_image_url = excluded.qris_image_url, qris_note = excluded.qris_note;

insert into public.products
  (brand_id, slug, name, publisher, category, kind, unit, id_label, id2_label, choice_label, choices, money, txt, image_url, sort, active)
select b.id, v.slug, v.name, v.publisher, v.category, v.kind, '', v.id_label, v.id2_label, v.choice_label, v.choices, false, true, null, v.sort, true
from public.brands b,
  (values
    ('ml','Mobile Legends','Moonton','game','game','User ID','Zone ID',null::text,'{}'::text[],1),
    ('ff','Free Fire','Garena','game','game','User ID',null,null::text,'{}'::text[],2),
    ('pubg','PUBG Mobile','Level Infinite','game','game','User ID',null,null::text,'{}'::text[],3),
    ('gi','Genshin Impact','HoYoverse','game','game','User ID',null,'Server',array['Asia','America','Europe','TW/HK/MO']::text[],4),
    ('val','Valorant','Riot Games','game','game','User ID',null,null::text,'{}'::text[],5),
    ('hok','Honor of Kings','Level Infinite','game','game','User ID',null,null::text,'{}'::text[],6),
    ('pulsa','Pulsa','Telkomsel, XL, Indosat, Tri, Smartfren','pulsa','nominal','Nomor HP',null,null::text,'{}'::text[],7),
    ('data','Paket Data','Semua operator','pulsa','nominal','Nomor HP',null,null::text,'{}'::text[],8),
    ('pln','Token PLN','PLN Prabayar','tagihan','nominal','Nomor Meter / ID Pelanggan',null,null::text,'{}'::text[],9),
    ('plnpasca','PLN Pascabayar','Tagihan listrik','tagihan','tagihan','ID Pelanggan',null,null::text,'{}'::text[],10),
    ('bpjs','BPJS Kesehatan','Iuran bulanan','tagihan','tagihan','Nomor VA Keluarga',null,null::text,'{}'::text[],11),
    ('pdam','PDAM','Air minum daerah','tagihan','tagihan','Nomor Pelanggan',null,null::text,'{}'::text[],12),
    ('ewallet','Saldo E-Wallet','DANA, OVO, GoPay, ShopeePay','ewallet','nominal','Nomor HP terdaftar',null,null::text,'{}'::text[],13),
    ('internet','Internet & TV','IndiHome, Biznet, First Media','tagihan','tagihan','Nomor Pelanggan',null,null::text,'{}'::text[],14)
  ) as v(slug,name,publisher,category,kind,id_label,id2_label,choice_label,choices,sort)
where b.slug = 'jovika-games'
on conflict (brand_id, slug) do update
  set name = excluded.name, publisher = excluded.publisher, category = excluded.category,
      kind = excluded.kind, unit = excluded.unit, id_label = excluded.id_label, id2_label = excluded.id2_label,
      choice_label = excluded.choice_label, choices = excluded.choices, money = excluded.money,
      txt = excluded.txt, sort = excluded.sort, active = true;

with b as (select id from public.brands where slug = 'jovika-games'),
data(slug, label, price, pos) as (values
  ('ml','Weekly Diamond Pass',27500,0),('ml','86 Diamond',19900,1),('ml','172 Diamond',39500,2),('ml','257 Diamond',58900,3),('ml','344 Diamond',78500,4),('ml','514 Diamond',117000,5),('ml','706 Diamond',158000,6),('ml','1412 Diamond',315000,7),('ml','2195 Diamond',489000,8),
  ('ff','70 Diamond',9500,0),('ff','140 Diamond',18900,1),('ff','355 Diamond',47000,2),('ff','720 Diamond',94000,3),('ff','1450 Diamond',188000,4),('ff','2180 Diamond',282000,5),('ff','3640 Diamond',470000,6),('ff','7290 Diamond',935000,7),
  ('pubg','60 UC',14500,0),('pubg','325 UC',72000,1),('pubg','660 UC',145000,2),('pubg','1800 UC',360000,3),('pubg','3850 UC',720000,4),('pubg','8100 UC',1440000,5),
  ('gi','60 Genesis Crystal',15000,0),('gi','330 Genesis Crystal',75000,1),('gi','1090 Genesis Crystal',239000,2),('gi','2240 Genesis Crystal',479000,3),('gi','3880 Genesis Crystal',799000,4),('gi','8080 Genesis Crystal',1599000,5),
  ('val','475 VP',55000,0),('val','1000 VP',110000,1),('val','2050 VP',220000,2),('val','3650 VP',385000,3),('val','5350 VP',550000,4),('val','11000 VP',1100000,5),
  ('hok','16 Token',4000,0),('hok','80 Token',16000,1),('hok','240 Token',48000,2),('hok','400 Token',79000,3),('hok','800 Token',158000,4),('hok','1200 Token',237000,5),
  ('pulsa','Pulsa Rp5.000',6500,0),('pulsa','Pulsa Rp10.000',11500,1),('pulsa','Pulsa Rp20.000',21000,2),('pulsa','Pulsa Rp25.000',26000,3),('pulsa','Pulsa Rp50.000',50500,4),('pulsa','Pulsa Rp100.000',99500,5),
  ('data','3 GB / 7 hari',15000,0),('data','8 GB / 30 hari',35000,1),('data','15 GB / 30 hari',55000,2),('data','25 GB / 30 hari',79000,3),('data','50 GB / 30 hari',119000,4),('data','Unlimited Harian 1 hari',7000,5),
  ('pln','Token Rp20.000',21500,0),('pln','Token Rp50.000',51500,1),('pln','Token Rp100.000',101500,2),('pln','Token Rp200.000',201500,3),('pln','Token Rp500.000',501500,4),('pln','Token Rp1.000.000',1001500,5),
  ('plnpasca','Tagihan Nov 2026 - 900 VA',187400,0),('plnpasca','Tagihan Nov 2026 - 1300 VA',312650,1),
  ('bpjs','Kelas 3 - 1 bulan',42000,0),('bpjs','Kelas 2 - 1 bulan',100000,1),('bpjs','Kelas 1 - 1 bulan',150000,2),('bpjs','Kelas 3 - 3 bulan',126000,3),
  ('pdam','Tagihan Nov 2026 - Rumah tangga',98500,0),('pdam','Tagihan Nov 2026 - Niaga',214000,1),
  ('ewallet','Saldo Rp20.000',21000,0),('ewallet','Saldo Rp50.000',51000,1),('ewallet','Saldo Rp100.000',101000,2),('ewallet','Saldo Rp200.000',201000,3),('ewallet','Saldo Rp500.000',501000,4),
  ('internet','Tagihan Nov 2026 - 30 Mbps',315000,0),('internet','Tagihan Nov 2026 - 50 Mbps',385000,1)
)
insert into public.product_items (product_id, label, value, price, position, active)
select p.id, d.label, null::numeric, d.price, d.pos, true
from data d
join public.products p on p.slug = d.slug and p.brand_id = (select id from b)
on conflict (product_id, position) do update
  set label = excluded.label, price = excluded.price, active = true;
