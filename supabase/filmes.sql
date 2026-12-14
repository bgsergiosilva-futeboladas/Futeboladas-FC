-- =====================================================================
--  Futeboladas FC — «O filme da época»: vídeos MP4 para partilhar
--  Supabase → SQL Editor → colar → Run. Cria o bucket privado «filmes» e as regras.
--  Os ficheiros (<ano>/<1-5>.mp4) são gerados pelo admin na app (Gala › «Gerar os vídeos para partilhar»).
--  Ler: qualquer membro. Gravar/substituir: só os donos (admin).
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('filmes', 'filmes', false, 52428800, array['video/mp4'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = array['video/mp4'];

drop policy if exists "filmes: membros leem" on storage.objects;
create policy "filmes: membros leem" on storage.objects for select to authenticated
  using (bucket_id = 'filmes' and public.membro());

drop policy if exists "filmes: admin grava" on storage.objects;
create policy "filmes: admin grava" on storage.objects for insert to authenticated
  with check (bucket_id = 'filmes' and public.e_dono());

drop policy if exists "filmes: admin substitui" on storage.objects;
create policy "filmes: admin substitui" on storage.objects for update to authenticated
  using (bucket_id = 'filmes' and public.e_dono())
  with check (bucket_id = 'filmes' and public.e_dono());
