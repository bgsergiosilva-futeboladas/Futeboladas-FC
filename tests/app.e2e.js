// Teste básico da app no browser (Playwright, Chromium), com dados fictícios (tests/mock-supa.js) em vez do Supabase.
// Correr: node tests/app.e2e.js   (precisa do pacote playwright: npm i -g playwright && npx playwright install chromium)
// Verifica: a app arranca sem erros de JavaScript, todas as páginas abrem, Início e Convocatória sem scroll vertical
// no telemóvel, nenhuma tabela com scroll horizontal e equipas «Coletes» / «S/ Coletes».
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = p === '/supa.js' ? path.join(__dirname, 'mock-supa.js') : path.join(RAIZ, p);
  if (!f.startsWith(RAIZ)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); r.end(b); });
});
const falhas = [], ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas.push(m); };

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  for (const [u, quem] of [['0', 'administrador'], ['5', 'jogador']]) {
    console.log(`Telemóvel, ${quem}:`);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT', serviceWorkers: 'block', reducedMotion: 'reduce' });
    const page = await ctx.newPage(), erros = [];
    await page.clock.setFixedTime(new Date('2026-12-15T19:00:00Z'));    // terça antes do jogo de 17 dez
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());   // sem internet (meteorologia, fontes)
    page.on('pageerror', e => erros.push(e.message));
    await page.goto(`${url}/?u=${u}#classificacao`);
    await page.waitForFunction(() => document.querySelectorAll('#nav a').length > 0 && !document.getElementById('note').textContent.includes('A carregar'));
    await page.waitForTimeout(2500);
    await page.evaluate(() => document.querySelectorAll('#novid').forEach(e => e.remove()));
    const paginas = await page.$$eval('#nav a', as => as.map(a => a.dataset.k));
    ok(paginas.length >= 5, `menu com ${paginas.length} páginas`);
    for (const v of paginas) {
      await page.evaluate(v => location.hash = v, v); await page.waitForTimeout(300);
      ok(await page.isVisible(`#v-${v}`), `página ${v} abre`);
      const tabelas = await page.$$eval(`#v-${v} table`, ts => ts.filter(t => t.offsetParent).map(t => { let e = t.parentElement; while (e && e !== document.body) { if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible') return false; e = e.parentElement; } return document.documentElement.scrollWidth <= innerWidth; }));
      ok(tabelas.every(Boolean), `página ${v}: nenhuma tabela com scroll horizontal`);
    }
    for (const [hash, prep, nome] of [['classificacao', null, 'Início'], ['convocatoria', 'jogo', 'Convocatória']]) {
      await page.evaluate(h => location.hash = h, hash); await page.waitForTimeout(300);
      if (prep) await page.evaluate(v => { const i = document.querySelector(`input[name=ctab][value=${v}]`); i && i.closest('label').click(); }, prep);
      await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
      const alto = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      ok(alto <= 1, `${nome} sem scroll vertical (sobra ${alto}px)`);
    }
    if (u === '0') {
      await page.evaluate(() => location.hash = 'equipas'); await page.waitForTimeout(800);
      const txt = await page.textContent('#v-equipas');
      ok(/Coletes/.test(txt) && /S\/ Coletes/.test(txt), 'Equipas com «Coletes» e «S/ Coletes»');
      ok(!/Equipa [12]\b/.test(txt), 'sem «Equipa 1/2»');
    }
    ok(erros.length === 0, 'sem erros de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo certo');
  process.exit(falhas.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
