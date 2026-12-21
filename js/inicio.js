/* Futeboladas FC — Início: resumo, Clássico da semana, festa do resultado e missões do mês */
/* ---------- Início: o essencial ao abrir a app ---------- */
var itab='inicio';
document.addEventListener('change',e=>{if(e.target.name!=='itab')return;itab=e.target.value;document.body.classList.toggle('inicio',itab==='inicio');for(const d of document.querySelectorAll('[data-it]'))d.classList.toggle('hide',d.dataset.it!==itab);window.scrollTo({top:0});if(itab==='tabela')requestAnimationFrame(animarTabela)});
/* ao abrir a tabela: cada linha parte da posição que tinha antes do último jogo e desliza até à atual (verde a subir, vermelho a descer) */
function animarTabela(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const tb=$('tab').tBodies[0];if(!tb)return;const R=[...tb.rows];if(!R.length||!R[0].offsetHeight)return;
  const O=R.map((r,i)=>({r,i,a:r.dataset.ant===''?null:+r.dataset.ant}));
  const ord=O.slice().sort((x,y)=>(x.a??1e9)-(y.a??1e9)||x.i-y.i);ord.forEach((o,k)=>o.oi=k);
  if(!O.some(o=>o.oi!==o.i))return;const top=R.map(r=>r.offsetTop);
  for(const o of O){const dy=top[o.oi]-top[o.i];
    if(!dy){for(const c of o.r.cells)c.animate([{opacity:.35},{opacity:.35,offset:.2},{opacity:1}],{duration:1400,easing:'ease-out'});continue}
    const cor=dy>0?'color-mix(in srgb,var(--win) 22%,transparent)':'color-mix(in srgb,var(--loss) 18%,transparent)';
    for(const c of [...o.r.cells].slice(1)){c.style.position='relative';c.style.zIndex=dy>0?3:2;
      c.animate([{transform:`translateY(${dy}px)`,backgroundColor:cor},{transform:`translateY(${dy}px)`,backgroundColor:cor,offset:.2},{transform:'translateY(0)',backgroundColor:cor,offset:.8},{transform:'translateY(0)'}],{duration:2000,easing:'cubic-bezier(.45,0,.2,1)'}).onfinish=()=>{c.style.zIndex='';c.style.position=''}}
    const b=o.r.querySelector('.mv');if(b)b.animate([{transform:'scale(0)',opacity:0},{transform:'scale(0)',opacity:0,offset:.75},{transform:'scale(1.5)',opacity:1,offset:.88},{transform:'scale(1)',opacity:1}],{duration:2200,easing:'ease-out'})}}
function proxJogoData(){let n=nextThu(today());if(n===today()&&jogoComecou(n))n=addD(n,7);return n}
function renderHome(){
  document.body.classList.toggle('inicio',curView==='classificacao'&&itab==='inicio');
  for(const r of document.querySelectorAll('.itabs input'))r.checked=r.value===itab;
  for(const d of document.querySelectorAll('[data-it]'))d.classList.toggle('hide',d.dataset.it!==itab);
  const mp=myPlayer(),n=proxJogoData(),P=presence(n),c=P.go.length+P.subs.length,mine=mp&&P.map[mp];
  const notOpen=convNotOpen(n),closed=convClosed(n),t=eqEfetivas(n),dd=DIA[dobj(n).getDay()];
  let estado='',acoes='';
  const sj=semJogo(n);
  if(sj)$('hnext').innerHTML=`<div class="card sjc" style="margin-bottom:12px"><a class="hnext" href="#convocatoria"><span class="hn-d"><b>${+n.slice(8)}</b><span>${MES[+n.slice(5,7)-1].slice(0,3)}</span></span><span class="hn-t"><span class="tag" style="margin:0">Sem jogo · ${dd}</span><b>Não há jogo ${n===today()?'hoje':'esta quinta'}</b>${sj.motivo?`<span>${esc(sj.motivo)}</span>`:''}<span class="tag" style="margin:0">Próximo jogo: quinta, ${fdtc(proxJogoReal(addD(n,7)))}</span></span><span class="hn-go">›</span></a></div>`;
  else{
  if(mp){
    if(t&&t.a&&(t.a.includes(mp)||t.b.includes(mp))){const k=t.a.includes(mp)?'a':'b';estado=`Jogas na <b>${eqNome(t.coletes,k,t)}</b>.`}
    else if(t&&t.modo==='capitaes')estado=`Capitães sorteados: <b>${esc(shortName(t.capA))}</b> e <b>${esc(shortName(t.capB))}</b>.`;
    else if(mine&&mine.fora)estado=`Estás marcado como fora (${foraTxt(mine.fora)}).`;
    else if(mine)estado=mine.vai?(P.go.includes(mp)?'Estás confirmado ✅':`Estás em lista de espera (${P.wait.indexOf(mp)+1}.º).`):'Disseste que não vais.';
    else estado=notOpen?'As inscrições abrem segunda às 08:30.':closed?'Não respondeste a tempo.':'Ainda não respondeste.';
    if(!notOpen&&!closed&&!t&&!(mine&&mine.fora))acoes=`<div class="row" style="gap:8px;margin-top:12px"><button class="btn ${mine&&mine.vai?'ok':''}" type="button" data-hv="1" style="flex:1">Vou</button><button class="btn ${mine&&!mine.vai?'pri':''}" type="button" data-hv="0" style="flex:1">Não vou</button></div>`}
  $('hnext').innerHTML=`<div class="card" style="margin-bottom:12px"><a class="hnext" href="#convocatoria"><span class="hn-d"><b>${+n.slice(8)}</b><span>${MES[+n.slice(5,7)-1].slice(0,3)}</span></span><span class="hn-t"><span class="tag" style="margin:0">Próximo jogo · ${dd} às 21h00</span><b>${notOpen?'Inscrições ainda fechadas':t?'Equipas publicadas':`${c}/${MAXJ} confirmados`}</b><span>${estado}</span></span><span class="hn-go">›</span></a>${acoes}</div>`;
  }
  /* avisos pessoais */
  const av=[];
  if(mp){const r=roster.find(x=>x.nome===mp),k=today().slice(0,7);
    if(r&&typeof cellState==='function'){const dev=monthsList().filter(m=>m<=k&&cellState(r,m)==='falta');if(dev.length)av.push(['💶',`${dev.length>1?'Tens '+dev.length+' quotas por pagar':'Quota de '+mname(dev[0]).split(' ')[0]+' por pagar'} (${euro(dev.reduce((x,m)=>x+feeOf(m),0))})`,'#pagamentos'])}
    for(const f of minhaFora())av.push(['✈️',`Ausência marcada: ${foraTxt(f)}`,'#convocatoria'])
    for(const g of games.filter(g=>MVP.by[g.id]&&MVP.by[g.id].open&&MVP.by[g.id].cand.includes(mp)&&!(((mvpvotos[me.id]||{}).v||{})[g.id])))av.unshift(['🏆',`Vota no MVP do jogo de ${fdtc(g.data)}`,'#jogo'])}
  $('havisos').innerHTML=av.length?`<div class="card hav" style="margin-bottom:14px">${av.map(([i,tx,h])=>`<a href="${h}"${h==='#jogo'?' data-goitab="jogo"':''}><span>${i}</span><span>${esc(tx)}</span><span class="hn-go">›</span></a>`).join('')}</div>`:'';
  /* crónica do último jogo */
  {const u=[...games].filter(played).sort((a,b)=>a.data<b.data?1:-1)[0];$('hres').innerHTML=placarHTML(u,true)}
  const ult=[...games].filter(played).sort((a,b)=>a.data<b.data?1:-1)[0],C=ult?cronica(ult):null;
  $('hcron').innerHTML=C?`<div class="card" style="margin-bottom:14px">${cronicaHTML(ult)}<div class="row" style="justify-content:space-between;margin-top:12px"><a href="#jogos" class="tag" data-hcron="${ult.id}" style="margin:0">Ver o jogo em Jogos ›</a><button class="btn shb" aria-label="Partilhar" title="Partilhar" type="button" data-shg="${ult.id}"><svg class="shi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.5V3.5M7.5 7.5 12 3l4.5 4.5M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7.5A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>`:(MVP&&$('mvpA').innerHTML?'':'<div class="card"><p style="margin:0">Ainda não há jogos com resultado nesta época.</p></div>');

}
document.addEventListener('click',e=>{
  const v=e.target.closest('[data-hv]');if(v){e.preventDefault();cAuto=false;cdate=proxJogoData();renderConv();const b=$('mine').querySelector(`[data-v="${v.dataset.hv}"]`);if(b&&!b.disabled)b.click();setTimeout(renderHome,600);return}
  const gi=e.target.closest('[data-goitab]');if(gi){e.preventDefault();itab=gi.dataset.goitab;const h=gi.getAttribute('href');if(h==='#classificacao'&&location.hash!==h)location.hash=h;renderHome();window.scrollTo({top:0});return}
  const h=e.target.closest('[data-hcron]');if(h){const g=games.find(x=>x.id===h.dataset.hcron);if(g){gview='todos';month=mkey(g.data);gsel=g.id}}});
/* ---------- Clássico da semana: o duelo com mais história entre dois jogadores em lados opostos ---------- */
function classico(A,B){let best=null;const G=careerGames();
  for(const p of A){if(p===SUB||!inRoster(p))continue;const c=career(p,G);
    for(const q of B){if(q===SUB||!inRoster(q))continue;const o=c.opp[q];if(!o||o.j<4)continue;
      const sc=o.j*2-Math.abs(o.v-o.d);/* muitos jogos e equilibrado = melhor clássico */
      if(!best||sc>best.sc)best={p,q,j:o.j,v:o.v,d:o.d,e:o.j-o.v-o.d,sc}}}
  if(best&&best.v<best.d)best={...best,p:best.q,q:best.p,v:best.d,d:best.v};return best}
const classicoTxt=k=>k?`⚔️ Clássico da semana: <b>${esc(shortName(k.p))}</b> vs <b>${esc(shortName(k.q))}</b> · ${k.v}–${k.d}${k.e?` (${k.e} empate${k.e>1?'s':''})`:''} em ${k.j} jogos frente a frente`:'';

/* ---------- Festa (ou consolo) na primeira vez que abres a app depois do resultado ---------- */
function festaResultado(){const mp=myPlayer();if(!mp)return;if(document.getElementById('novid')||document.querySelector('.sheet:not(.hide)')){setTimeout(festaResultado,1500);return}
  const g=[...games].filter(played).sort((a,b)=>a.data<b.data?1:-1)[0];if(!g||Date.now()-dobj(g.data)>6*864e5)return;
  const k=sideOf(g,mp);if(!k)return;let visto='';try{visto=localStorage.getItem('festa')||''}catch(x){}if(visto===g.id)return;
  try{localStorage.setItem('festa',g.id)}catch(x){}
  const r=resOf(g,k),eqn=eqNome(g.coletes,k,g);let h=0;for(const ch of g.id+mp)h=(h*31+ch.charCodeAt(0))>>>0;const pick=L=>L[h%L.length];
  const msg=r==='V'?pick([`Vitória! A ${eqn} levou a melhor 🎉`,`Ganhaste! Hoje pagas tu a rodada? 🍻`,`Três pontos para a conta. Bem jogado! 🏆`])
    :r==='E'?pick(['Empate. Ninguém chora, ninguém festeja. 🤝','Tudo igual. Para a semana desempata-se! ⚖️'])
    :pick(['Hoje não deu. Para a semana há mais! 💪','Derrota, mas o importante é o jantar depois. 🍽️','Perdeste, mas ninguém tira o que correste. Força! 🔥']);
  const t=document.createElement('div');t.className='festa-t';t.setAttribute('role','status');t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.classList.add('on'),30);setTimeout(()=>{t.classList.remove('on');setTimeout(()=>t.remove(),400)},4200);
  if(r!=='V'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const c=document.createElement('canvas');c.className='festa-c';c.width=innerWidth*devicePixelRatio;c.height=innerHeight*devicePixelRatio;document.body.appendChild(c);
  const x=c.getContext('2d'),N=140,cores=['#b3141b','#c9a04a','#ffffff','#2e8b57','#f3d9a4'],P=[];
  for(let i=0;i<N;i++)P.push({x:Math.random()*c.width,y:-Math.random()*c.height*.5,vx:(Math.random()-.5)*4*devicePixelRatio,vy:(2+Math.random()*4)*devicePixelRatio,r:(4+Math.random()*5)*devicePixelRatio,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cores[i%cores.length]});
  const t0=performance.now();(function f(t){const dt=t-t0;x.clearRect(0,0,c.width,c.height);
    for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=.05*devicePixelRatio;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-dt/3200);x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()}
    if(dt<3200)requestAnimationFrame(f);else c.remove()})(t0)}

/* ---------- Missões do mês: 3 desafios iguais para todos, só com dados públicos (jogos, respostas, atrasos, MVP) ---------- */
function quintasMes(k){const L=[];let d=nextThu(k+'-01');while(d.slice(0,7)===k){if(!games.some(g=>g.data===d&&g.cancelado))L.push(d);d=addD(d,7)}return L}
const MISSOES={
  facil:[
    {id:'j3',t:'Joga 3 jogos este mês',f:(n,k,G)=>[G.filter(g=>sideOf(g,n)).length,Math.min(3,quintasMes(k).length)]},
    {id:'resp',t:'Responde à convocatória em todas as semanas',f:(n,k)=>{const Q=quintasMes(k);return [Q.filter(d=>presence(d).map[n]).length,Q.length]}},
    {id:'hora',t:'Joga 2 jogos sem chegar atrasado',f:(n,k,G)=>[G.filter(g=>sideOf(g,n)&&!(g.atr||[]).includes(n)).length,2]}],
  media:[
    {id:'v2',t:'Ganha 2 jogos este mês',f:(n,k,G)=>[G.filter(g=>{const s=sideOf(g,n);return s&&resOf(g,s)==='V'}).length,2]},
    {id:'col',t:'Joga com 8 colegas diferentes na tua equipa',f:(n,k,G)=>{const S=new Set();for(const g of G){const s=sideOf(g,n);if(s)for(const m of g[s])if(m!==n&&m!==SUB)S.add(m)}return [S.size,8]}},
    {id:'tod',t:'Não faltes a nenhuma quinta do mês',f:(n,k,G)=>[G.filter(g=>sideOf(g,n)).length,quintasMes(k).length]},
    {id:'cedo',t:'Responde à convocatória até terça, todas as semanas',f:(n,k)=>{const Q=quintasMes(k);return [Q.filter(d=>{const x=presence(d).map[n];return x&&x.t<=new Date(addD(d,-2)+'T23:59:59').getTime()}).length,Q.length]}}],
  dificil:[
    {id:'s3',t:'Ganha 3 jogos seguidos',f:(n,k,G)=>{let b=0,c=0;for(const g of G){const s=sideOf(g,n);if(!s)continue;c=resOf(g,s)==='V'?c+1:0;b=Math.max(b,c)}return [b,3]}},
    {id:'mvp',t:'Sê eleito MVP de um jogo',f:(n,k,G)=>[G.filter(g=>(MVP.win[g.id]||[]).includes(n)).length,1]},
    {id:'inv',t:'Não percas nenhum jogo do mês (mínimo 3)',f:(n,k,G)=>{const R=G.map(g=>{const s=sideOf(g,n);return s?resOf(g,s):null}).filter(Boolean);return [R.includes('D')?0:R.length,3]}}]};
function missoesDe(k){let h=0;for(const ch of k)h=(h*31+ch.charCodeAt(0))>>>0;return ['facil','media','dificil'].map((n,i)=>MISSOES[n][(h+i*7)%MISSOES[n].length])}
function missoesEstado(n,k){const G=games.filter(g=>played(g)&&g.data.startsWith(k)).sort((a,b)=>a.data<b.data?-1:1);
  return missoesDe(k).map((m,i)=>{const [cur,tgt]=m.f(n,k,G);return {...m,nivel:['Fácil','Média','Difícil'][i],cur:Math.min(cur,tgt),tgt,ok:tgt>0&&cur>=tgt}})}
/* meses com missões (desde o 1.º jogo na app) com quantas cada jogador completou */
function missoesHist(n){const ks=[...new Set(games.filter(played).map(g=>g.data.slice(0,7)))].sort(),cur=today().slice(0,7);if(!ks.includes(cur))ks.push(cur);
  return ks.map(k=>({k,n:missoesEstado(n,k).filter(x=>x.ok).length,curso:k===cur}))}
function renderMissoes(){const box=$('hmiss');if(!box)return;const mp=myPlayer();if(!mp){box.innerHTML='';return}
  const k=today().slice(0,7),M=missoesEstado(mp,k),ok=M.filter(x=>x.ok).length;
  const anel=m=>{const p=m.tgt?m.cur/m.tgt:0,C=2*Math.PI*9;return `<svg class="mring${m.ok?' ok':''}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-p)}"/>${m.ok?'<path d="M8 12.5l2.5 2.5L16 9.5"/>':''}</svg>`};
  box.innerHTML=`<button type="button" class="card mline" id="missgo" aria-label="Missões de ${MES[+k.slice(5)-1].toLowerCase()}: ${ok} de 3 completas. Ver detalhes"><span>🎯</span><b>Missões<span class="mdz"> de ${MES[+k.slice(5)-1].toLowerCase()}</span></b><span class="mrings">${M.map(anel).join('')}</span><span class="tag" style="margin:0">${ok}/3</span><span class="hn-go">›</span></button>`}
function abrirMissoes(){const mp=myPlayer();if(!mp)return;const k=today().slice(0,7),M=missoesEstado(mp,k),fim=new Date(+k.slice(0,4),+k.slice(5),0).getDate()-new Date().getDate();
  const el=document.createElement('div');el.className='sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Missões do mês');
  el.innerHTML=`<div class="pcard miss"><button class="pc-x" type="button" data-mx aria-label="Fechar">✕</button><h2 style="margin:0 44px 2px 0">🎯 Missões de ${MES[+k.slice(5)-1].toLowerCase()}</h2><p class="tag" style="margin:0 0 8px">${M.filter(x=>x.ok).length} de 3 completas · ${fim>0?'faltam '+fim+' dia'+(fim>1?'s':''):'último dia'}. Não dão pontos: dão um selo no teu cartão.</p>
  ${M.map(m=>`<div class="ms${m.ok?' ok':''}"><span class="ms-l">${m.ok?'✓':m.nivel[0]}</span><span class="ms-t"><b>${esc(m.t)}</b><i style="--p:${m.tgt?Math.round(m.cur/m.tgt*100):0}%"></i></span><span class="ms-n">${m.cur}/${m.tgt}</span></div>`).join('')}</div>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';
  el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-mx]')){el.remove();document.body.style.overflow=''}})}
document.addEventListener('click',e=>{if(e.target.closest('#missgo'))abrirMissoes()});
/* placar do jogo: as duas equipas, quem ganhou e (opcional) quem jogou */
function placarHTML(g,comNomes){if(!g||!played(g))return'';const INVR={V:'D',E:'E',D:'V'},RL={V:'Vitória',E:'Empate',D:'Derrota'};
  const lado=k=>{const r=k==='a'?g.r:INVR[g.r],nm=g.coletes?eqNome(g.coletes,k):'Equipa do '+shortName((g.modo!=='auto'&&g[k][0]!==SUB?g[k][0]:g[k].find(n=>n!==SUB))||'');
    return `<div class="pl-l${r==='V'?' win':''}"><span class="pl-r ${r}">${r==='V'?'🏆 ':''}${RL[r]}</span><b>${esc(nm)}</b>${comNomes?`<span class="pl-n">${g[k].map(n=>esc(shortName(n))).join(' · ')}</span>`:''}</div>`};
  return `<div class="card placar" style="margin-bottom:12px"><span class="tag" style="margin:0 0 8px;display:block;text-align:center">${DIA[dobj(g.data).getDay()].replace(/^./,c=>c.toUpperCase())}, ${fdt(g.data)} · resultado final</span><div class="plc">${lado('a')}<span class="pl-vs">vs</span>${lado('b')}</div></div>`}
