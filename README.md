# Futeboladas FC — app

Classificação, convocatória, equipas, MVP, quotas e caixa das Futeboladas FC (futebol 7 em Palmeira).
Versão 1.0 · Feito por Sérgio Silva · © 2026 Todos os direitos reservados.

## Como está feita
- Site estático (sem compilação): `index.html` (o HTML da app), `css/app.css` (estilos), `supa.js` (contas e dados), `config.js` (ligação), `assets/`.
- `js/`: o código da app, um ficheiro por área, carregados por esta ordem no fim do `index.html`:
  `motor.js` (pontos, classificação, prémios, MVP, quotas e equipas equilibradas; sem DOM), `versao.js` (APPVER e BUILD),
  `nucleo.js` (utilitários, papéis, navegação), depois `classificacao`, `jogos`, `convocatoria`, `equipas`, `quotas`, `jogador`, `cronica`,
  `partilhar`, `dezembro`, `fama`, `inicio`, `interface`, `notificacoes`, `mvp`, `jogadores`, `quiz` e por fim `arranque.js` (lê os dados e desenha tudo).
  São scripts normais (não módulos): partilham as mesmas variáveis globais, por isso a ordem importa e não pode haver dois nomes iguais.
- `publicar.sh`: sobe a versão e muda o `?v=…` dos CSS/JS no `index.html` (os telemóveis buscam logo os ficheiros novos).
- `tests/`: `node --test tests/*.test.js` (motor) e `node tests/app.e2e.js` (app no Chromium com dados fictícios; precisa do Playwright). Não vão para o Vercel (`.vercelignore`).
- Dados e contas no **Supabase**: tabela `docs` (documentos JSON por coleção) e `perfis`; regras de acesso (RLS) em `supabase/schema.sql`.
- Publicado no **Vercel** a partir deste repositório: cada alteração no `main` fica online em menos de um minuto.

## Instalar do zero
1. Supabase → SQL Editor → correr `supabase/schema.sql`.
2. Supabase → Authentication → URL Configuration → *Site URL* = endereço do Vercel.
3. Supabase → Authentication → Users → *Add user* (o administrador) e depois no SQL Editor:
   `insert into public.donos(user_id) select id from auth.users where email = 'O_TEU_EMAIL';`
4. `config.js`: colar o *Project URL* e a chave *anon public* (Supabase → Project Settings → API).
5. Vercel → Add New → Project → importar este repositório → Deploy (sem configurações extra).

## Perfis
Administrador (tudo), Tesoureiro (quotas e caixa), Apontador (equipas e jogos, com aprovação), Jogador.
Novas pessoas entram só por link de convite criado em Jogadores → Acessos e ficam à espera de aprovação.
Marcar um jogador como "Saiu" retira-lhe o acesso.
