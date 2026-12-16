-- Futeboladas FC — equipas automáticas do apontador: substitutos com memória (dez 2026)
-- Igual a equipas-aprende.sql, mas um substituto com nome:
--   * se o admin não lhe deu skill neste jogo, usa o último que lhe deu (mesmo nome, sem contar maiúsculas);
--   * soma o ajuste aprendido guardado em config/skills.aj com a chave «Substituto · Nome», como os jogadores do plantel.
-- Sem substitutos repetidos o resultado é exatamente o mesmo de antes.
create or replace function public.equipas_auto(p_data text, p_lista jsonb, p_pares jsonb, p_cap jsonb, p_pub jsonb default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  sk jsonb := coalesce((select data from docs where col = 'config' and id = 'skills'), '{}'::jsonb);
  n int := jsonb_array_length(p_lista); h int;
  v int[]; vt int[]; nm text[]; idt text[]; isreal boolean[]; was int[]; e jsonb;
  tot int := 0; cnt int := 0; avg0 int; avg1 int; t int := 0; tq int := 0; hh int := 0; ll int := 0;
  m int; i int; j int; c int; s int; q int; hi int; lo int; best int := 1000000; r numeric; aj numeric; sb numeric;
  av int[]; bv int[]; ma int; mb int; mv int; fl boolean; xx int; d int;
  cand jsonb := '[]'::jsonb; res jsonb := '[]'::jsonb; o record; a jsonb; b jsonb; cap int; side int;
begin
  if not (public.tem_papel('admin') or public.tem_papel('apontador')) then
    raise exception 'Sem permissão para fazer equipas';
  end if;
  if n <> 14 then raise exception 'São precisos 14 lugares'; end if;
  h := n / 2;
  v := array_fill(null::int, array[n]); vt := array_fill(null::int, array[n]); nm := array_fill(null::text, array[n]); idt := array_fill(null::text, array[n]);
  isreal := array_fill(false, array[n]); was := array_fill(0, array[n]);
  for i in 1..n loop
    e := p_lista->(i-1); nm[i] := e->>'nome';
    idt[i] := case when e->>'sub' is not null then 'Substituto · ' || (e->>'sub') else nm[i] end;
    if nm[i] <> 'Substituto' then
      aj := coalesce((sk->'aj'->>nm[i])::numeric, 0); if abs(aj) > 1 then aj := 0; end if;
      v[i] := round((coalesce((sk->'jog'->>nm[i])::numeric, 3) + aj) * 10); isreal[i] := true; tot := tot + v[i]; cnt := cnt + 1;
    end if;
  end loop;
  avg0 := case when cnt > 0 then round(tot::numeric / cnt / 10) * 10 else 30 end;
  for i in 1..n loop
    e := p_lista->(i-1);
    if not isreal[i] and e->>'sub' is not null then
      sb := coalesce((sk->'subs'->>(p_data || '|' || (e->>'sub')))::numeric,
        (select x.value::numeric from jsonb_each_text(coalesce(sk->'subs', '{}'::jsonb)) x
          where lower(btrim(split_part(x.key, '|', 2))) = lower(btrim(e->>'sub')) and split_part(x.key, '|', 1) <= p_data
          order by split_part(x.key, '|', 1) desc limit 1));
      if sb is null then v[i] := avg0;
      else
        aj := coalesce((select x.value::numeric from jsonb_each_text(coalesce(sk->'aj', '{}'::jsonb)) x
          where lower(x.key) = lower('Substituto · ' || btrim(e->>'sub')) limit 1), 0);
        if abs(aj) > 1 then aj := 0; end if;
        v[i] := round((sb + aj) * 10);
      end if;
      tot := tot + v[i]; cnt := cnt + 1;
    end if;
  end loop;
  avg1 := case when cnt > 0 then round(tot::numeric / cnt / 10) * 10 else 30 end;
  for i in 1..n loop
    if v[i] is null then v[i] := avg1; end if;
    vt[i] := round(v[i] / 10.0);  -- escalão pelo skill arredondado
    t := t + v[i]; tq := tq + v[i]*v[i];
    if vt[i] >= 4 then hh := hh + 1; end if; if vt[i] <= 2 then ll := ll + 1; end if;
    if p_pub is not null and idt[i] <> 'Substituto' then
      if coalesce(p_pub->'a','[]') ? idt[i] then was[i] := 1; elsif coalesce(p_pub->'b','[]') ? idt[i] then was[i] := -1; end if;
    end if;
  end loop;
  -- 1) diferença mínima de overall
  m := 1;
  while m < (1 << n) loop
    c := 0; s := 0;
    for i in 1..n loop if (m >> (i-1)) & 1 = 1 then c := c + 1; s := s + v[i]; end if; end loop;
    if c = h and abs(2*s - t) < best then best := abs(2*s - t); end if;
    m := m + 2;
  end loop;
  -- 2) até 0,3 acima da diferença mínima: melhores/fracos repartidos, extremos parecidos, menos mudanças, duplas a rodar
  m := 1;
  while m < (1 << n) loop
    c := 0; s := 0; q := 0; hi := 0; lo := 0; av := '{}'; bv := '{}'; ma := 0; mb := 0;
    for i in 1..n loop
      if (m >> (i-1)) & 1 = 1 then
        c := c + 1; s := s + v[i]; q := q + v[i]*v[i]; av := av || vt[i];
        if vt[i] >= 4 then hi := hi + 1; end if; if vt[i] <= 2 then lo := lo + 1; end if;
        if was[i] = 1 then mb := mb + 1; elsif was[i] = -1 then ma := ma + 1; end if;
      else
        bv := bv || vt[i];
        if was[i] = 1 then ma := ma + 1; elsif was[i] = -1 then mb := mb + 1; end if;
      end if;
    end loop;
    d := abs(2*s - t);
    if c = h and d <= best + 3 then
      select array_agg(x order by x desc) into av from unnest(av) x;
      select array_agg(x order by x desc) into bv from unnest(bv) x;
      xx := abs(av[1]-bv[1]) + abs(av[2]-bv[2]) + abs(av[h]-bv[h]);
      mv := least(ma, mb); fl := mb < ma;
      r := 0;
      for i in 1..n loop for j in i+1..n loop
        if ((m >> (i-1)) & 1) = ((m >> (j-1)) & 1) and isreal[i] and isreal[j] then
          r := r + coalesce((p_pares->>(case when nm[i] collate "C" < nm[j] collate "C" then nm[i] || '|' || nm[j] else nm[j] || '|' || nm[i] end))::numeric, 0);
        end if;
      end loop; end loop;
      cand := cand || jsonb_build_object('m', m, 'd', d, 't', abs(2*hi-hh) + abs(2*lo-ll), 'x', xx, 'mv', mv, 'fl', fl, 'r', r, 'q', abs(2*q - tq));
    end if;
    m := m + 2;
  end loop;
  for o in select (x->>'m')::int as mm, (x->>'mv')::int as mv, (x->>'fl')::boolean as fl from jsonb_array_elements(cand) x
           order by (x->>'t')::int, (x->>'x')::int, (x->>'mv')::int, (x->>'r')::numeric, (x->>'d')::int, (x->>'q')::int, (x->>'m')::int limit 6 loop
    a := '[]'::jsonb; b := '[]'::jsonb;
    for c in 0..1 loop
      side := case when o.fl then c else 1 - c end;
      cap := null;
      for i in 1..n loop
        if ((o.mm >> (i-1)) & 1) = side and isreal[i] and (cap is null
           or coalesce((p_cap->>nm[i])::int,0) < coalesce((p_cap->>nm[cap])::int,0)
           or (coalesce((p_cap->>nm[i])::int,0) = coalesce((p_cap->>nm[cap])::int,0) and v[i] > v[cap])) then cap := i; end if;
      end loop;
      for i in 1..n loop
        if ((o.mm >> (i-1)) & 1) = side and i is distinct from cap then
          if c = 0 then a := a || to_jsonb(i-1); else b := b || to_jsonb(i-1); end if;
        end if;
      end loop;
      if cap is not null then
        if c = 0 then a := to_jsonb(cap-1) || a; else b := to_jsonb(cap-1) || b; end if;
      end if;
    end loop;
    res := res || jsonb_build_object('a', a, 'b', b, 'mv', o.mv);
  end loop;
  return res;
end $$;
revoke execute on function public.equipas_auto(text, jsonb, jsonb, jsonb, jsonb) from anon;
grant execute on function public.equipas_auto(text, jsonb, jsonb, jsonb, jsonb) to authenticated;
