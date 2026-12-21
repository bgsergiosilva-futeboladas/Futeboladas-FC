/* Futeboladas FC — MVP, avaliação das equipas e propostas do apontador */
/* ---------- MVP ---------- */
/* todos os votos do MVP, sem dizer quem votou em quem */
function mvpBars(m){const L=Object.entries(m.counts||{}).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt'));if(!L.length)return'';
  return `<div style="margin-top:10px;display:grid;gap:6px" aria-label="Votos do MVP">${L.map(([n,c])=>{const w=m.winners.includes(n);
    return `<div style="display:grid;grid-template-columns:minmax(0,7.5em) 1fr 2.2em;gap:8px;align-items:center;font-size:14px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${w?'font-weight:800':''}">${w?'🏆 ':''}${esc(shortName(n))}</span><span style="height:12px;border-radius:6px;background:light-dark(rgba(0,0,0,.07),rgba(255,255,255,.08));overflow:hidden"><i style="display:block;height:100%;width:${Math.round(c/m.max*100)}%;border-radius:6px;background:${w?'var(--gold)':'light-dark(#c9b9b3,#5a4a4a)'}"></i></span><b style="text-align:right">${c}</b></div>`}).join('')}<span class="tag" style="margin:2px 0 0">${m.total} voto${m.total===1?'':'s'} no total · os votos são anónimos</span></div>`}
function renderMVP(){
  const mp=myPlayer(),now=Date.now();
  const open=games.filter(g=>MVP.by[g.id]&&MVP.by[g.id].open).sort((a,b)=>a.data<b.data?-1:1);
  const lastClosed=games.filter(g=>MVP.by[g.id]&&!MVP.by[g.id].open&&now-MVP.by[g.id].closeAt<7*864e5).sort((a,b)=>a.data<b.data?1:-1)[0];
  let h='';
  for(const g of open){const m=MVP.by[g.id],mine=((mvpvotos[me.id]||{}).v||{})[g.id];
    h+=`<div class="card mvp" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><div><h2 style="margin:0">Vota no MVP</h2><span class="tag" style="margin:0">Jogo de ${fdt(g.data)} · fecha ${fdt(iso(new Date(m.closeAt)))} às 23:59 · ${m.total} voto${m.total===1?'':'s'}</span></div>${mine?`<span class="tag">O teu voto: <b>${esc(mine.nome)}</b></span>`:''}</div>
    ${!me.id?'<p class="tag" style="margin:8px 0 0">Inicia sessão para votar.</p>':!mp?'<p class="tag" style="margin:8px 0 0">A tua conta tem de estar associada a um jogador para votar.</p>':!m.cand.includes(mp)?'<p class="tag" style="margin:8px 0 0">Só vota quem jogou neste jogo.</p>':
    (()=>{const sv=mvpSel[g.id]??(mine?mine.nome:'');return `<div class="row" style="margin:10px 0 0;gap:8px;flex-wrap:nowrap"><select data-mvs="${g.id}" aria-label="Escolhe o MVP" style="flex:1 1 auto;min-width:0"><option value="">— escolhe o jogador —</option>${m.cand.filter(n=>n!==mp).sort((a,b)=>a.localeCompare(b,'pt')).map(n=>`<option${n===sv?' selected':''}>${esc(n)}</option>`).join('')}</select><button type="button" class="btn pri" style="white-space:nowrap;flex:none" data-mv="${g.id}" ${!sv||(mine&&mine.nome===sv)?'disabled':''}>${mine?'Mudar voto':'Confirmar'}</button></div><p class="tag" style="margin:6px 0 0">Podes mudar o voto até fechar. Os resultados só aparecem no fim. Não podes votar em ti.</p>`})()}${me.id&&mp&&m.cand.includes(mp)?eqAvHTML(g.id):''}</div>`}
  const hOpen=h;
  if(lastClosed&&MVP.by[lastClosed.id].total){const m=MVP.by[lastClosed.id];h+=`<div class="card mvp" style="margin-bottom:14px"><span class="tag" style="margin:0">MVP do jogo de ${fdt(lastClosed.data)}</span><p class="big" style="margin:2px 0 0">${m.winners.length?esc(m.winners.join(' e '))+' <span class="tag">+1 ponto · '+m.max+' voto'+(m.max>1?'s':'')+'</span>':'Sem votos'}</p>${mvpBars(m)}</div>`}
  $('mvpA').innerHTML=h;
}
var mvpSel={};
/* avaliação das equipas (anónima): fica no documento privado de cada jogador; o admin só vê os totais */
function eqAvHTML(gid){const cur=(((mvpvotos[me.id]||{}).eq||{})[gid]||{}).v;
  return `<div class="eqav"><span>As equipas estavam equilibradas?</span><div class="eqb" role="group" aria-label="As equipas estavam equilibradas?">${[['s','Sim'],['m','Mais ou menos'],['n','Não']].map(([k,l])=>`<button type="button" data-eqv="${gid}" data-val="${k}" class="${cur===k?'on':''}" aria-pressed="${cur===k}">${l}</button>`).join('')}</div>${cur?'<small>Obrigado! Podes mudar a resposta até a votação fechar.</small>':'<small>Os totais só são vistos pelo admin e pelos apontadores, nunca a resposta de cada um.</small>'}</div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-eqv]');if(!b||!me.id||!myPlayer())return;
  const gid=b.dataset.eqv,g=games.find(x=>x.id===gid);if(!g||Date.now()>mvpCloseAt(g.data))return note('A votação já fechou.');
  if(!(MVP.by[gid]||{cand:[]}).cand.includes(myPlayer()))return note('Só responde quem jogou neste jogo.');
  const cur=mvpvotos[me.id]||{},eq={...(cur.eq||{}),[gid]:{v:b.dataset.val,t:Date.now()}};
  b.disabled=true;if(!await save('mvpvotos/'+me.id,{...cur,jogador:myPlayer(),v:cur.v||{},eq}))b.disabled=false});
document.addEventListener('change',e=>{const s=e.target;if(!s.dataset||!s.dataset.mvs)return;mvpSel[s.dataset.mvs]=s.value;renderMVP()});
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-mv]');if(!b||!me.id||!myPlayer())return;
  const nome=mvpSel[b.dataset.mv]||(b.parentElement.querySelector('select')||{}).value;if(!nome)return note('Escolhe primeiro o jogador.');
  if(!(MVP.by[b.dataset.mv]||{cand:[]}).cand.includes(myPlayer()))return note('Só vota quem jogou neste jogo.');
  const cur=mvpvotos[me.id]||{},v={...(cur.v||{})};v[b.dataset.mv]={nome,t:Date.now()};
  if(Date.now()>mvpCloseAt(games.find(g=>g.id===b.dataset.mv).data))return note('A votação já fechou.');
  b.disabled=true;if(await save('mvpvotos/'+me.id,{...cur,jogador:myPlayer(),v})){delete mvpSel[b.dataset.mv];note('Voto registado: '+nome+'.')}else b.disabled=false});

/* ---------- propostas do apontador (pendentes de aprovação) ---------- */
async function propor(p){const id='p'+Date.now()+Math.random().toString(36).slice(2,6);return save('propostas/'+id,{...p,por:me.id,autor:myPlayer()||'',t:Date.now(),estado:'pendente'})}
function propSummary(p){
  const d=p.doc||{};
  if(p.tipo==='substituto')return `<b>Substituto para ${fdt(p.alvo)}</b><br><span class="tag" style="margin:0">${esc(d.nome)}</span>`;
  if(p.tipo==='equipas'&&d.modo==='capitaes')return `<b>Capitães sorteados para ${fdt(p.alvo)}</b><br><span class="tag" style="margin:0">${eqNome(d.coletes,'a',{a:[d.capA]})}: ${esc(d.capA)} · ${eqNome(d.coletes,'b',{b:[d.capB]})}: ${esc(d.capB)}</span>`;
  if(p.tipo==='equipas')return `<b>Equipas automáticas para ${fdt(p.alvo)}</b><br><span class="tag" style="margin:0">${eqNome(d.coletes,'a',d)}: ${esc(d.a.join(', '))}<br>${eqNome(d.coletes,'b',d)}: ${esc(d.b.join(', '))}</span>`;
  const head=p.de?`Alteração ao jogo de ${fdt(p.de.slice(1,5)+'-'+p.de.slice(5,7)+'-'+p.de.slice(7))}`:`Novo jogo a ${fdt(d.data)}`;
  if(d.cancelado)return `<b>${head}</b><br><span class="tag" style="margin:0">Não houve jogo${d.motivo?' · '+esc(d.motivo):''}</span>`;
  const R={V:'Vitória',E:'Empate',D:'Derrota'},o=p.antigo||null,ch=[];
  if(o&&!o.cancelado){if(o.r!==d.r)ch.push('resultado: '+R[o.r]+' → '+R[d.r]);
    const out=[...o.a,...o.b].filter(n=>![...d.a,...d.b].includes(n)),inn=[...d.a,...d.b].filter(n=>![...o.a,...o.b].includes(n));
    if(out.length||inn.length)ch.push('jogadores: '+(inn.length?'entra '+inn.join(', '):'')+(inn.length&&out.length?'; ':'')+(out.length?'sai '+out.join(', '):''));
    const la=(d.atr||[]).filter(n=>!(o.atr||[]).includes(n)),lo=(o.atr||[]).filter(n=>!(d.atr||[]).includes(n));
    if(la.length||lo.length)ch.push('atrasos: '+[...la.map(n=>'+'+n),...lo.map(n=>'−'+n)].join(', '));
    if(d.data!==o.data)ch.push('data: '+fdt(o.data)+' → '+fdt(d.data))}
  return `<b>${head}</b> · ${eqNome(d.coletes,'a',d)}: ${R[d.r]}${d.atr&&d.atr.length?' · atrasados: '+esc(d.atr.join(', ')):''}<br><span class="tag" style="margin:0">${o?(ch.length?'Muda '+esc(ch.join(' · ')):'Sem diferenças face ao registo atual'):esc(eqNome(d.coletes,'a',d))+': '+esc(d.a.join(', '))+'<br>'+esc(eqNome(d.coletes,'b',d))+': '+esc(d.b.join(', '))}</span>`;
}
function renderPending(){
  const box=$('ppanel');
  const list=Object.entries(propostas).filter(([,p])=>p.tipo!=='pagamento'&&p.tipo!=='lock'&&p.tipo!=='desistencia'&&(isAdm()?p.estado==='pendente':p.por===me.id)).sort((a,b)=>a[1].t-b[1].t);
  const n=Object.values(propostas).filter(p=>p.tipo!=='pagamento'&&p.estado==='pendente').length;
  const tab=document.querySelector('#nav a[data-k="jogos"]');
  if(tab){const old=tab.querySelector('.badge');if(old)old.remove();if(isAdm()&&n)tab.insertAdjacentHTML('beforeend',`<span class="badge">${n}</span>`)}
  const qt=document.querySelector('#nav a[data-k="pagamentos"]'),qn=Object.values(propostas).filter(p=>p.tipo==='pagamento'&&p.estado==='pendente').length;
  if(qt){const old=qt.querySelector('.badge');if(old)old.remove();if(isTes()&&qn)qt.insertAdjacentHTML('beforeend',`<span class="badge">${qn}</span>`)}
  box.classList.toggle('hide',!list.length);if(!list.length)return;
  keepSel(box,()=>box.innerHTML=`<h2 style="margin:0 0 6px">${isAdm()?'Para aprovar ('+list.length+')':'Os meus registos enviados'}</h2><ul class="plist">`+list.map(([id,p])=>`<li style="flex-wrap:wrap;align-items:flex-start"><span style="flex:1 1 16em">${propSummary(p)}<br><span class="tag" style="margin:0">${isAdm()?'Enviado por '+esc(p.autor||'apontador')+' · ':''}${new Date(p.t).toLocaleString('pt-PT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${p.estado==='rejeitada'?' · <b class="owe">Rejeitado</b>'+(p.nota?': '+esc(p.nota):''):isAdm()?'':' · à espera de aprovação'}</span></span><span class="mini" style="flex-wrap:wrap">${isAdm()&&p.tipo==='substituto'?`<select data-sk2="${id}" aria-label="Skill do substituto" style="width:5.5em;min-height:36px">${subSkOpts(subBase(p.doc.nome,p.alvo))}</select>`:''}${isAdm()?`<input type="text" data-nota="${id}" placeholder="Nota (se rejeitar)" style="width:11em;min-height:36px"><button class="btn ok" data-pa="${id}">Aprovar</button><button class="btn no" data-pr2="${id}">Rejeitar</button>`:`<button class="btn" data-pc="${id}">${p.estado==='rejeitada'?'Dispensar':'Cancelar envio'}</button>`}</span></li>`).join('')+'</ul>');
}
async function aprovarProp(id,sk){const p=propostas[id];if(!p)return;let ok;
  if(p.tipo==='substituto'&&(sk===undefined||sk===null||sk===''))return note('Atribui a skill (0 a 5) ao substituto antes de aprovar.');
  if(p.tipo==='jogo'){ok=await save('jogos/'+p.alvo,p.doc);if(ok&&p.de&&p.de!==p.alvo)try{await db.doc('jogos/'+p.de).delete()}catch(x){}
    if(ok&&p.doc&&p.doc.r)avisaResultado(p.alvo)}   /* resultado aprovado: aviso a todos */
  else if(p.tipo==='substituto'){const c=conv[p.alvo]||{},kn0=subNorm(p.doc.nome);ok=await save('conv/'+p.alvo,{...c,subs:[...(c.subs||[]),{nome:kn0.nome,por:p.autor||'',...(kn0.curto?{curto:kn0.curto}:{})}]})&&await saveSubSk(p.alvo,kn0.nome,+sk)}
  else{const c=conv[p.alvo]||{};ok=await save('conv/'+p.alvo,{...c,equipas:p.doc});if(ok){await preRegistar(p.alvo,p.doc);avisaEquipas(p.alvo)}}
  if(ok)try{await db.doc('propostas/'+id).delete()}catch(x){}}
$('ppanel').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pa&&isAdm()){b.disabled=true;await aprovarProp(b.dataset.pa,(document.querySelector(`#ppanel [data-sk2="${b.dataset.pa}"]`)||{}).value);b.disabled=false}
  if(b.dataset.pr2&&isAdm()){const id=b.dataset.pr2,nota=(document.querySelector(`[data-nota="${id}"]`)||{}).value||'';await save('propostas/'+id,{...propostas[id],estado:'rejeitada',nota:nota.trim()})}
  if(b.dataset.pc){const p=propostas[b.dataset.pc];if(p&&p.por===me.id)try{await db.doc('propostas/'+b.dataset.pc).delete()}catch(x){note('Não foi possível cancelar.')}}
});

