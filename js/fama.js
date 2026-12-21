/* Futeboladas FC — Hall of Fame e comparar jogadores */
/* ---------- Hall of Fame: campeões e prémios de cada época (as anteriores vêm do Excel oficial) ---------- */
function renderHof(){const box=$('hof');if(!box)return;
  const eps=Object.entries(hist).filter(([,h])=>h&&h.final).sort((a,b)=>a[0]<b[0]?1:-1);
  if(!eps.length){box.innerHTML='';box.previousElementSibling.classList.add('hide');return}box.previousElementSibling.classList.remove('hide');
  const S=standings(games,roster,MVP.win),P=S.prizes,ativo=n=>roster.some(r=>r.nome===n&&r.ativo!==false),cur=S.list.filter(s=>s.J>0&&ativo(s.nome));
  /* palmarés: 1.º prémios (campeão) e pódios */
  const tit={},pod={};for(const [,h] of eps){const t=h.final.tabela||[];if(t[0])tit[t[0].nome]=(tit[t[0].nome]||0)+1;for(const x of t.filter(x=>x.pos<=3))pod[x.nome]=(pod[x.nome]||0)+1}
  const pal=Object.keys(pod).filter(ativo).sort((a,b)=>(tit[b]||0)-(tit[a]||0)||pod[b]-pod[a]||a.localeCompare(b,'pt'));
  const MED=['🥇','🥈','🥉'];
  const podio=t=>`<div class="hof-pod">${[1,0,2].map(i=>t[i]?`<div class="hp p${i+1}${ativo(t[i].nome)?'':' out'}"><span class="hpm">${MED[i]}</span>${avatar(t[i].nome,'av')}<b>${esc(shortName(t[i].nome))}</b><span>${t[i].pts} pts${ativo(t[i].nome)?'':' · saiu'}</span></div>`:'').join('')}</div>`;
  const season=(ep,h,open)=>{const f=h.final;return `<details class="card hof-ep"${open?' open':''}><summary><b>Época ${esc(h.epoca||ep)}</b><span class="tag" style="margin:0">🏆 ${esc((f.tabela[0]||{}).nome||'—')}</span></summary>
    ${podio(f.tabela)}
    <ul class="plist">${(f.premios||[]).map(([o,t,n])=>`<li><span><b>${esc(o)}</b> · ${esc(t)}</span><span>${esc(n)}</span></li>`).join('')}${(f.destaques||[]).map(([t,v,n])=>`<li><span>${esc(t)} <span class="tag" style="margin:0">${esc(v)}</span></span><span>${esc(n)}</span></li>`).join('')}</ul>
    <details style="margin-top:8px"><summary class="tag" style="cursor:pointer">Ver a classificação final</summary><table class="hof-t"><tbody>${f.tabela.map(x=>`<tr><td>${x.pos}</td><td class="l">${esc(x.nome)}</td><td><b>${x.pts}</b></td><td>${x.J} J</td><td>${x.V}-${x.E}-${x.D}</td></tr>`).join('')}</tbody></table></details></details>`};
  box.innerHTML=(pal.length?`<div class="card" style="margin-bottom:12px"><h3 style="margin:0 0 6px;font-size:15px">Palmarés</h3><ul class="plist">${pal.map(n=>`<li><span>${avatar(n,'av')} ${esc(n)}</span><span>${tit[n]?'🏆 ×'+tit[n]+' · ':''}${pod[n]} pódio${pod[n]>1?'s':''}</span></li>`).join('')}</ul></div>`:'')
    +(cur.length?`<details class="card hof-ep"><summary><b>Época ${EPOCA}</b><span class="tag" style="margin:0">em curso · lidera ${esc(shortName(cur[0].nome))}</span></summary>${podio(cur)}<p class="tag" style="margin:6px 0 0">A classificação só fica no Hall of Fame no fim da época.</p></details>`:'')
    +eps.map(([ep,h],i)=>season(ep,h,i===0)).join('')}
/* ---------- comparar dois jogadores (carreira toda) ---------- */
function cmpNomes(nome){/* só jogadores que ainda jogam (plantel ativo) */
  return roster.filter(r=>r.ativo!==false&&r.nome!==nome).map(r=>r.nome).sort((a,b)=>a.localeCompare(b,'pt'))}
function compararHTML(a,b){if(!b)return'';const G=careerGames(),A=career(a,G),B=career(b,G),o=A.opp[b]||{j:0,v:0,d:0},m=A.mates[b]||{j:0,v:0,d:0};
  const qa=conquistas(A).filter(x=>x.ok).length,qb=conquistas(B).filter(x=>x.ok).length;
  const row=(l,x,y,fx=v=>v)=>`<tr><td class="${x>y?'win':''}">${fx(x)}</td><th>${l}</th><td class="${y>x?'win':''}">${fx(y)}</td></tr>`;
  const pv=c=>c.J?c.V/c.J:0;
  return `<div class="cmp"><div class="cmp-h"><span>${avatar(a,'av')}<b>${esc(shortName(a))}</b></span><i>vs</i><span>${avatar(b,'av')}<b>${esc(shortName(b))}</b></span></div>
  <p class="pc-line" style="text-align:center">${o.j?`⚔️ Frente a frente: <b>${o.v}</b> vitória${o.v===1?'':'s'} de ${esc(shortName(a))}, <b>${o.j-o.v-o.d}</b> empate${o.j-o.v-o.d===1?'':'s'}, <b>${o.d}</b> de ${esc(shortName(b))} <span class="tag" style="margin:0">(${o.j} jogos)</span>`:'⚔️ Nunca jogaram um contra o outro.'}<br>${m.j?`🤝 Juntos: <b>${m.v}</b> vitórias em ${m.j} jogos (${pct(m.v/m.j)})`:'🤝 Nunca jogaram na mesma equipa.'}</p>
  <table class="cmp-t"><tbody>${row('Jogos',A.J,B.J)}${row('Vitórias',A.V,B.V)}${row('% vitórias',Math.round(pv(A)*100),Math.round(pv(B)*100),v=>v+'%')}${row('MVP',A.mvp,B.mvp)}${row('Melhor série',A.bestW,B.bestW)}${row('Vitórias capitão',A.capW,B.capW)}${row('Conquistas',qa,qb)}</tbody></table></div>`}
document.addEventListener('change',e=>{if(e.target.id!=='pccmpsel')return;$('pccmp').innerHTML=compararHTML($('pcard').dataset.n,e.target.value)});
