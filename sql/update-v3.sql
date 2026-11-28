-- SATU TUJUAN v3: jalankan SELURUH file ini di Supabase > SQL Editor (setelah setup.sql).
-- Data lama tidak dihapus. Aman dijalankan ulang.
begin;

create table if not exists public.kk_tabungan (
  id uuid primary key default gen_random_uuid(),
  keluarga_id uuid not null references public.kk_keluarga(id) on delete cascade,
  jenis text not null check (jenis in ('keluarga','anak')),
  pemilik text not null default '' check (char_length(pemilik) <= 40),
  arah text not null check (arah in ('setor','tarik')),
  jumlah bigint not null check (jumlah > 0),
  tanggal date not null,
  catatan text not null default '' check (char_length(catatan) <= 200),
  dibuat_oleh uuid default auth.uid() references auth.users(id) on delete set null,
  dibuat_pada timestamptz not null default now(),
  check (jenis = 'keluarga' or char_length(trim(pemilik)) > 0)
);
create index if not exists kk_tabungan_idx on public.kk_tabungan (keluarga_id, tanggal);
alter table public.kk_tabungan enable row level security;

drop policy if exists kk_lihat_tabungan on public.kk_tabungan;
drop policy if exists kk_tambah_tabungan on public.kk_tabungan;
drop policy if exists kk_ubah_tabungan on public.kk_tabungan;
drop policy if exists kk_hapus_tabungan on public.kk_tabungan;
create policy kk_lihat_tabungan on public.kk_tabungan for select to authenticated
  using (keluarga_id = public.kk_keluarga_saya());
create policy kk_tambah_tabungan on public.kk_tabungan for insert to authenticated
  with check (keluarga_id = public.kk_keluarga_saya() and dibuat_oleh = auth.uid());
create policy kk_ubah_tabungan on public.kk_tabungan for update to authenticated
  using (keluarga_id = public.kk_keluarga_saya())
  with check (keluarga_id = public.kk_keluarga_saya());
create policy kk_hapus_tabungan on public.kk_tabungan for delete to authenticated
  using (keluarga_id = public.kk_keluarga_saya());
revoke all on public.kk_tabungan from anon, authenticated;
grant select, insert, delete on public.kk_tabungan to authenticated;
grant update (pemilik, arah, jumlah, tanggal, catatan) on public.kk_tabungan to authenticated;

-- Pengguna tidak bisa lagi membuat atau bergabung sendiri
drop function if exists public.kk_buat_keluarga(text,text);
drop function if exists public.kk_gabung(text,text);

-- KHUSUS ADMIN (dijalankan dari SQL Editor): beri akses ke satu akun
create or replace function public.kk_daftarkan(email_akun text, nama_tampil text) returns text
language plpgsql set search_path = '' as $$
declare u uuid; k uuid; n int;
begin
  select id into u from auth.users where lower(email) = lower(trim(email_akun));
  if u is null then
    raise exception 'Email belum ada. Buat dulu di Authentication > Users > Add user';
  end if;
  if exists (select 1 from public.kk_anggota where user_id = u) then
    update public.kk_anggota set nama = trim(nama_tampil) where user_id = u;
    return 'Sudah terdaftar, nama diperbarui';
  end if;
  select count(*) into n from public.kk_keluarga;
  if n > 1 then
    raise exception 'Ada lebih dari satu keluarga di database. Hapus yang tidak dipakai dulu (lihat README)';
  end if;
  select id into k from public.kk_keluarga;
  if k is null then
    insert into public.kk_keluarga (nama) values ('Satu Tujuan') returning id into k;
    insert into public.kk_kategori (keluarga_id, jenis, nama)
    select k, v.jenis, v.nama from (values
      ('masuk','Gaji'),('masuk','Usaha'),('masuk','Lainnya'),
      ('keluar','Makan & Dapur'),('keluar','Transportasi'),('keluar','Listrik, Air & Internet'),
      ('keluar','Pendidikan'),('keluar','Kesehatan'),('keluar','Cicilan'),
      ('keluar','Hiburan'),('keluar','Lainnya')
    ) as v(jenis, nama);
  end if;
  insert into public.kk_anggota (user_id, keluarga_id, nama) values (u, k, trim(nama_tampil));
  return 'Berhasil didaftarkan';
end $$;
revoke execute on function public.kk_daftarkan(text,text) from public, anon, authenticated;

commit;
