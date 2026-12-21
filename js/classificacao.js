/* Futeboladas FC — classificação (tabela) */
/* ---------- classificação ---------- */
function renderTable(){
  const S=standings(games,roster,MVP.win);
  const last=[...games].filter(played).sort((a,b)=>a.data<b.data?1:-1)[0];
  seasonMeta=S.total+' jogos'+(last?' · último a '+fdt(last.data):'');if(curView==='classificacao')$('vs').textContent=seasonMeta;
  const mv=s=>{if(s.ant==null)return'';const d=s.ant-s.pos;return d>0?`<span class="mv up">▲${d}</span>`:d<0?`<span class="mv dn">▼${-d}</span>`:'<span class="mv eq">=</span>'};
  $('tab').className='stand';
  $('tab').innerHTML='<thead><tr><th>#</th><th class="l">Jogador</th><th>Pts</th><th>J</th><th class="dk">V</th><th class="dk">E</th><th class="dk">D</th><th class="mb" title="Vitórias-Empates-Derrotas">V-E-D</th><th>% V</th><th class="dk">Média</th><th class="l dk">Forma</th><th class="dk">Comp.</th><th class="dk">Cap.</th><th class="dk">+Cap</th><th class="dk">MVP</th><th class="dk">Atr.</th></tr></thead><tbody>'+
   S.list.map(s=>{const fm=s.forma.map(r=>`<i class="f${r}">${r}</i>`).join('');return `<tr class="${s.pos<=3?'top3':''}${s.nome===myPlayer()?' me':''}" data-ant="${s.ant??''}"><td class="pos">${s.pos}</td><td class="l nm"><button type="button" class="pname pn2" data-card="${esc(s.nome)}">${avatar(s.nome)}<span class="pnt"><span class="pnl"><span class="pnn">${esc(s.nome)}</span>${mv(s)}${s.ativo?'':'<span class="tag">saiu</span>'}</span>${fm?`<span class="form mini-f mb">${fm}</span>`:''}</span></button></td><td class="pts">${s.pts}</td><td>${s.J}</td><td class="dk">${s.V}</td><td class="dk">${s.E}</td><td class="dk">${s.D}</td><td class="mb ved">${s.V}-${s.E}-${s.D}</td><td>${s.J?pct(s.pv):'—'}</td><td class="dk">${s.media.toFixed(2).replace('.',',')}</td><td class="l dk"><span class="form">${fm||'<span class="tag">sem jogos</span>'}</span></td><td class="dk">${pct(s.comp)}</td><td class="dk">${s.cap}</td><td class="dk">${s.capW}</td><td class="dk">${s.mvp||'0'}</td><td class="dk">${s.atr?'−'+s.atr:'0'}</td></tr>`}).join('')+'</tbody>';
  $('tabhint').classList.remove('hide');
  /* a minha posição */
  {const mp=myPlayer(),L=S.list,i=L.findIndex(x=>x.nome===mp),box=$('mypos');box.classList.toggle('hide',i<0);
   if(i>=0){const m=L[i],up=L.slice(0,i).reverse().find(x=>x.pts>m.pts),dn=L.slice(i+1).find(x=>x.pts<m.pts),tie=L.filter(x=>x!==m&&x.pts===m.pts).length;
     const frase=m.pos===1&&!tie?(dn?`Estás à frente de todos, com ${m.pts-dn.pts} pts de vantagem sobre ${esc(shortName(dn.nome))}.`:'Estás à frente de todos.'):
       up?`Estás a ${up.pts-m.pts} pt${up.pts-m.pts>1?'s':''} de ${esc(shortName(up.nome))} (${up.pos}.º)${tie?` e empatado com ${tie} jogador${tie>1?'es':''}`:''}.`:`Estás empatado no 1.º lugar com ${tie} jogador${tie>1?'es':''}.`;
     box.innerHTML=`<div style="flex:none;width:58px;height:58px;border-radius:16px;background:linear-gradient(160deg,var(--red),var(--red2));color:#fff;display:flex;align-items:flex-start;justify-content:center;padding-top:13px;box-sizing:border-box;font:400 30px/1 Anton,Impact,sans-serif">${m.pos}<span style="font:700 13px var(--f);margin:1px 0 0 1px">º</span></div><div><b style="font-size:16px">${esc(mp)} · ${m.pts} pts</b><br><span class="tag" style="margin:0">${frase} ${m.J} jogo${m.J===1?'':'s'}, ${m.V} vitória${m.V===1?'':'s'}.</span></div>`}}
  const P=S.prizes,st=S.stats;
  const PZ=[['1.º prémio','Campeão',P.p1,v=>v+' pts','Mais pontos na tabela. Em empate, ganha quem tem menos jogos.'],
    ['2.º prémio','Vitorioso',P.p2,pct,'Maior % de vitórias, entre quem fez pelo menos metade dos jogos (mín. '+Math.ceil(P.minJ)+').'],
    ['3.º prémio','Assíduo',P.p3,v=>v+' jogos','Mais jogos disputados na época.'],
    ['4.º prémio','Loser',P.p4,v=>v+' derrota'+(v===1?'':'s'),'Mais derrotas. Em empate, ganha quem tem mais jogos.']];
  $('prizes').innerHTML=PZ.map(([o,t,x,f,how])=>`<button type="button" class="pflip${x.skip&&x.skip.length?' has':''}" aria-label="${o} ${t}: ver como é atribuído"><span class="pfi">
    <span class="pff"><span>${o} · “${t}”</span><b>${esc(names(x.n))||'—'}</b><div>${x.v==null?'—':f(x.v)}</div>${x.skip&&x.skip.length?'<i class="pinfo">ⓘ</i>':''}</span>
    <span class="pfb"><span>${o} · “${t}”</span><p>${how}</p>${x.skip&&x.skip.length?`<p class="pnote">${x.skip.map(k=>esc(k.nome)+' ficava à frente, mas já ganhou o '+k.p+'.º (só se ganha um prémio).').join(' ')}</p>`:''}</span></span></button>`).join('');
  $('stats').innerHTML=[['Total de jogos',{v:S.total,n:[]},v=>v],['Mais jogos',st.maisJogos,v=>v],['Menos jogos',st.menosJogos,v=>v],['Mais vitórias',st.maisVit,v=>v],['Menos derrotas',st.menosDerr,v=>v],['Mais derrotas',st.maisDerr,v=>v],['Maior % vitórias',st.maiorPV,pct],['Menor % vitórias',st.menorPV,pct],['Mais vezes capitão',st.maisCap,v=>v],['Mais vezes MVP',st.maisMVP,v=>v],['Substitutos por jogo',{v:st.subsJogo,n:[]},v=>v.toFixed(1).replace('.',',')]]
   .map(([t,x,f])=>`<div class="card stat"><span>${t}</span><b>${x.v==null?'—':f(x.v)}</b><div>${esc(x.n.length?names(x.n):'')}</div></div>`).join('');
}

