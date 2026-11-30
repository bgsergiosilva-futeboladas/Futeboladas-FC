-- Futeboladas FC — cópias de segurança automáticas (semanais, guarda as 8 últimas)
-- Ficam no esquema "backup", que NÃO está exposto pela API: só se veem no painel do Supabase (SQL).
--
-- Ver as cópias:      select feito, tabela, count(*) from backup.copias group by 1,2 order by 1 desc;
-- Fazer uma já:       select backup.fazer_copia();
-- Repor UM documento (ex.: um jogo apagado por engano), a partir da cópia mais recente que o tenha:
--   insert into public.docs(col,id,data)
--   select col,id,data from backup.copias where tabela='docs' and col='jogos' and id='g20261126'
--   order by feito desc limit 1
--   on conflict (col,id) do update set data=excluded.data;

create schema if not exists backup;
revoke all on schema backup from public, anon, authenticated;

create table if not exists backup.copias (
  feito  timestamptz not null,
  tabela text not null,
  col    text,
  id     text,
  data   jsonb not null
);
create index if not exists copias_feito on backup.copias (feito desc);
revoke all on backup.copias from public, anon, authenticated;

create or replace function backup.fazer_copia() returns text
language plpgsql security definer set search_path = '' as $$
declare agora timestamptz := now(); n int;
begin
  insert into backup.copias(feito, tabela, col, id, data)
    select agora, 'docs', d.col, d.id, d.data from public.docs d;
  get diagnostics n = row_count;
  insert into backup.copias(feito, tabela, col, id, data)
    select agora, 'registo_pagamentos', null, null, to_jsonb(r) from public.registo_pagamentos r;
  -- guarda só as 8 cópias mais recentes
  delete from backup.copias where feito < (
    select min(f) from (select distinct feito f from backup.copias order by f desc limit 8) x);
  return 'cópia ' || agora || ': ' || n || ' documentos';
end $$;
revoke all on function backup.fazer_copia() from public, anon, authenticated;

-- todas as segundas às 04:17 (UTC)
select cron.unschedule('futeboladas-backup') where exists (select 1 from cron.job where jobname = 'futeboladas-backup');
select cron.schedule('futeboladas-backup', '17 4 * * 1', 'select backup.fazer_copia()');
