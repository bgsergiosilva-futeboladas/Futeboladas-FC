/* Futeboladas FC — «O filme da época» (Prendas + Gala).
   5 filmes verticais (1080×1920, ~45 s) desenhados em canvas com os dados reais.
   Reel.play(canvas, v, D, audio) toca; Reel.cues(v, D) dá as deixas para a banda sonora.
   Tudo é determinístico: frame(t) desenha o instante t, por isso o mesmo código serve para ver e para gravar. */
(function () {
'use strict';
const W = 540, H = 960;
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, pr = (t, a, d) => cl((t - a) / d);
const eo = t => 1 - Math.pow(1 - t, 3), eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eb = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2) };
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }
const GOLD = '#c9a04a', GOLD2 = '#e8c870', RED = '#b3141b', CREAM = '#f6efe2', INK = '#1d1214';
const EMO = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji'";
const SANS = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const FA = s => `${s}px Anton, Impact, 'Arial Narrow', ${EMO}, sans-serif`;
const FI = (s, w = 600, it = false) => `${it ? 'italic ' : ''}${w} ${s}px ${SANS}, ${EMO}`;
const FB = s => `italic 600 ${s}px Bitter, Georgia, serif, ${EMO}`;
const FE = s => `${s}px ${EMO}, sans-serif`;
const MC = document.createElement('canvas').getContext('2d');

/* ---------- nós ---------- */
class N { constructor(box, paint) { this.b = box; this.p = paint; this.o = 1; this.tx = 0; this.ty = 0; this.s = 1; this.r = 0 } }
function drawN(x, n) {
  if (n.o <= .002 || n.s <= .002) return;
  x.save(); x.globalAlpha *= Math.min(1, n.o);
  const [bx, by, bw, bh] = n.b, cx = bx + bw / 2, cy = by + bh / 2;
  x.translate(cx + n.tx, cy + n.ty); if (n.r) x.rotate(n.r * Math.PI / 180); if (n.s !== 1) x.scale(n.s, n.s); x.translate(-cx, -cy);
  n.p(x, n); x.restore();
}
const st = (n, o, X = 0, Y = 0, s = 1, r = 0) => { n.o = o; n.tx = X; n.ty = Y; n.s = s; n.r = r };
const up = (n, t, a, d = .5, dy = 40) => { const k = eo(pr(t, a, d)); st(n, k, 0, (1 - k) * dy) };
const fade = (n, t, a, d = .4) => { n.o = eo(pr(t, a, d)) };
const pop = (n, t, a, d = .5) => { const k = pr(t, a, d); st(n, cl(k * 3), 0, 0, k > 0 ? Math.max(.002, eb(k)) : .002) };
const zoomIn = (n, t, a, d = .5, from = 1.6) => { const k = eo(pr(t, a, d)); st(n, k, 0, 0, from + (1 - from) * k) };
const typed = (n, t, a, cps = 40) => { n.txt = n.full.slice(0, Math.max(0, Math.floor((t - a) * cps))); n.o = t >= a ? 1 : 0 };
const count = (n, v, t, a, d = 1.2) => { n.txt = String(Math.round(v * eo(pr(t, a, d)))) };

/* texto: *palavra* fica na cor de destaque; \n parte linhas; quebra automática pela largura */
function wrap(font, txt, w) {
  MC.font = font; const out = [];
  for (const par of String(txt).split('\n')) {
    let l = '';
    for (const wd of par.split(' ')) { const tt = l ? l + ' ' + wd : wd; if (l && MC.measureText(tt.replace(/\*/g, '')).width > w) { out.push(l); l = wd } else l = tt }
    out.push(l);
  }
  return out;
}
function T(txt, o = {}) {
  const f = o.f || 'i', size = o.size || 20, up_ = f === 'a';
  const font = f === 'a' ? FA(size) : f === 'b' ? FB(size) : f === 'e' ? FE(size) : FI(size, o.w || 600, o.it);
  const x0 = o.x ?? 0, w = o.wd ?? (W - 2 * x0), lh = (o.lh || (f === 'a' ? 1.05 : 1.3)) * size, align = o.align || 'center';
  const prep = s => up_ ? String(s).toLocaleUpperCase('pt-PT') : String(s);
  let fit = size;
  if (o.fit) { MC.font = font; const mw = Math.max(...prep(txt).split('\n').map(s => MC.measureText(s.replace(/\*/g, '')).width)); if (mw > w) fit = Math.floor(size * w / mw) }
  const fnt = fit === size ? font : font.replace(size + 'px', fit + 'px');
  const lines0 = o.fit ? prep(txt).split('\n') : wrap(fnt, prep(txt), w);
  const hh = Math.max(1, lines0.length) * (fit === size ? lh : lh * fit / size);
  const n = new N([x0, o.y || 0, w, hh], (x, n) => {
    const lines = n.txt === n.full ? lines0 : (o.fit ? prep(n.txt).split('\n') : wrap(fnt, prep(n.txt), w));
    x.font = fnt; x.textBaseline = 'alphabetic';
    if (o.shadow) { x.shadowColor = o.shadow; x.shadowBlur = 24 }
    if (o.ls && 'letterSpacing' in x) x.letterSpacing = o.ls + 'px';
    const L = fit === size ? lh : lh * fit / size;
    lines.forEach((ln, i) => {
      const segs = ln.split('*'), ws = segs.map(s => x.measureText(s).width), tw = ws.reduce((a, b) => a + b, 0);
      let cx = align === 'center' ? x0 + (w - tw) / 2 : align === 'right' ? x0 + w - tw : x0;
      const by = (o.y || 0) + i * L + L * .5 + fit * .36;
      segs.forEach((s, j) => { x.fillStyle = j % 2 ? (o.acc || GOLD) : (o.c || '#fff'); x.fillText(s, cx, by); cx += ws[j] });
    });
    if (o.ls && 'letterSpacing' in x) x.letterSpacing = '0px';
  });
  n.full = n.txt = String(txt); n.h = hh; return n;
}
function rr(x, X, Y, w, h, r) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else { x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath() } }
function R(X, Y, w, h, o = {}) {
  const n = new N([X, Y, w, h], (x, n) => { rr(x, X, Y, w, h, o.r || 0); if (n.fill) { x.fillStyle = n.fill; x.fill() } if (n.stroke) { x.strokeStyle = n.stroke; x.lineWidth = o.lw || 1.5; x.stroke() } if (o.extra) o.extra(x) });
  n.fill = o.fill; n.stroke = o.stroke; return n;
}
function G(box, kids, under) { return new N(box, x => { if (under) under(x); for (const k of kids) drawN(x, k) }) }
function IMG(im, X, Y, w, h, round) { return new N([X, Y, w, h], x => { if (!im) return; x.save(); if (round) { x.beginPath(); x.arc(X + w / 2, Y + h / 2, w / 2, 0, 7); x.clip() } x.drawImage(im, X, Y, w, h); x.restore() }) }
function P(box, paint) { return new N(box, paint) }

/* ---------- fundos e efeitos ---------- */
function radial(x, cx, cy, rad, stops) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); stops.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, W, H) }
const BG = {
  xmas: x => radial(x, 270, 0, 1000, [[0, '#1b6b47'], [.42, '#0f4630'], [1, '#08241a']]),
  dark: x => radial(x, 270, 290, 820, [[0, '#3a0a0e'], [.55, '#1a0709'], [1, '#0a0405']]),
  cream: x => radial(x, 270, 0, 1050, [[0, '#fffaf0'], [.6, '#f6efe2'], [1, '#eadfca']]),
  black: x => { x.fillStyle = '#000'; x.fillRect(0, 0, W, H) }
};
const xmasBars = x => { x.fillStyle = RED; x.fillRect(0, 0, W, 8); x.fillRect(0, H - 8, W, 8) };
const PAL = [GOLD, GOLD2, RED, CREAM, '#ffffff', '#1f8a5b'];
function confetti(X, dt, seed, ox = 270, oy = 430, n = 150) {
  if (dt < 0 || dt > 4.5) return; const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - .5) * Math.PI * 1.5, sp = 260 + r() * 700, k = 2.2;
    const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp, e = 1 - Math.exp(-k * dt);
    const x = ox + vx / k * e, y = oy + vy / k * e + (60 + r() * 80) * dt * dt * .9 + 40 * dt;
    const w = 5 + r() * 7, hh = 3 + r() * 4, rot = r() * 6 + dt * (r() * 10 - 5), flip = Math.cos(dt * (4 + r() * 8) + r() * 6);
    X.save(); X.globalAlpha = cl((4.5 - dt) / 1.2); X.translate(x, y); X.rotate(rot); X.scale(1, flip);
    X.fillStyle = PAL[Math.floor(r() * PAL.length)]; X.fillRect(-w / 2, -hh / 2, w, hh); X.restore();
  }
}
function snow(X, T, n = 70, alpha = .55) {
  const r = rng(7); X.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const x0 = r() * W, y0 = r() * 980, sp = 18 + r() * 45, sz = .8 + r() * 2.6, ph = r() * 6, al = .3 + r() * .7;
    const y = ((y0 + sp * T) % 990) - 15, x = x0 + Math.sin(T * .7 + ph) * 14;
    X.globalAlpha = alpha * al; X.beginPath(); X.arc(x, y, sz, 0, 7); X.fill();
  }
  X.globalAlpha = 1;
}
function sparkles(X, T, n = 40, alpha = .6) {
  const r = rng(11); X.fillStyle = GOLD2;
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, ph = r() * 6, f = 1 + r() * 2, sz = .6 + r() * 1.8; X.globalAlpha = alpha * Math.max(0, Math.sin(T * f + ph)); X.beginPath(); X.arc(x, y, sz, 0, 7); X.fill() }
  X.globalAlpha = 1;
}
function grain(X, T, alpha = .07) { const r = rng(Math.floor(T * 30) + 1); X.fillStyle = '#fff'; for (let i = 0; i < 400; i++) { X.globalAlpha = alpha * r(); X.fillRect(r() * W, r() * H, 1, 1) } X.globalAlpha = 1 }

/* ---------- motor de cenas ---------- */
function Film() {
  const S = []; let cur = null;
  const f = {
    S, fx: [], bg: '#000', over: null,
    scene(d, bg, build, draw, opt = {}) { const s = { d, bg, nodes: [], opt, cues: opt.cues || [] }; cur = s; s.r = build(n => (s.nodes.push(n), n)) || {}; s.f = draw; s.post = opt.post; S.push(s); cur = null },
    done() { let t = 0; for (const s of S) { s.t0 = t; t += s.d } f.T = t; f.segs = S.map(s => [s.t0, s.d]); return f },
    cues() { const c = []; for (const s of S) for (const [ct, ty] of s.cues) c.push([+(s.t0 + ct).toFixed(3), ty]); return c },
    frame(x, T) {
      x.save(); x.fillStyle = f.bg; x.fillRect(0, 0, W, H);
      const s = S.find((s, i) => T >= s.t0 && (T < s.t0 + s.d || i === S.length - 1));
      if (s) {
        const lt = T - s.t0; x.save(); x.globalAlpha = s.opt.nofade ? 1 : eo(pr(lt, 0, .25));
        if (BG[s.bg]) BG[s.bg](x); else if (typeof s.bg === 'function') s.bg(x, lt);
        s.f(lt, s.r, T, x); for (const n of s.nodes) drawN(x, n);
        if (s.bg === 'xmas') xmasBars(x);
        if (s.post) s.post(x, lt, s.r, T);
        x.restore();
      }
      if (f.over) f.over(x, T);
      x.restore();
    }
  };
  return f;
}
function storyBars(f, img, label) {
  f.over = (x, T) => {
    const g = x.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 90);
    const n = f.segs.length, gap = 4, bw = (W - 28 - gap * (n - 1)) / n;
    f.segs.forEach(([a, d], i) => { const X = 14 + i * (bw + gap); rr(x, X, 16, bw, 3.5, 2); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill(); const k = cl((T - a) / d); if (k > 0) { rr(x, X, 16, bw * k, 3.5, 2); x.fillStyle = '#fff'; x.fill() } });
    if (img) { x.save(); x.beginPath(); x.arc(31, 45, 15, 0, 7); x.clip(); x.drawImage(img, 16, 30, 30, 30); x.restore() }
    x.font = FI(13.5, 700); x.fillStyle = '#fff'; x.fillText('futeboladas.fc', 54, 50); const w = x.measureText('futeboladas.fc').width;
    x.font = FI(13.5, 500); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText(label, 60 + w, 50);
  };
}

/* ---------- peças comuns ---------- */
const CR = {
  bancada: 'A bola ainda não aterrou. Suspeita-se que esteja em Espanha.', mergulho: 'Cai com estilo e levanta-se com a falta marcada.',
  mister: 'Dá mais instruções do que toques na bola.', finta: 'Fintou três. Perdeu a bola no quarto.',
  muralha: 'Por ali não passava ninguém. Às vezes nem os colegas.', desculpa: 'A bola, o piso, as botas, a lua. Nunca é culpa sua.',
  golo: 'Ainda hoje se fala dele no grupo. Sobretudo quem o marcou.', fairplay: 'Joga duro, mas sempre a sorrir.'
};
const THANKS = {
  title: 'Obrigado, malta.',
  lines: ['Por chegarem às 21h07 e jurarem que eram 21h00.', 'Pelos remates que ainda andam em órbita.', 'Pelas desculpas criativas e pelos coletes por lavar.', 'Pelas discussões sobre quem tinha razão. (Ninguém.)'],
  sincere: 'A sério: obrigado por todas as quintas. O melhor deste jogo são vocês.'
};
function hdr(A, D, l1, l2) {
  return A(G([36, 74, 300, 64], [IMG(D.logo, 36, 74, 64, 64, true), T(l1, { x: 114, y: 80, wd: 400, size: 17, w: 700, c: GOLD, align: 'left', lh: 1.2 }), T(l2, { x: 114, y: 104, wd: 400, size: 18, w: 700, align: 'left', lh: 1.2 })]));
}
function thanks(f, D, style, d = 6.5, cues = [[0, 'swish']]) {
  const bg = { xmas: 'xmas', dark: 'dark', cream: 'cream', trailer: 'black' }[style], acc = style === 'cream' ? RED : GOLD, c = style === 'cream' ? INK : '#fff';
  f.scene(d, bg, A => {
    const r = {};
    r.t = A(T(THANKS.title, { f: 'a', y: 150, size: 66, c: acc }));
    r.l = THANKS.lines.map((s, i) => { const tx = T(s, { x: 60, wd: 436, y: 265 + i * 74, size: 21, w: 600, align: 'left', c }); return A(G([44, 265 + i * 74, 450, tx.h], [P([44, 0, 3, 0], x => { x.fillStyle = acc; x.fillRect(44, 265 + i * 74, 3, tx.h) }), tx])) });
    r.s = A(T(THANKS.sincere, { f: 'b', x: 40, y: 600, size: 27, lh: 1.35, c }));
    r.h = A(T('❤️ *Até quinta.*', { f: 'a', y: 745, size: 44, acc, c }));
    r.g = A(T('Futeboladas FC · desde 2021', { y: 812, size: 15, w: 500, c }));
    return r;
  }, (t, r, T_, x) => {
    zoomIn(r.t, t, .1, .5, 1.4); r.l.forEach((e, i) => up(e, t, .7 + i * .55, .45, 25)); up(r.s, t, 3.2, .7, 20); pop(r.h, t, 4.6, .5); fade(r.g, t, 5, .5); r.g.o *= .7;
  }, { cues: cues.concat([[4.6, 'pop']]), post: (x, t, r, T_) => { if (style === 'xmas') snow(x, t + 40, 50, .5); if (style !== 'cream') sparkles(x, t, 30, .5) } });
}
function giftCard(g, X, Y, w, o = {}) {
  const tw = w - 40 - 86, kids = [];
  const t1 = T('PARA ' + g.para.toUpperCase(), { x: X + 106, y: 0, wd: tw, size: 13, w: 700, c: GOLD, align: 'left' });
  const t2 = T(g.n, { x: X + 106, y: 0, wd: tw, size: o.big ? 26 : 23, w: 700, align: 'left', lh: 1.15 });
  const t3 = T('«' + g.m + '»', { x: X + 106, y: 0, wd: tw, size: o.big ? 17 : 15.5, w: 500, it: true, align: 'left', c: 'rgba(255,255,255,.88)' });
  const t4 = T('Oferta de ' + g.de, { x: X + 106, y: 0, wd: tw, size: 15, w: 700, c: GOLD, align: 'left' });
  const hh = t1.h + t2.h + t3.h + t4.h + 12, ch = Math.max(hh + 36, 120); let y = Y + (ch - hh) / 2;
  for (const [tx, gap] of [[t1, 0], [t2, 2], [t3, 4], [t4, 6]]) { y += gap; tx.b[1] += y; tx.b = [tx.b[0], y, tx.b[2], tx.h]; const yy = y; const p0 = tx.p; tx.p = (x, n) => { x.save(); x.translate(0, yy); p0(x, n); x.restore() }; y += tx.h }
  const card = R(X, Y, w, ch, { r: 20, fill: 'rgba(255,255,255,.08)' });
  const em = T(g.e, { f: 'e', x: X + 16, wd: 80, y: Y + ch / 2 - 34, size: 56 });
  const n = G([X, Y, w, ch], [card, em, t1, t2, t3, t4]); n.h = ch; return n;
}

/* ---------- 1. Stories ---------- */
function v1(D) {
  const f = Film(); f.bg = '#0b2a1d'; const S = D.stats;
  f.scene(3.5, 'xmas', A => ({ l: A(IMG(D.logo, 190, 170, 160, 160, true)), a: A(T('FUTEBOLADAS FC', { y: 370, size: 18, w: 700, c: GOLD, ls: 4 })), b: A(T('A época\n*' + D.Y + '*', { f: 'a', y: 410, size: 84 })), c: A(T('Números · Prendas · Gala', { y: 620, size: 20, c: 'rgba(255,255,255,.85)' })) }),
    (t, r) => { pop(r.l, t, .1, .6); fade(r.a, t, .5); zoomIn(r.b, t, .7, .5, 1.5); up(r.c, t, 1.3) }, { cues: [[0, 'swish'], [.7, 'boom']], post: (x, t) => snow(x, t, 60, .45) });
  f.scene(4.5, 'dark', A => {
    const r = {}; r.h = A(T('Em números', { f: 'a', y: 120, size: 54, c: GOLD }));
    const tile = (y, v, lab) => { const n = T('0', { f: 'a', x: 70, y: y + 20, size: 72, align: 'left' }); const g = A(G([44, y, 452, 150], [R(44, y, 452, 150, { r: 22, fill: 'rgba(255,255,255,.07)' }), n, T(lab, { x: 70, y: y + 105, size: 18, align: 'left', c: 'rgba(255,255,255,.8)' })])); g.n = n; g.v = v; return g };
    r.a = tile(230, S.quintas, 'quintas à noite em Palmeira'); r.b = tile(405, S.jog, 'jogadores diferentes em campo');
    r.c = A(G([44, 580, 452, 180], [R(44, 580, 452, 180, { r: 22, fill: 'rgba(255,255,255,.07)' }),
      T(String(S.col), { f: 'a', x: 50, wd: 150, y: 605, size: 66, c: '#ff5a5f' }), T('Coletes', { x: 50, wd: 150, y: 690, size: 17, w: 700 }),
      T(String(S.emp), { f: 'a', x: 195, wd: 150, y: 625, size: 40, c: 'rgba(255,255,255,.6)' }), T('empates', { x: 195, wd: 150, y: 690, size: 16, w: 500, c: 'rgba(255,255,255,.6)' }),
      T(String(S.scol), { f: 'a', x: 340, wd: 150, y: 605, size: 66 }), T('S/ Coletes', { x: 340, wd: 150, y: 690, size: 17, w: 700 })]));
    return r;
  }, (t, r) => { up(r.h, t, 0); up(r.a, t, .3); count(r.a.n, r.a.v, t, .4); up(r.b, t, .8); count(r.b.n, r.b.v, t, .9, 1.4); up(r.c, t, 1.4) }, { cues: [[0, 'swish'], [.4, 'tick'], [.9, 'tick'], [1.4, 'tick']] });
  f.scene(3.5, 'dark', A => ({ a: A(T('MVP DA ÉPOCA', { y: 230, size: 20, w: 700, c: GOLD, ls: 5 })), e: A(T('👑', { f: 'e', y: 290, size: 120 })), b: A(T(S.mvp || '—', { f: 'a', y: 440, size: 104, fit: true, x: 20 })),
    c: A(T(S.mvp ? `${S.mvpN} ${S.mvpN === 1 ? 'vez' : 'vezes'} o melhor em campo.\nNos outros jogos estava a poupar-se.` : 'Ninguém se destacou. Ou todos.', { y: 590, size: 21, x: 30, c: 'rgba(255,255,255,.85)' })) }),
    (t, r) => { fade(r.a, t, .1); pop(r.e, t, .3); zoomIn(r.b, t, .6, .45, 2); up(r.c, t, 1.3) }, { cues: [[0, 'swish'], [.6, 'hit']], post: (x, t) => { confetti(x, t - .6, 3, 270, 500, 120); sparkles(x, t) } });
  f.scene(3, 'xmas', A => ({ h: hdr(A, D, 'FUTEBOLADAS FC', 'Natal ' + D.Y + ' · 24 dez'), a: A(T('O Pai Natal\npassou por\nPalmeira', { f: 'a', x: 36, y: 300, size: 78, c: GOLD, align: 'left' })), b: A(T('Amigo secreto · as prendas', { x: 36, y: 620, size: 22, align: 'left' })) }),
    (t, r) => { fade(r.h, t, 0); up(r.a, t, .2, .6, 60); up(r.b, t, .8) }, { cues: [[0, 'swish'], [.2, 'bells']], post: (x, t) => snow(x, t + 5) });
  for (let k = 0; k < 3; k++) f.scene(4.5, 'xmas', A => {
    const r = { c: [] }; r.h = hdr(A, D, 'AMIGO SECRETO', `Prendas ${k * 2 + 1}–${k * 2 + 2} de 6`);
    [0, 1].forEach(j => r.c.push(A(giftCard(D.gifts[k * 2 + j], 36, 210 + j * 300, 468, { big: true })))); return r;
  }, (t, r) => { fade(r.h, t, 0); r.c.forEach((c, j) => up(c, t, .2 + j * 1.2, .5, 60)) }, { cues: [[0, 'swish'], [.2, 'pop'], [1.4, 'pop']], post: (x, t) => snow(x, t + 10 + k) });
  f.scene(2.5, 'cream', A => ({ e: A(T('🏆', { f: 'e', y: 240, size: 110 })), a: A(T('Gala\nFuteboladas\n*' + D.Y + '*', { f: 'a', y: 400, size: 76, c: INK, acc: RED })), b: A(T(`31 dez · os vencedores`, { y: 690, size: 19, c: '#6b5f57' })) }),
    (t, r) => { pop(r.e, t, .1); zoomIn(r.a, t, .3, .5, 1.4); fade(r.b, t, .8) }, { cues: [[0, 'swish'], [.3, 'boom']] });
  for (let k = 0; k < 2; k++) f.scene(4.5, 'cream', A => {
    const r = { c: [] }; r.h = A(T(`Os vencedores *${k + 1}/2*`, { f: 'a', y: 110, size: 40, c: INK, acc: RED }));
    D.gala.slice(k * 4, k * 4 + 4).forEach((g, j) => { const y = 200 + j * 150; r.c.push(A(G([30, y, 480, 140], [
      P([30, y, 480, 140], x => { x.fillStyle = '#f3e6cc'; x.beginPath(); x.arc(66, y + 60, 36, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(30, y + 132, 480, 1) }),
      T(g.e, { f: 'e', x: 30, wd: 72, y: y + 40, size: 38 }),
      T(g.c.toUpperCase(), { x: 118, wd: 390, y: y + 10, size: 14, w: 700, c: RED, align: 'left', ls: 1.2 }),
      T(g.w, { f: 'a', x: 118, wd: 390, y: y + 32, size: 40, c: INK, align: 'left', fit: true }),
      T(g.v ? `${g.v} voto${g.v > 1 ? 's' : ''}${g.o.length ? ' · depois: ' + g.o.map(x => x[0] + ' (' + x[1] + ')').join(', ') : ''}` : '', { x: 118, wd: 390, y: y + 86, size: 15, w: 500, c: '#6b5f57', align: 'left' })]))) });
    return r;
  }, (t, r) => { fade(r.h, t, 0); r.c.forEach((c, j) => up(c, t, .15 + j * .35, .45, 40)) }, { cues: [[0, 'swish'], [.15, 'tick'], [.5, 'tick'], [.85, 'tick'], [1.2, 'tick']] });
  thanks(f, D, 'xmas'); f.done(); storyBars(f, D.logo, '· 31 dez'); return f;
}

/* ---------- 2. Óscares ---------- */
function curtain(x, X0) { for (let X = 0; X < 272; X += 44) { x.fillStyle = '#5a0a0f'; x.fillRect(X0 + X, 0, 18, H); x.fillStyle = '#8a1118'; x.fillRect(X0 + X + 18, 0, 12, H); x.fillStyle = '#6e0d13'; x.fillRect(X0 + X + 30, 0, 14, H) } }
function nominees(A, list, y0, h = 64, step = 78) {
  return list.map((n, i) => { const y = y0 + i * step; const b = R(60, y, 420, h, { r: 14, fill: 'rgba(0,0,0,.35)', stroke: 'rgba(201,160,74,.5)' }); const g = A(G([60, y, 420, h], [b, T(n[0], { x: 60, wd: 420, y: y + h / 2 - 17, size: 25, w: 700 })])); g.box = b; return g });
}
function hotNom(ns, t, rev, from, speed = 7) { ns.forEach((n, i) => { const hot = !rev && t > from && Math.floor(t * speed) % ns.length === i; n.box.stroke = hot ? GOLD2 : 'rgba(201,160,74,.5)'; n.box.fill = hot ? 'rgba(201,160,74,.25)' : 'rgba(0,0,0,.35)' }) }
function v2(D) {
  const f = Film(); f.bg = '#1a0709';
  f.scene(4.5, 'dark', A => ({
    sp: A(P([0, 0, W, H], x => radial(x, 270, 400, 300, [[0, 'rgba(255,230,170,.35)'], [1, 'rgba(255,230,170,0)']]))),
    e: A(T('🏆', { f: 'e', y: 220, size: 110 })), a: A(T(`31 DEZ · PALMEIRA`, { y: 370, size: 18, w: 700, c: GOLD, ls: 6 })),
    b: A(T('Gala\nFuteboladas\n' + D.Y, { f: 'a', y: 405, size: 82, c: GOLD2, shadow: 'rgba(201,160,74,.5)' })), c: A(T('Os Óscares de Palmeira', { f: 'b', y: 700, size: 24 })),
    L: A(P([0, 0, 272, H], x => curtain(x, 0))), R: A(P([268, 0, 272, H], x => curtain(x, 268)))
  }), (t, r) => { const k = eio(pr(t, .3, 1.6)); r.L.tx = -k * 280; r.R.tx = k * 280; pop(r.e, t, 1.2); fade(r.a, t, 1.6); zoomIn(r.b, t, 1.8, .6, 1.3); up(r.c, t, 2.6) },
    { nofade: true, cues: [[.3, 'curtain'], [1.8, 'boom']], post: (x, t) => sparkles(x, t, 50, .7) });
  D.reveals5.forEach((g, ci) => {
    const noms = [[g.w, g.v], ...g.o]; const sh = [[1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0], [0, 1, 2]][ci].filter(i => i < noms.length).map(i => noms[i]);
    f.scene(6.8, 'dark', A => {
      const r = {}; r.sp = A(P([0, 0, W, H], x => radial(x, 270, 560, 230, [[0, 'rgba(255,235,180,.28)'], [1, 'rgba(255,235,180,0)']])));
      r.k = A(T(`CATEGORIA ${ci + 1} DE 5`, { y: 200, size: 16, w: 700, c: GOLD, ls: 5 })); r.e = A(T(g.e, { f: 'e', y: 235, size: 70 }));
      r.c = A(T(g.c, { f: 'a', x: 10, y: 325, size: 54, fit: true })); r.lab = A(T('Os nomeados são…', { y: 410, size: 17, c: 'rgba(255,255,255,.75)' }));
      r.n = nominees(A, sh, 455); r.ev = A(T('E o vencedor é…', { f: 'b', y: 710, size: 30, c: GOLD2 }));
      r.bar = A(P([150, 765, 240, 4], (x, n) => { rr(x, 150, 765, 240, 4, 2); x.fillStyle = 'rgba(255,255,255,.15)'; x.fill(); rr(x, 150, 765, 240 * n.k, 4, 2); x.fillStyle = GOLD; x.fill() })); r.bar.k = 0;
      r.w = A(T(g.w, { f: 'a', x: 20, y: 440, size: g.w.length > 8 ? 78 : 104, c: GOLD2, shadow: 'rgba(201,160,74,.6)', fit: true }));
      r.v = A(T(`${g.v} votos${g.o.length ? ' · depois: ' + g.o.map(x => x[0]).join(' e ') : ''}`, { y: 580, size: 20, w: 700, x: 20 }));
      r.cr = A(T(g.cr, { f: 'b', x: 44, y: 650, size: 25, lh: 1.35 })); return r;
    }, (t, r) => {
      fade(r.k, t, 0); pop(r.e, t, .1); up(r.c, t, .2, .5, 30); fade(r.lab, t, .7);
      const roll = pr(t, 2.4, 1.8), rev = t >= 4.2;
      r.n.forEach((n, i) => { up(n, t, .9 + i * .3, .4, 20); if (rev) n.o = 1 - pr(t, 4.2, .3) }); hotNom(r.n, t, rev, 2.4);
      if (rev) r.lab.o = 0; fade(r.ev, t, 2.2); if (rev) r.ev.o = 1 - pr(t, 4.2, .2);
      r.bar.k = roll; r.bar.o = rev ? 0 : (t > 2.4 ? 1 : 0); r.sp.tx = rev ? 0 : Math.sin(t * 5) * 170 * roll - (roll ? 0 : 0);
      zoomIn(r.w, t, 4.2, .45, 2.2); up(r.v, t, 4.6, .4, 15); typed(r.cr, t, 5, 38);
    }, { cues: [[0, 'swish'], [.9, 'tick'], [1.2, 'tick'], [1.5, 'tick'], [2.4, 'roll'], [4.2, 'hit']], post: (x, t) => { confetti(x, t - 4.2, ci + 5, 270, 500, 160); sparkles(x, t, 30, .5) } });
  });
  thanks(f, D, 'dark'); return f.done();
}

/* ---------- 3. Trailer ---------- */
function v3(D) {
  const f = Film(); f.bg = '#000'; const S = D.stats;
  const card = (d, build, anim, o = {}) => f.scene(d, o.bg || 'black', build, anim, { nofade: true, cues: o.cues || [[0, 'boom']], post: (x, t, r, T_) => { if (o.post) o.post(x, t, T_); grain(x, T_) } });
  const big = (s, y, sz = 84, c = '#fff', o = {}) => T(s, { f: 'a', y, size: sz, c, x: 24, fit: o.fit, ...o });
  card(2.5, A => ({ m: A(T('FUTEBOLADAS FC\n\nAPRESENTA', { y: 430, size: 15, w: 600, c: '#aaa', ls: 8 })) }), (t, r) => { r.m.o = pr(t, .3, 1) * (1 - pr(t, 2, .5)) }, { cues: [[0, 'drone']] });
  card(2.4, A => ({ m: A(big('Uma época.', 435)) }), (t, r) => zoomIn(r.m, t, 0, 2.4, 1.15));
  card(2.4, A => ({ m: A(big('0 quintas.', 435)) }), (t, r) => { const n = Math.round(S.quintas * eo(pr(t, 0, 1.4))); r.m.txt = n + ' quintas.'; st(r.m, 1, 0, 0, 1 + t * .03) }, { cues: [[0, 'boom'], [0, 'ticks']] });
  card(2.8, A => ({ bg: A(P([0, 0, W, H], (x, n) => { if (D.campo) { x.save(); x.filter = 'brightness(.35) saturate(.7)'; const s = n.k || 1.15, iw = W * s, ih = iw * D.campo.height / D.campo.width; x.drawImage(D.campo, (W - iw) / 2, (H - Math.max(ih, H * s)) / 2, iw, Math.max(ih, H * s)); x.restore() } })), m: A(big('21h00.\nPalmeira.', 395, 84)) }),
    (t, r) => { r.bg.k = 1.15 + t * .06 });
  card(2.8, A => ({ L: A(G([0, 0, W, 480], [R(0, 0, W, 480, { fill: RED }), big('Coletes', 190, 90)])), R: A(G([0, 480, W, 480], [R(0, 480, W, 480, { fill: '#111' }), big('S/ Coletes', 670, 90)])),
    vs: A(G([200, 420, 140, 120], [R(200, 420, 140, 120, { r: 16, fill: GOLD }), T(S.col + '–' + S.scol, { f: 'a', x: 200, wd: 140, y: 450, size: 50, c: '#000', fit: true })])) }),
    (t, r) => { const k = eo(pr(t, 0, .5)); r.L.ty = (1 - k) * -480; r.R.ty = (1 - k) * 480; pop(r.vs, t, .6, .4) }, { cues: [[0, 'boom'], [.6, 'hit2']] });
  card(2.4, A => ({ m: A(big('0 jogadores.', 435)) }), (t, r) => { r.m.txt = Math.round(S.jog * eo(pr(t, 0, 1.4))) + ' jogadores.'; st(r.m, 1, 0, 0, 1 + t * .03) }, { cues: [[0, 'boom'], [0, 'ticks']] });
  card(2.8, A => ({ m: A(big('E mil\ndesculpas.', 395, 88)), q: [['«Foi falta!»', 40, 150, -8], ['«A bola está vazia.»', 250, 250, 6], ['«Estava fora!»', 60, 700, 5], ['«O piso escorrega.»', 220, 800, -5], ['«Eu estava sozinho!»', 120, 600, -3]].map(([s, X, Y, rt]) => { const n = A(T(s, { f: 'b', x: X, wd: 300, y: Y, size: 24, c: GOLD, align: 'left' })); n.rt = rt; return n }) }),
    (t, r) => { r.q.forEach((q, i) => { q.o = t > .4 + i * .35 ? .8 : 0; q.r = q.rt }) });
  card(3.2, A => ({ a: A(big('Um só\nMVP.', 380, 96)), b: A(big(S.mvp || '—', 380, 110, GOLD2, { fit: true })), c: A(T(S.mvp ? `${S.mvpN} ${S.mvpN === 1 ? 'VEZ' : 'VEZES'}` : '', { y: 515, size: 18, c: '#aaa', ls: 4 })) }),
    (t, r) => { const k = t > 1.4; r.a.o = k ? 0 : eo(pr(t, 0, .3)); zoomIn(r.b, t, 1.4, .35, 2.5); fade(r.c, t, 1.7) }, { cues: [[0, 'boom'], [1.4, 'hit']], post: (x, t) => { if (t > 1.4) confetti(x, t - 1.4, 9, 270, 480, 90) } });
  card(3, A => ({ m: A(G([0, 280, W, 400], [big('Este Natal…', 290, 80, GOLD2), big('o Pai Natal\npassou por\nPalmeira', 410, 64)])) }), (t, r) => fade(r.m, t, 0, .6),
    { bg: x => radial(x, 270, 380, 900, [[0, '#0f4630'], [1, '#000']]), cues: [[0, 'boom'], [0, 'bells']], post: (x, t, T_) => snow(x, T_, 80, .7) });
  D.gifts.slice(0, 4).forEach(g => card(1.1, A => ({ m: A(G([0, 280, W, 400], [T(g.e, { f: 'e', y: 300, size: 120 }), big(g.n, 470, 50, '#fff', { fit: true }), T(g.de + ' → ' + g.para, { y: 540, size: 20, w: 700, c: GOLD })])) }),
    (t, r) => st(r.m, 1, 0, 0, 1.08 - t * .06), { bg: x => { x.fillStyle = '#06140e'; x.fillRect(0, 0, W, H) }, cues: [[0, 'hit2']] }));
  card(2.6, A => ({ m: A(G([0, 380, W, 200], [T('31 DE DEZEMBRO', { y: 385, size: 18, w: 600, c: '#aaa', ls: 6 }), big('A Gala.', 420, 110, GOLD2)])) }), (t, r) => zoomIn(r.m, t, 0, 2.6, 1.25), { cues: [[0, 'boom'], [1.6, 'riser']] });
  D.gala.forEach((g, i) => card(.55, A => ({ m: A(G([0, 400, W, 160], [T(g.c.toUpperCase(), { y: 405, size: 16, w: 700, c: GOLD, ls: 4 }), big(g.w, 440, g.w.length > 8 ? 70 : 96, '#fff', { fit: true })])) }),
    (t, r) => st(r.m, 1, 0, 0, 1.05 - t * .1), { bg: x => { x.fillStyle = i % 2 ? '#000' : '#2a070a'; x.fillRect(0, 0, W, H) }, cues: [[0, 'tick']] }));
  card(3.6, A => ({ m: A(G([0, 250, W, 460], [IMG(D.logo, 195, 250, 150, 150, true), big('Futeboladas', 430, 76), big(String(D.Y), 510, 76, GOLD2), T('O filme. Só às quintas.', { f: 'b', y: 620, size: 24 })])) }), (t, r) => zoomIn(r.m, t, 0, .6, 1.3), { cues: [[0, 'hit']] });
  thanks(f, D, 'trailer', 6.5, [[0, 'boom']]); return f.done();
}

/* ---------- 4. Embrulhos a abrir ---------- */
function v4(D) {
  const f = Film(); f.bg = '#0b2a1d';
  f.scene(3.5, 'xmas', A => ({ h: hdr(A, D, 'FUTEBOLADAS FC', 'Natal ' + D.Y + ' · 24 dez'), a: A(T('Amigo\nsecreto', { f: 'a', y: 250, size: 80, c: GOLD })), b: A(T('6 prendas debaixo da árvore.\nToca para abrir.', { y: 440, size: 22 })), e: A(T('🎄', { f: 'e', y: 560, size: 120 })) }),
    (t, r) => { fade(r.h, t, 0); up(r.a, t, .2, .6); up(r.b, t, .8); pop(r.e, t, 1.2) }, { cues: [[0, 'bells'], [1.2, 'pop']], post: (x, t, r, T_) => snow(x, T_) });
  const top = 430;
  D.gifts.slice(0, 6).forEach((g, i) => f.scene(5, 'xmas', A => {
    const r = {};
    r.rays = A(P([20, top - 230, 500, 500], x => { const cx = 270, cy = top + 20; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 250); gr.addColorStop(.15, 'rgba(232,200,112,.4)'); gr.addColorStop(1, 'rgba(232,200,112,0)'); x.fillStyle = gr; for (let a = 0; a < 360; a += 24) { const a1 = a * Math.PI / 180, a2 = (a + 10) * Math.PI / 180; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a1) * 260, cy + Math.sin(a1) * 260); x.lineTo(cx + Math.cos(a2) * 260, cy + Math.sin(a2) * 260); x.closePath(); x.fill() } }));
    r.n = A(T(`PRENDA ${i + 1} DE 6`, { y: 120, size: 16, w: 700, c: GOLD, ls: 4 })); r.p = A(T('Para ' + g.para, { f: 'a', x: 20, y: 150, size: 58, fit: true }));
    r.e = A(T(g.e, { f: 'e', y: 300, size: 130 }));
    const ribbon = (X, Y, h) => { const gg = '#e8c870'; return x => { const gr = x.createLinearGradient(X, 0, X + 40, 0); gr.addColorStop(0, '#b8862e'); gr.addColorStop(.5, gg); gr.addColorStop(1, '#b8862e'); x.fillStyle = gr; x.fillRect(X, Y, 40, h) } };
    r.b = A(P([150, top, 240, 190], x => { const gr = x.createLinearGradient(0, top, 0, top + 190); gr.addColorStop(0, '#c2161e'); gr.addColorStop(1, '#8e0f15'); rr(x, 150, top, 240, 190, 10); x.fillStyle = gr; x.fill(); ribbon(250, top, 190)(x) }));
    r.l = A(G([136, top - 50, 268, 58], [P([136, top - 50, 268, 58], x => { const gr = x.createLinearGradient(0, top - 50, 0, top + 8); gr.addColorStop(0, '#d61b24'); gr.addColorStop(1, '#a3121a'); rr(x, 136, top - 50, 268, 58, 10); x.fillStyle = gr; x.fill(); ribbon(250, top - 50, 58)(x) }), T('🎀', { f: 'e', x: 220, wd: 100, y: top - 112, size: 80 })]));
    r.tap = A(T('👆', { f: 'e', x: 300, wd: 70, y: top + 60, size: 60 }));
    r.ring = A(P([300, top + 40, 60, 60], x => { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(330, top + 70, 30, 0, 7); x.stroke() }));
    const cardTxt = [T(g.n, { x: 56, wd: 428, y: 0, size: 28, w: 700, c: INK, lh: 1.15 }), T('«' + g.m + '»', { x: 56, wd: 428, y: 0, size: 18, w: 500, it: true, c: 'rgba(29,18,20,.85)' }), T('Oferta de ' + g.de, { x: 56, wd: 428, y: 0, size: 17, w: 700, c: RED })];
    let y = 660; const kids = [R(36, 640, 468, 0, { r: 20, fill: 'rgba(246,239,226,.97)' })];
    for (const tx of cardTxt) { const yy = y; const p0 = tx.p; tx.p = (x, n) => { x.save(); x.translate(0, yy); p0(x, n); x.restore() }; y += tx.h + 6; kids.push(tx) }
    const ch = y - 640 + 14; kids[0] = R(36, 640, 468, ch, { r: 20, fill: 'rgba(246,239,226,.97)' }); r.c = A(G([36, 640, 468, ch], kids));
    return r;
  }, (t, r) => {
    fade(r.n, t, 0); up(r.p, t, .1, .4, 20);
    const sh = t > .5 && t < 1.4 ? Math.sin(t * 60) * 4 * (1 - pr(t, .5, .9) * .3) : 0; r.b.r = sh;
    r.tap.o = t < 1.5 ? cl(t * 3 - .5) : 0; r.tap.s = 1 - .15 * Math.sin(pr(t, 1, .5) * Math.PI);
    r.ring.o = t > 1.3 && t < 1.9 ? 1 - pr(t, 1.3, .6) : 0; r.ring.s = 1 + pr(t, 1.3, .6) * 1.6;
    const o = eo(pr(t, 1.5, .7)); if (t > 1.5) { r.l.tx = o * 170; r.l.ty = -o * 420; r.l.r = o * 55; r.l.o = 1 - pr(t, 1.9, .3) } else { r.l.tx = r.l.ty = 0; r.l.r = sh; r.l.o = 1 }
    r.rays.o = pr(t, 1.5, .4) * .9; r.rays.r = t * 25;
    const ek = pr(t, 1.6, .7); st(r.e, cl(ek * 3), 0, (1 - eo(ek)) * 200, ek > 0 ? Math.max(.01, eb(ek)) : .01);
    r.b.o = 1 - pr(t, 2.4, .4); up(r.c, t, 2.3, .5, 60);
  }, { cues: [[.5, 'shake'], [1.5, 'pop'], [1.6, 'chime']], post: (x, t, r, T_) => { confetti(x, t - 1.6, 20 + i, 270, 420, 110); snow(x, T_, 40, .4) } }));
  f.scene(5, 'xmas', A => {
    const r = { c: [] }; r.a = A(T('A mesa das prendas', { f: 'a', y: 90, size: 54, c: GOLD, x: 10, fit: true }));
    D.gifts.slice(0, 6).forEach((g, i) => { const X = 36 + (i % 2) * 240, Y = 190 + Math.floor(i / 2) * 220; r.c.push(A(G([X, Y, 228, 200], [R(X, Y, 228, 200, { r: 18, fill: 'rgba(255,255,255,.08)' }), T(g.e, { f: 'e', x: X, wd: 228, y: Y + 18, size: 62 }), T(g.n, { x: X + 10, wd: 208, y: Y + 102, size: 18, w: 700, lh: 1.2 }), T(g.de + ' → ' + g.para, { x: X + 8, wd: 212, y: Y + 160, size: 14.5, w: 700, c: GOLD, fit: true })]))) });
    r.f = A(T('#FuteboladasNatal', { y: 870, size: 16, w: 500, c: 'rgba(255,255,255,.7)' })); return r;
  }, (t, r) => { up(r.a, t, 0); r.c.forEach((c, i) => pop(c, t, .3 + i * .2, .45)); fade(r.f, t, 1.8) }, { cues: [[0, 'swish'], [.3, 'tick'], [.5, 'tick'], [.7, 'tick'], [.9, 'tick'], [1.1, 'tick'], [1.3, 'tick']], post: (x, t, r, T_) => snow(x, T_) });
  thanks(f, D, 'xmas'); return f.done();
}

/* ---------- 5. Combinado ---------- */
function v5(D) {
  const f = Film(); f.bg = '#1a0709'; const S = D.stats;
  const reveal = (g, ci) => f.scene(6, 'dark', A => {
    const r = {}; r.k = A(T('E O ÓSCAR VAI PARA…', { y: 170, size: 16, w: 700, c: GOLD, ls: 5 })); r.e = A(T(g.e, { f: 'e', y: 210, size: 74 }));
    r.c = A(T(g.c, { f: 'a', x: 10, y: 305, size: 54, fit: true }));
    r.n = nominees(A, [g.o[0], [g.w, g.v], g.o[1]].filter(Boolean), 420, 62, 76);
    r.w = A(T(g.w, { f: 'a', x: 20, y: 430, size: g.w.length > 8 ? 78 : 108, c: GOLD2, shadow: 'rgba(201,160,74,.6)', fit: true }));
    r.v = A(T(`${g.v} votos`, { y: 575, size: 20, w: 700 })); r.cr = A(T(g.cr, { f: 'b', x: 44, y: 630, size: 25, lh: 1.35 })); return r;
  }, (t, r) => { fade(r.k, t, 0); pop(r.e, t, .1); up(r.c, t, .2, .4, 25); const rev = t >= 2.8; r.n.forEach((n, i) => { up(n, t, .6 + i * .2, .35, 20); if (rev) n.o = 1 - pr(t, 2.8, .25) }); hotNom(r.n, t, rev, 1.3, 8);
    zoomIn(r.w, t, 2.8, .4, 2.2); up(r.v, t, 3.1, .35, 12); typed(r.cr, t, 3.4, 40) },
  { cues: [[0, 'swish'], [1.3, 'roll'], [2.8, 'hit']], post: (x, t) => { confetti(x, t - 2.8, 40 + ci, 270, 520, 150); sparkles(x, t, 30, .5) } });
  f.scene(3.5, 'dark', A => ({ l: A(IMG(D.logo, 195, 200, 150, 150, true)), b: A(T('A nossa\n*época ' + D.Y + '*', { f: 'a', y: 400, size: 80 })), c: A(T('Prendas · Gala · e um obrigado', { y: 600, size: 20, c: 'rgba(255,255,255,.85)' })) }),
    (t, r) => { pop(r.l, t, .1, .6); zoomIn(r.b, t, .5, .5, 1.5); up(r.c, t, 1.1) }, { cues: [[0, 'swish'], [.5, 'boom']], post: (x, t, r, T_) => sparkles(x, T_, 50, .6) });
  f.scene(4, 'dark', A => {
    const r = { h: A(T('Em números', { f: 'a', y: 150, size: 52, c: GOLD })), t: [] };
    [[40, 250, S.quintas, 'quintas'], [276, 250, S.jog, 'jogadores'], [40, 440, S.col, 'vitórias Coletes', '#ff5a5f'], [276, 440, S.scol, 'vitórias S/ Coletes']].forEach(([X, Y, v, lab, c]) => { const n = T('0', { f: 'a', x: X, wd: 224, y: Y + 20, size: 72, c: c || '#fff' }); const g = A(G([X, Y, 224, 170], [R(X, Y, 224, 170, { r: 22, fill: 'rgba(255,255,255,.07)' }), n, T(lab, { x: X, wd: 224, y: Y + 118, size: 16, c: 'rgba(255,255,255,.8)' })])); g.n = n; g.v = v; r.t.push(g) });
    r.m = A(T(S.mvp ? `MVP da época: *${S.mvp}* 👑` : 'MVP da época: por decidir', { y: 650, size: 21 })); return r;
  }, (t, r) => { up(r.h, t, 0); r.t.forEach((e, i) => { up(e, t, .2 + i * .2, .4, 30); count(e.n, e.v, t, .3 + i * .2, 1) }); up(r.m, t, 1.3) }, { cues: [[0, 'swish'], [.3, 'ticks']] });
  f.scene(2.5, 'xmas', A => ({ a: A(T('O Pai Natal\npassou por\nPalmeira', { f: 'a', y: 300, size: 82, c: GOLD })), e: A(T('🎁', { f: 'e', y: 620, size: 90 })) }), (t, r) => { zoomIn(r.a, t, .1, .5, 1.4); pop(r.e, t, .6) }, { cues: [[0, 'bells']], post: (x, t, r, T_) => snow(x, T_) });
  for (let k = 0; k < 2; k++) f.scene(5, 'xmas', A => {
    const r = { h: A(T('AMIGO SECRETO · 24 DEZ', { y: 100, size: 16, w: 700, c: GOLD, ls: 4 })), c: [] };
    D.gifts.slice(k * 3, k * 3 + 3).forEach((g, j) => r.c.push(A(giftCard(g, 36, 150 + j * 235, 468)))); return r;
  }, (t, r) => { fade(r.h, t, 0); r.c.forEach((c, j) => up(c, t, .2 + j, .45, 60)) }, { cues: [[0, 'swish'], [.2, 'pop'], [1.2, 'pop'], [2.2, 'pop']], post: (x, t, r, T_) => snow(x, T_) });
  f.scene(2.5, 'dark', A => ({ e: A(T('🏆', { f: 'e', y: 260, size: 100 })), a: A(T('Gala\nFuteboladas\n' + D.Y, { f: 'a', y: 400, size: 76, c: GOLD2 })) }), (t, r) => { pop(r.e, t, .1); zoomIn(r.a, t, .3, .5, 1.4) }, { cues: [[0, 'boom']], post: (x, t, r, T_) => sparkles(x, T_, 50, .7) });
  D.reveals2.forEach(reveal);
  f.scene(4, 'cream', A => {
    const r = { h: A(T('Quadro de honra', { f: 'a', y: 90, size: 42, c: INK })), c: [] };
    D.gala.forEach((g, j) => { const y = 160 + j * 84; r.c.push(A(G([30, y, 480, 80], [P([30, y, 480, 80], x => { x.fillStyle = '#f3e6cc'; x.beginPath(); x.arc(58, y + 36, 28, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(30, y + 78, 480, 1) }),
      T(g.e, { f: 'e', x: 30, wd: 56, y: y + 18, size: 30 }), T(g.c.toUpperCase(), { x: 100, wd: 400, y: y + 8, size: 13, w: 700, c: RED, align: 'left', ls: 1.2 }), T(g.w, { f: 'a', x: 100, wd: 400, y: y + 28, size: 30, c: INK, align: 'left', fit: true })]))) });
    return r;
  }, (t, r) => { fade(r.h, t, 0); r.c.forEach((c, j) => up(c, t, .1 + j * .15, .35, 30)) }, { cues: [[0, 'swish']] });
  thanks(f, D, 'dark'); f.done(); storyBars(f, D.logo, '· 31 dez'); return f;
}

const FILMS = { 1: v1, 2: v2, 3: v3, 4: v4, 5: v5 };
const NOMES = { 1: 'Stories', 2: 'Óscares', 3: 'Trailer', 4: 'Embrulhos', 5: 'Resumo' };
async function fontsReady() { try { await Promise.all(['80px Anton', '600 20px Inter', '700 20px Inter', 'italic 600 20px Bitter'].map(f => document.fonts.load(f))); await document.fonts.ready } catch (x) { } }

window.Reel = {
  W, H, NOMES,
  async build(v, D) { await fontsReady(); return FILMS[v](D) },
  /* toca o filme num canvas (1080×1920); clock() devolve o tempo em segundos */
  run(film, canvas, clock, onEnd) {
    const x = canvas.getContext('2d'); let raf = 0, stop = false;
    const loop = () => { if (stop) return; const t = Math.max(0, clock()); x.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); film.frame(x, Math.min(t, film.T - .001)); if (t >= film.T) { stop = true; onEnd && onEnd(); return } raf = requestAnimationFrame(loop) };
    loop(); return () => { stop = true; cancelAnimationFrame(raf) };
  }
};
})();
