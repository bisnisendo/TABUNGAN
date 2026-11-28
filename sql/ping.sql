-- Opsional: dipakai Google Apps Script (gas/Code.gs). Hanya mengembalikan jam server.
create or replace function public.kk_ping() returns timestamptz
language sql stable set search_path = '' as $$ select now() $$;
grant execute on function public.kk_ping() to anon, authenticated;
