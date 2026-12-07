-- =====================================================================
--  Futeboladas FC — brincadeiras de dezembro (Amigo secreto e Gala)
--  Supabase → SQL Editor → colar → Run. Só cria/atualiza uma função; não mexe em dados.
--
--  As escolhas de cada jogador ficam no SEU documento privado mvpvotos/<conta>
--  (o mesmo do voto MVP, que só o próprio lê), na chave natal.<ano>:
--    { "prendas": [ { "para": "Nome", "p": "luvas" }, … até 3 ],
--      "gala":    { "bancada": "Nome", "mergulho": "Nome", … } }
--  Antes da revelação esta função só diz QUANTOS já participaram.
--  Amigo secreto: revelado a 24 de dezembro às 21:00 (Lisboa).
--  Gala: revelada a 31 de dezembro às 21:00 (Lisboa); devolve só totais por nome, nunca quem votou.
-- =====================================================================
create or replace function public.natal_resultados(ano int) returns jsonb
language sql stable security definer set search_path = public as $$
  with lim as (
    select (make_timestamp(ano, 12, 24, 21, 0, 0) at time zone 'Europe/Lisbon') as tp,
           (make_timestamp(ano, 12, 31, 21, 0, 0) at time zone 'Europe/Lisbon') as tg),
  plantel as (
    select r->>'nome' as nome
    from docs d, jsonb_array_elements(coalesce(d.data->'roster', '[]'::jsonb)) r
    where d.col = 'config' and d.id = 'plantel'),
  n as (
    select d.data->>'jogador' as de, d.data->'natal'->(ano::text) as x
    from docs d
    where d.col = 'mvpvotos' and jsonb_typeof(d.data->'natal'->(ano::text)) = 'object'
      and d.data->>'jogador' in (select nome from plantel)),
  pr as (
    select n.de, t.e->>'para' as para, t.e->>'p' as p
    from n cross join lateral jsonb_array_elements(
           case when jsonb_typeof(n.x->'prendas') = 'array' then n.x->'prendas' else '[]'::jsonb end
         ) with ordinality as t(e, i)
    where t.i <= 3 and jsonb_typeof(t.e) = 'object'
      and t.e->>'para' in (select nome from plantel) and t.e->>'para' <> n.de
      and coalesce(t.e->>'p', '') ~ '^[a-z0-9]{1,20}$'),
  ga as (
    select n.de, g.key as cat, g.value #>> '{}' as nome
    from n cross join lateral jsonb_each(
           case when jsonb_typeof(n.x->'gala') = 'object' then n.x->'gala' else '{}'::jsonb end) g
    where g.key ~ '^[a-z0-9]{1,20}$' and jsonb_typeof(g.value) = 'string'
      and g.value #>> '{}' in (select nome from plantel) and g.value #>> '{}' <> n.de)
  select case when not public.membro() then null else jsonb_build_object(
    'nPrendas', (select count(distinct de) from pr),
    'nGala', (select count(distinct de) from ga),
    'prendas', case when now() >= lim.tp then
        (select coalesce(jsonb_agg(jsonb_build_object('de', de, 'para', para, 'p', p) order by para, de, p), '[]'::jsonb) from pr) end,
    'gala', case when now() >= lim.tg then
        (select coalesce(jsonb_agg(jsonb_build_object('cat', cat, 'nome', nome, 'v', v) order by cat, v desc, nome), '[]'::jsonb)
         from (select cat, nome, count(*)::int as v from ga group by cat, nome) s) end) end
  from lim
$$;
revoke all on function public.natal_resultados(int) from public, anon;
grant execute on function public.natal_resultados(int) to authenticated;
