-- Dompet Keluarga: jalankan SELURUH file ini sekali di Supabase > SQL Editor.
-- Semua nama diawali kk_ agar tidak bentrok dengan tabel lain.
begin;

create table public.kk_keluarga (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(trim(nama)) between 1 and 60),
  kode text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))
);

create table public.kk_anggota (
  user_id uuid primary key references auth.users(id) on delete cascade,
  keluarga_id uuid not null references public.kk_keluarga(id) on delete cascade,
  nama text not null check (char_length(trim(nama)) between 1 and 40)
);

create table public.kk_kategori (
  id uuid primary key default gen_random_uuid(),
  keluarga_id uuid not null references public.kk_keluarga(id) on delete cascade,
  nama text not null check (char_length(trim(nama)) between 1 and 40),
  jenis text not null check (jenis in ('masuk','keluar')),
  anggaran bigint not null default 0 check (anggaran >= 0),
  unique (id, keluarga_id, jenis),
  unique (keluarga_id, jenis, nama)
);

create table public.kk_transaksi (
  id uuid primary key default gen_random_uuid(),
  keluarga_id uuid not null references public.kk_keluarga(id) on delete cascade,
  kategori_id uuid not null,
  jenis text not null check (jenis in ('masuk','keluar')),
  jumlah bigint not null check (jumlah > 0),
  tanggal date not null,
  catatan text not null default '' check (char_length(catatan) <= 200),
  dibuat_oleh uuid default auth.uid() references auth.users(id) on delete set null,
  dibuat_pada timestamptz not null default now(),
  foreign key (kategori_id, keluarga_id, jenis)
    references public.kk_kategori (id, keluarga_id, jenis)
);
create index kk_transaksi_idx on public.kk_transaksi (keluarga_id, tanggal);

-- Keluarga milik pengguna yang sedang login
create function public.kk_keluarga_saya() returns uuid
language sql stable security definer set search_path = '' as
$$ select keluarga_id from public.kk_anggota where user_id = auth.uid() $$;

create function public.kk_buat_keluarga(nama_keluarga text, nama_saya text) returns void
language plpgsql security definer set search_path = '' as $$
declare k uuid;
begin
  if auth.uid() is null then raise exception 'Harus login'; end if;
  if exists (select 1 from public.kk_anggota where user_id = auth.uid()) then
    raise exception 'Akun ini sudah tergabung di keluarga';
  end if;
  insert into public.kk_keluarga (nama) values (trim(nama_keluarga)) returning id into k;
  insert into public.kk_anggota (user_id, keluarga_id, nama) values (auth.uid(), k, trim(nama_saya));
  insert into public.kk_kategori (keluarga_id, jenis, nama)
  select k, v.jenis, v.nama from (values
    ('masuk','Gaji'),('masuk','Usaha'),('masuk','Lainnya'),
    ('keluar','Makan & Dapur'),('keluar','Transportasi'),('keluar','Listrik, Air & Internet'),
    ('keluar','Pendidikan'),('keluar','Kesehatan'),('keluar','Cicilan'),
    ('keluar','Hiburan'),('keluar','Lainnya')
  ) as v(jenis, nama);
end $$;

create function public.kk_gabung(kode_undangan text, nama_saya text) returns void
language plpgsql security definer set search_path = '' as $$
declare k uuid;
begin
  if auth.uid() is null then raise exception 'Harus login'; end if;
  if exists (select 1 from public.kk_anggota where user_id = auth.uid()) then
    raise exception 'Akun ini sudah tergabung di keluarga';
  end if;
  select id into k from public.kk_keluarga where kode = upper(trim(kode_undangan));
  if k is null then raise exception 'Kode undangan tidak ditemukan'; end if;
  insert into public.kk_anggota (user_id, keluarga_id, nama) values (auth.uid(), k, trim(nama_saya));
end $$;

-- Aturan akses: tiap keluarga hanya bisa melihat datanya sendiri
alter table public.kk_keluarga  enable row level security;
alter table public.kk_anggota   enable row level security;
alter table public.kk_kategori  enable row level security;
alter table public.kk_transaksi enable row level security;

create policy kk_lihat_keluarga on public.kk_keluarga for select to authenticated
  using (id = public.kk_keluarga_saya());
create policy kk_lihat_anggota on public.kk_anggota for select to authenticated
  using (keluarga_id = public.kk_keluarga_saya());
create policy kk_kelola_kategori on public.kk_kategori for all to authenticated
  using (keluarga_id = public.kk_keluarga_saya())
  with check (keluarga_id = public.kk_keluarga_saya());
create policy kk_lihat_transaksi on public.kk_transaksi for select to authenticated
  using (keluarga_id = public.kk_keluarga_saya());
create policy kk_tambah_transaksi on public.kk_transaksi for insert to authenticated
  with check (keluarga_id = public.kk_keluarga_saya() and dibuat_oleh = auth.uid());
create policy kk_ubah_transaksi on public.kk_transaksi for update to authenticated
  using (keluarga_id = public.kk_keluarga_saya())
  with check (keluarga_id = public.kk_keluarga_saya());
create policy kk_hapus_transaksi on public.kk_transaksi for delete to authenticated
  using (keluarga_id = public.kk_keluarga_saya());

revoke all on public.kk_keluarga, public.kk_anggota, public.kk_kategori, public.kk_transaksi from anon, authenticated;
grant select on public.kk_keluarga, public.kk_anggota to authenticated;
grant select, insert, update, delete on public.kk_kategori to authenticated;
grant select, insert, delete on public.kk_transaksi to authenticated;
grant update (kategori_id, jenis, jumlah, tanggal, catatan) on public.kk_transaksi to authenticated;
revoke execute on function public.kk_keluarga_saya(), public.kk_buat_keluarga(text,text), public.kk_gabung(text,text) from public, anon;
grant execute on function public.kk_keluarga_saya(), public.kk_buat_keluarga(text,text), public.kk_gabung(text,text) to authenticated;

commit;
