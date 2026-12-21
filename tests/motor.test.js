// Testes do motor (js/motor.js): pontos, classificação, prémios, MVP, quotas e equipas.
// Correr: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/motor.js');

const P = n => Array.from({ length: n }, (_, i) => 'J' + (i + 1));
const roster = P(14).map(nome => ({ nome }));
const jogo = (data, r, extra = {}) => ({ id: 'g' + data.replace(/-/g, ''), data, a: P(14).slice(0, 7), b: P(14).slice(7), r, ...extra });

test('pontos: vitória 3, empate 1, derrota 0', () => {
  const { list, total } = M.compute([jogo('2026-10-01', 'V'), jogo('2026-10-08', 'E')], roster, {});
  const j1 = list.find(s => s.nome === 'J1'), j8 = list.find(s => s.nome === 'J8');
  assert.equal(total, 2);
  assert.equal(j1.pj, 4); assert.equal(j1.V, 1); assert.equal(j1.E, 1);
  assert.equal(j8.pj, 1); assert.equal(j8.D, 1);
});

test('jogos cancelados ou sem resultado não contam', () => {
  const { total } = M.compute([jogo('2026-10-01', 'V', { cancelado: true }), jogo('2026-10-08', null), jogo('2026-10-15', 'D')], roster, {});
  assert.equal(total, 1);
});

test('capitão vencedor (+1, só sem equipas automáticas), MVP (+1) e atraso (-1)', () => {
  const g1 = jogo('2026-10-01', 'V', { atr: ['J2'] }), g2 = jogo('2026-10-08', 'V', { modo: 'auto' });
  const { list } = M.compute([g1, g2], roster, { [g1.id]: ['J3'] });
  const s = n => list.find(x => x.nome === n);
  assert.equal(s('J1').pts, 6 + 1);       // 2 vitórias + 1 capitão (só no jogo sem modo auto)
  assert.equal(s('J2').pts, 6 - 1);       // atraso
  assert.equal(s('J3').pts, 6 + 1);       // MVP
});

test('substitutos não entram na tabela mas contam na média por jogo', () => {
  const g = jogo('2026-10-01', 'V'); g.a[6] = 'Substituto'; g.b[6] = 'Substituto · Zé';
  const S = M.standings([g], roster, {});
  assert.ok(!S.list.some(s => /^Substituto/.test(s.nome)));
  assert.equal(S.stats.subsJogo, 2);
});

test('classificação ordenada por pontos e posição anterior (ant)', () => {
  const gs = [jogo('2026-10-01', 'V'), jogo('2026-10-08', 'D'), jogo('2026-10-15', 'D')];
  const S = M.standings(gs, roster, {});
  for (let i = 1; i < S.list.length; i++) assert.ok(S.list[i - 1].pts >= S.list[i].pts);
  assert.equal(S.list.find(s => s.nome === 'J8').pos, 1);
  assert.equal(typeof S.list[0].ant, 'number');
});

test('prémios: cada jogador ganha no máximo um', () => {
  const S = M.standings([jogo('2026-10-01', 'V'), jogo('2026-10-08', 'V')], roster, {});
  const ganhos = ['p1', 'p2', 'p3', 'p4'].flatMap(k => S.prizes[k].n);
  assert.equal(new Set(ganhos).size, ganhos.length);
});

test('quotas: nov 2026 = 15 €, depois alterna 20 € / 15 €', () => {
  assert.equal(M.feeDefault('2026-11'), 15);
  assert.equal(M.feeDefault('2026-12'), 20);
  assert.equal(M.feeDefault('2027-01'), 15);
  assert.equal(M.mkAdd('2026-12', 1), '2027-01');
  assert.equal(M.mkAdd('2027-01', -1), '2026-12');
});

test('quotas: só se cobra a quem está no plantel nesse mês', () => {
  assert.equal(M.charged({ desde: '2026-12' }, '2026-11'), false);
  assert.equal(M.charged({ ativo: false, saida: '2026-11' }, '2026-12'), false);
  assert.equal(M.charged({ ativo: false }, '2026-12'), false);
  assert.equal(M.charged({}, '2026-12'), true);
});

test('MVP: fecha no domingo às 23:59; ganha quem tem mais votos de quem jogou', () => {
  const close = new Date(M.mvpCloseAt('2026-12-10'));   // quinta → domingo 13
  assert.equal(close.getDate(), 13); assert.equal(close.getHours(), 23); assert.equal(close.getMinutes(), 59);
  const g = jogo('2026-12-10', 'V');
  const votos = { u1: { jogador: 'J1', v: { [g.id]: { nome: 'J2' } } }, u3: { jogador: 'J3', v: { [g.id]: { nome: 'J2' } } },
    u4: { jogador: 'J4', v: { [g.id]: { nome: 'J4' } } },                     // voto em si próprio não conta
    fora: { jogador: 'Fulano', v: { [g.id]: { nome: 'J5' } } } };              // quem não jogou não conta
  const aberto = M.mvpResults([g], roster, votos, new Date(2026, 11, 11).getTime());
  assert.equal(aberto.by[g.id].open, true); assert.deepEqual(aberto.win, {});
  const fechado = M.mvpResults([g], roster, votos, new Date(2026, 11, 14, 9).getTime());
  assert.deepEqual(fechado.win[g.id], ['J2']); assert.equal(fechado.by[g.id].total, 2);
});

test('equipas equilibradas: 7×7 com a mesma soma quando é possível', () => {
  const sk = [5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 1, 1];
  const pl = sk.map((skill, i) => ({ nome: 'J' + (i + 1), skill }));
  const op = M.balance(pl, {}, null);
  assert.ok(op.length > 0);
  const t = op[0], soma = x => x.reduce((s, p) => s + p.skill, 0);
  assert.equal(t.a.length, 7); assert.equal(t.b.length, 7);
  assert.equal(soma(t.a), soma(t.b)); assert.equal(t.d, 0);
  assert.equal(new Set([...t.a, ...t.b].map(p => p.nome)).size, 14);
  // os dois melhores (skill 5) ficam separados
  assert.notEqual(t.a.some(p => p.nome === 'J1'), t.a.some(p => p.nome === 'J2'));
});

test('equipas: com equipas publicadas mexe no menor número de jogadores', () => {
  const pl = P(14).map((nome, i) => ({ nome, skill: [5, 4, 4, 3, 3, 3, 2, 5, 4, 4, 3, 3, 3, 2][i] }));
  const pub = { a: P(14).slice(0, 7), b: P(14).slice(7) };
  const t = M.balance(pl, {}, pub)[0];
  assert.equal(t.mv, 0);
  assert.deepEqual(t.a.map(p => p.nome).sort(), pub.a.slice().sort());
});

test('histórico de duplas: jogos mais recentes pesam mais', () => {
  const W = M.pairHistory([jogo('2026-10-01', 'V'), jogo('2026-10-08', 'V')], roster);
  assert.equal(Math.round(W['J1|J2'] * 100) / 100, 1.85);
  assert.equal(W['J1|J8'], undefined);
});
