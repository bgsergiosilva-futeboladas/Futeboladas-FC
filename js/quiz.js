/* Futeboladas FC — Pergunta da semana (quiz) */
/* ---------- Pergunta da semana (quiz): 1 pergunta por semana, gerada dos dados dos jogos até à segunda dessa semana.
   Aberta de segunda 00:00 a domingo 23:59. Cada um responde uma vez; a resposta fica no seu documento de convocatória
   (votos/<conta>, chave quiz.<segunda>), que todos os membros já leem, por isso o ranking calcula-se na app, sem mexer no Supabase.
   O admin pode trocar a pergunta da semana (config/quiz.troca[<segunda>] = n) ou tirá-la (config/quiz.off[<segunda>] = true). */
let quizCfg={},quizSel=null,quizCache={},quizHistOk=false;
const quizWk=(d=today())=>{const o=dobj(d);return addD(d,-((o.getDay()+6)%7))};
const quizFecho=wk=>new Date(addD(wk,6)+'T23:59:59').getTime();
const quizTroca=wk=>+(((quizCfg.troca||{})[wk])||0);
const quizOff=wk=>!!((quizCfg.off||{})[wk]);
const qNm=n=>shortName(n);
const qShuffle=(L,rnd)=>{const a=L.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* a resposta certa tem de ser única; as outras opções são os que vêm logo a seguir (para não ser óbvio) */
function qTop(L,txt,ops){L=L.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);if(L.length<4||L[0][1]===L[1][1])return null;
  return {ok:L[0][0],ops:L.slice(0,ops||4).map(x=>x[0]),val:L[0][1],txt}}
/* números: certo + 3 vizinhos plausíveis */
function qNum(v,rnd,passo){passo=passo||Math.max(1,Math.round(v*.12));const s=new Set([v]);let k=1;
  const off=qShuffle([-2,-1,1,2,3],rnd);for(const o of off){if(s.size>=4)break;const x=v+o*passo;if(x>=0)s.add(x)}while(s.size<4)s.add(v+passo*(k++)+3);return [...s].sort((a,b)=>a-b).map(String)}
const QUIZ_T=[
  ['jogos',D=>qTop(D.act.map(n=>[n,D.c(n).J]),'Quem tem mais jogos nas Futeboladas desde 2024/25?'),x=>`${qNm(x.ok)} lidera com ${x.val} jogos. Assiduidade de funcionário público.`],
  ['vit',D=>qTop(D.act.map(n=>[n,D.c(n).V]),'Quem tem mais vitórias nas Futeboladas desde 2024/25?'),x=>`${qNm(x.ok)}, com ${x.val} vitórias. Habituado a ganhar.`],
  ['vitEp',D=>qTop(D.act.map(n=>[n,D.e(n).V]),'Quem tem mais vitórias esta época?'),x=>`${qNm(x.ok)}, com ${x.val} vitórias em ${EPOCA}.`],
  ['derEp',D=>qTop(D.act.map(n=>[n,D.e(n).D]),'Quem perdeu mais jogos esta época?'),x=>`${qNm(x.ok)}, com ${x.val} derrotas. O importante é participar.`],
  ['cap',D=>qTop(D.act.map(n=>[n,D.c(n).capJ]),'Quem foi capitão mais vezes desde 2024/25?'),x=>`${qNm(x.ok)}, ${x.val} vezes com a braçadeira.`],
  ['serie',D=>qTop(D.act.map(n=>[n,D.c(n).bestW]),'Quem fez a maior série de vitórias seguidas desde 2024/25?'),x=>`${qNm(x.ok)}: ${x.val} vitórias seguidas.`],
  ['muralha',D=>qTop(D.act.map(n=>[n,D.c(n).bestU]),'Quem esteve mais jogos seguidos sem perder desde 2024/25?'),x=>`${qNm(x.ok)}: ${x.val} jogos seguidos sem perder.`],
  ['assid',D=>{const L=D.act.map(n=>{let b=0,c=0;for(const g of D.G){if(sideOf(g,n)){c++;b=Math.max(b,c)}else c=0}return [n,b]});return qTop(L,'Quem jogou mais quintas seguidas, sem falhar nenhuma?')},x=>`${qNm(x.ok)}: ${x.val} jogos seguidos. Nem a sogra o segura.`],
  ['mvpEp',D=>{const L=D.act.map(n=>[n,D.e(n).mvp,D.e(n).J]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]);if(L.length<4||!L[0][1]||L[0][1]===L[1][1])return null;
    return {ok:L[0][0],ops:L.slice(0,4).map(x=>x[0]),val:L[0][1],txt:'Quem tem mais MVPs esta época?'}},x=>`${qNm(x.ok)}, eleito MVP ${x.val} ${x.val>1?'vezes':'vez'}.`],
  ['primeiro50',D=>{const L=[];for(const n of D.act){let c=0;for(const g of D.G)if(sideOf(g,n)&&++c===50){L.push([n,g.data]);break}}
    if(!L.length)return null;L.sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);if(L[1]&&L[1][1]===L[0][1])return null;
    const resto=D.act.filter(n=>n!==L[0][0]).map(n=>[n,D.c(n).J]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);if(resto.length<3)return null;
    return {ok:L[0][0],ops:[L[0][0],...resto],val:L[0][1],txt:'Quem foi o primeiro a chegar aos 50 jogos?'}},x=>`${qNm(x.ok)}, a ${fdt(x.val)}. E houve bolo?`],
  ['estreia',D=>{const g=D.G[0];if(!g)return null;const ali=D.act.filter(n=>sideOf(g,n)),fora=D.act.filter(n=>!sideOf(g,n));if(!ali.length||fora.length<3)return null;
    const ok=ali[Math.floor(D.rnd()*ali.length)];return {ok,ops:[ok,...qShuffle(fora,D.rnd).slice(0,3)],val:g.data,txt:`Destes, quem jogou no primeiro jogo registado na app (${fdt(g.data)})?`}},x=>`${qNm(x.ok)} estava lá, a ${fdt(x.val)}. Os outros três ainda não.`],
  ['numJogos',D=>{const L=D.act.filter(n=>D.c(n).J>=10);if(!L.length)return null;const n=L[Math.floor(D.rnd()*L.length)],v=D.c(n).J;
    return {ok:String(v),ops:qNum(v,D.rnd),val:v,p:n,txt:`Quantos jogos já fez o ${qNm(n)} nas Futeboladas desde 2024/25?`}},x=>`${x.val} jogos. ${x.val>=50?'Membro Gold, com direito a respeito.':x.val>=40?'Já cheira a Gold.':'Ainda tem muito para correr.'}`],
  ['numVitEp',D=>{const L=D.act.filter(n=>D.e(n).J>=6);if(!L.length)return null;const n=L[Math.floor(D.rnd()*L.length)],v=D.e(n).V;
    return {ok:String(v),ops:qNum(v,D.rnd,1),val:v,p:n,txt:`Quantas vitórias tem o ${qNm(n)} esta época?`}},x=>`${x.val} ${x.val===1?'vitória':'vitórias'} em ${EPOCA}.`],
  ['totalJogos',D=>{const v=D.G.length;if(v<20)return null;return {ok:String(v),ops:qNum(v,D.rnd,Math.max(3,Math.round(v*.08))),val:v,txt:'Quantos jogos já se jogaram nas Futeboladas desde 2024/25?'}},x=>`${x.val} jogos. São muitas quintas-feiras.`],
  ['dupla',D=>{for(const n of qShuffle(D.act,D.rnd)){const M=Object.entries(D.c(n).mates).filter(([m])=>D.act.includes(m)).map(([m,x])=>[m,x.v]);const q=qTop(M,`Com quem é que o ${qNm(n)} ganhou mais vezes, lado a lado?`);if(q&&q.val>=3)return {...q,p:n}}return null},x=>`${qNm(x.p)} e ${qNm(x.ok)}: ${x.val} vitórias juntos. Dupla de respeito.`],
  ['carrasco',D=>{for(const n of qShuffle(D.act,D.rnd)){const M=Object.entries(D.c(n).opp).filter(([m])=>D.act.includes(m)).map(([m,x])=>[m,x.d]);const q=qTop(M,`Contra quem é que o ${qNm(n)} perdeu mais vezes?`);if(q&&q.val>=3)return {...q,p:n}}return null},x=>`O ${qNm(x.ok)} já ganhou ${x.val} vezes ao ${qNm(x.p)}. Um carrasco.`],
  ['fregues',D=>{for(const n of qShuffle(D.act,D.rnd)){const M=Object.entries(D.c(n).opp).filter(([m])=>D.act.includes(m)).map(([m,x])=>[m,x.v]);const q=qTop(M,`Contra quem é que o ${qNm(n)} ganhou mais vezes?`);if(q&&q.val>=3)return {...q,p:n}}return null},x=>`${qNm(x.p)} já ganhou ${x.val} vezes ao ${qNm(x.ok)}. Freguês da casa.`],
  ['coletes',D=>{const L=D.Gep.filter(g=>g.coletes==='a'||g.coletes==='b');if(L.length<5)return null;let c=0,s=0,e=0;for(const g of L){const r=g.coletes==='a'?g.r:INV[g.r];if(r==='V')c++;else if(r==='D')s++;else e++}
    const ok=c>s?'Coletes':s>c?'S/ Coletes':'Empatados';return {ok,ops:['Coletes','S/ Coletes','Empatados'],val:[c,s,e],txt:'Esta época, quem ganhou mais jogos: os Coletes ou os S/ Coletes?'}},x=>`Coletes ${x.val[0]}, S/ Coletes ${x.val[1]}${x.val[2]?', '+x.val[2]+' empate'+(x.val[2]>1?'s':''):''}.`]
];
/* ordem fixa e baralhada dos tipos; cada semana avança um, e cada troca do admin avança mais um */
/* o quiz arranca depois de saírem as brincadeiras de dezembro (Prendas e Gala até 6 jan) */
const QUIZ_INI='2027-01-11';
const QUIZ_ORD=qShuffle(QUIZ_T.map((_,i)=>i),seeded('futeboladas-quiz'));
function quizQ(wk,n){n=n==null?quizTroca(wk):n;if(!quizHistOk)return null;const ck=wk+'|'+n+'|'+games.length+'|'+Object.keys(hist).length+'|'+roster.length+'|'+Object.keys(MVP.win).length;if(quizCache[ck]!==undefined)return quizCache[ck];
  const G=careerGames().filter(g=>g.data<wk).map(g=>{const j=games.find(x=>x.id&&x.id===g.id);return j&&j.coletes?{...g,coletes:j.coletes}:g}),Gep=G.filter(g=>g.ep===EPOCA);
  const act=roster.filter(r=>r.ativo!==false).map(r=>r.nome),cc={},ce={};
  const D={G,Gep,act,c:x=>cc[x]||(cc[x]=career(x,G)),e:x=>ce[x]||(ce[x]=career(x,Gep))};
  /* não repete o tipo das 3 semanas anteriores; cada troca do admin salta 7 tipos à frente */
  const sem=Math.round((dobj(wk)-dobj(QUIZ_INI))/6048e5),T=QUIZ_T.length,usados=new Set();
  for(let i=1;i<=3&&sem-i>=0;i++){const p=quizQ(addD(wk,-7*i),0);if(p)usados.add(p.id)}
  let q=null;
  for(let pass=0;pass<2&&!q;pass++)for(let k=0;k<T&&!q;k++){const i=QUIZ_ORD[(((sem+n*7+k)%T)+T)%T],[id,f,inf]=QUIZ_T[i];if(!pass&&usados.has(id))continue;D.rnd=seeded('quiz|'+wk+'|'+n+'|'+id);
    const r=f(D);if(r){const ops=/^\d+$/.test(r.ops[0])?r.ops:qShuffle(r.ops,D.rnd);q={...r,id,ops,sig:id+'|'+(r.p||'')+'|'+r.ok,info:inf(r)}}}
  return quizCache[ck]=q}
/* estado do jogador na semana: null (não começou), {start} (começou e ainda não respondeu: app bloqueada), {start,r} (respondeu) */
const quizMine=wk=>(((votos[me.id]||{}).quiz||{})[wk])||null;
/* 2 minutos para responder, contados desde o «Começar» gravado no servidor; depois disso conta como falhada («acabou o tempo») */
const QUIZ_MAX=120e3;
const quizRespondeu=a=>!!a&&a.r!=null;
const quizEsgotou=a=>!!a&&!quizRespondeu(a)&&Date.now()>a.start+QUIZ_MAX;
const quizTarde=a=>quizRespondeu(a)&&a.t-a.start>QUIZ_MAX+5e3;
const quizFeito=a=>quizRespondeu(a)||quizEsgotou(a);
const quizOk=(wk,a)=>{if(!quizRespondeu(a)||quizTarde(a))return false;const q=quizQ(wk,a.n||0);return q&&q.sig===a.q?a.r===q.ok:!!a.ok};
/* bloqueado: começou, não respondeu e a semana ainda está aberta (vale em qualquer telemóvel, porque o início fica gravado no servidor) */
const quizPreso=()=>{if(!me.id||!myPlayer()||quizWk()<QUIZ_INI)return false;const wk=quizWk(),a=quizMine(wk);return !!a&&!quizFeito(a)&&Date.now()<=quizFecho(wk)};
const quizResta=a=>Math.max(0,Math.ceil((a.start+QUIZ_MAX-Date.now())/1000));
/* respostas de todos: conta como certa se bate com a pergunta dessa semana (se os dados mudaram entretanto, vale o que a app disse na altura).
   Quem começou e não respondeu até domingo conta como falhada. */
function quizRespostas(wk){const out=[],fechou=Date.now()>quizFecho(wk);for(const v of Object.values(votos)){const a=v&&v.quiz&&v.quiz[wk];if(!a||!v.jogador||!inRoster(v.jogador))continue;
  if(!quizRespondeu(a)){if(fechou||quizEsgotou(a))out.push({nome:v.jogador,r:null,ok:false,t:a.start});continue}
  out.push({nome:v.jogador,r:a.r,ok:quizOk(wk,a),t:a.t})}return out}
function quizRanking(){const s0=quizWk((games.filter(played).map(g=>g.data).sort()[0])||today()),ini=s0>QUIZ_INI?s0:QUIZ_INI,R={};const wks=new Set();
  for(const v of Object.values(votos))for(const wk of Object.keys((v&&v.quiz)||{}))if(wk>=ini&&wk<=quizWk())wks.add(wk);
  for(const wk of wks)for(const a of quizRespostas(wk)){const x=R[a.nome]=R[a.nome]||{nome:a.nome,ok:0,n:0};x.n++;if(a.ok)x.ok++}
  return Object.values(R).sort((a,b)=>b.ok-a.ok||a.n-b.n||a.nome.localeCompare(b.nome,'pt'))}
function quizCardHTML(){const mp=myPlayer();if(!mp||!loaded||quizWk()<QUIZ_INI)return'';const wk=quizWk(),a=quizMine(wk),q=a?quizQ(wk,a.n||0):quizOff(wk)?null:quizQ(wk);if(!q)return'';
  const R=quizRanking(),pos=R.findIndex(x=>x.nome===mp);
  const st=quizPreso()?'<span class="qz-new">⏱️ A decorrer</span>':quizFeito(a)?(quizOk(wk,a)?'✅ Acertaste':quizRespondeu(a)?'❌ Falhaste':'⏰ Sem tempo')+(pos>=0?` · ${pos+1}.º`:''):Date.now()>quizFecho(wk)?'Fechado':'<span class="qz-new">Responder</span>';
  return `<button class="card qzc" type="button" data-quiz aria-label="Quiz da semana"><span class="qz-i" aria-hidden="true">❓</span><b>Quiz semanal</b><span class="hn-go">›</span><small>${st}</small></button>`}
function renderQuiz(){const box=$('hquiz');if(!box)return;box.innerHTML=quizCardHTML();
  if(quizPreso()&&!document.querySelector('.sheet[data-quiz]'))quizAbrir();else quizRerender()}
const quizLbl=o=>/^\d+$/.test(o)?o:inRoster(o)?qNm(o):o;
const QZ_L=['A','B','C','D'];
function quizRankHTML(){const mp=myPlayer(),R=quizRanking();if(!R.length)return'';const i=R.findIndex(x=>x.nome===mp);
  const pod=R.slice(0,3),ord=pod.length===3?[pod[1],pod[0],pod[2]]:pod,med=x=>['🥇','🥈','🥉'][R.indexOf(x)];
  return `<div class="qz-sec"><h3>🏆 Ranking da época</h3><p>Só para a fama: não dá pontos na tabela.</p></div>
  <div class="qz-pod">${ord.map(x=>`<div class="p${R.indexOf(x)+1}${x.nome===mp?' me':''}">${avatar(x.nome,'qz-av')}<span class="m">${med(x)}</span><b>${esc(qNm(x.nome))}</b><small>${x.ok} de ${x.n}</small><i></i></div>`).join('')}</div>
  ${R.length>3?`<ol class="qz-rk" start="4">${R.slice(3,10).map((x,k)=>`<li class="${x.nome===mp?'me':''}"><span>${k+4}.º</span><b>${esc(qNm(x.nome))}</b><small>${x.ok} de ${x.n}</small></li>`).join('')}</ol>`:''}${i>=10?`<p class="qz-eu">Estás em <b>${i+1}.º</b> com ${R[i].ok} de ${R[i].n}.</p>`:''}`}
function quizTopo(wk,sub){return `<div class="qz-top"><span class="qz-badge" aria-hidden="true">?</span><div><span class="qz-k">Futeboladas FC</span><h2>Quiz semanal</h2><span class="qz-wk">${sub||`${fdtc(wk)} a ${fdtc(addD(wk,6))}`}</span></div></div>`}
function quizHTML(){const wk=quizWk(),a=quizMine(wk),q=a?quizQ(wk,a.n||0):quizOff(wk)?null:quizQ(wk),aberto=Date.now()<=quizFecho(wk);
  const hd=quizTopo(wk);
  if(!q)return hd+`<p class="qz-msg">Esta semana não há pergunta. Volta na segunda.</p>`+quizRankHTML();
  /* 1) ainda não começou: a pergunta fica escondida */
  if(!a){if(!aberto)return hd+'<p class="qz-msg">Esta pergunta já fechou.</p>'+quizRankHTML();
    return hd+`<p class="qz-intro">Uma pergunta sobre o grupo, tirada dos jogos desde 2024/25. Quatro opções, só uma certa.</p>
    <div class="qz-rules"><div><span>⏱️</span><b>2 minutos</b><small>Depois disso conta como errada</small></div><div><span>🔒</span><b>Sem fugir</b><small>A app fica neste ecrã até responderes</small></div><div><span>☝️</span><b>1 tentativa</b><small>A resposta não se muda</small></div></div>
    <button class="qz-go" type="button" data-qstart>Começar <span aria-hidden="true">▶</span></button><p class="qz-ft">Podes responder até domingo às 23h59.</p>`+quizRankHTML()+quizAdmHTML(wk)}
  /* 2) começou e ainda não respondeu: só a pergunta, sem sair */
  if(!quizFeito(a)){if(!aberto)return hd+'<p class="qz-msg">A semana fechou sem resposta. Conta como falhada.</p>'+quizRankHTML();
    const r=quizResta(a);
    return hd+`<div class="qz-timer${r<=15?' pouco':''}" data-qtm><div class="qz-bar"><i style="width:${r/1.2}%"></i></div><b>${r}s</b></div><p class="qz-q">${esc(q.txt)}</p><div class="qz-ops">${q.ops.map((o,k)=>`<button class="qz-op${o===quizSel?' sel':''}" type="button" data-qop="${esc(o)}"><span class="l">${QZ_L[k]}</span><span class="t">${esc(quizLbl(o))}</span></button>`).join('')}</div><button class="qz-go" type="button" data-qgo${quizSel?'':' disabled'}>Confirmar resposta</button><p class="qz-ft">🔒 Só sais daqui depois de responder. A resposta é final.</p>`}
  /* 3) respondeu (ou acabou o tempo): resultado e ranking */
  const resp=quizRespostas(wk).filter(x=>x.r!=null),cert=resp.filter(x=>x.ok).length,ok=quizOk(wk,a),tempo=!quizRespondeu(a)||quizTarde(a);
  return hd+`<div class="qz-ban ${ok?'ok':'no'}"><span>${ok?'🎯':tempo?'⏰':'😬'}</span><div><b>${ok?'Acertaste!':tempo?'Acabou o tempo':'Falhaste'}</b><small>${esc(q.info)}</small></div></div>
  <p class="qz-q sm">${esc(q.txt)}</p><div class="qz-ops">${q.ops.map((o,k)=>`<div class="qz-op${o===q.ok?' ok':''}${o===a.r&&o!==q.ok?' no':''}"><span class="l">${o===q.ok?'✓':o===a.r?'✕':QZ_L[k]}</span><span class="t">${esc(quizLbl(o))}</span>${o===a.r?'<small>a tua</small>':''}</div>`).join('')}</div>
  <div class="qz-stat"><div><b>${resp.length}</b><small>${resp.length===1?'resposta':'respostas'}</small></div><div><b>${resp.length?Math.round(cert/resp.length*100):0}%</b><small>acertaram</small></div></div>`+quizRankHTML()+quizAdmHTML(wk)}
function quizAdmHTML(wk){if(!isAdm())return'';const n=quizRespostas(wk).length+Object.values(votos).filter(v=>v&&v.quiz&&v.quiz[wk]&&!quizFeito(v.quiz[wk])).length;
  return `<div class="qz-adm"><b>⚙️ Administrador</b><p>Se a pergunta não presta, troca-a. ${n?`<b>${n} já começaram</b> e ficam com a que lhes saiu.`:'Ainda ninguém começou.'}</p><div class="row" style="gap:8px"><button class="btn" type="button" data-qadm="troca">🔀 Trocar pergunta</button><button class="btn" type="button" data-qadm="off">${quizOff(wk)?'Repor':'🚫 Sem pergunta'}</button></div></div>`}
function quizRerender(){const el=document.querySelector('.sheet[data-quiz]');if(!el)return;const b=el.querySelector('.natbody'),st=el.querySelector('.pcard').scrollTop;b.innerHTML=quizHTML();
  const x=el.querySelector('[data-wx]');if(x)x.classList.toggle('hide',quizPreso());quizRelogio();el.querySelector('.pcard').scrollTop=st}
function quizAbrir(){quizSel=null;const el=natSheet(quizHTML(),'Quiz semanal');el.dataset.quiz='1';el.classList.add('qz-sheet');el.querySelector('.pcard').classList.add('qzp');
  /* enquanto estiver preso, nem o ✕ nem tocar fora fecham (o natSheet fecha no clique; aqui interceptamos antes) */
  el.addEventListener('click',ev=>{if(quizPreso()&&(ev.target===el||ev.target.closest('[data-wx]'))){ev.stopImmediatePropagation();note('Responde primeiro à pergunta.')}},true);
  el.addEventListener('click',ev=>{if(ev.target===el||ev.target.closest('[data-wx]'))renderQuiz()});quizRerender()}
/* contagem decrescente: atualiza o relógio a cada segundo; ao chegar a 0 mostra «acabou o tempo» e solta a app */
let quizTick=null;
function quizRelogio(){clearInterval(quizTick);quizTick=null;if(!quizPreso())return;
  quizTick=setInterval(()=>{const a=quizMine(quizWk()),t=document.querySelector('[data-qtm]');if(!a||quizFeito(a)||!t){clearInterval(quizTick);quizTick=null;renderQuiz();return}
    const r=quizResta(a);t.querySelector('b').textContent=r+'s';t.querySelector('i').style.width=(r/1.2)+'%';t.classList.toggle('pouco',r<=15)},1000)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&quizPreso()&&document.querySelector('.sheet[data-quiz]'))e.stopImmediatePropagation()},true);
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-quiz]')&&!e.target.closest('.sheet')){quizAbrir();return}
  const o=e.target.closest('[data-qop]');if(o){quizSel=o.dataset.qop;quizRerender();return}
  const st=e.target.closest('[data-qstart]');if(st){const wk=quizWk(),mp=myPlayer();if(!mp||!me.id||quizMine(wk)||quizOff(wk)||Date.now()>quizFecho(wk))return;
    /* grava no servidor ANTES de mostrar a pergunta: assim fica preso mesmo noutro telemóvel */
    const cur=votos[me.id]||{},quiz={...(cur.quiz||{}),[wk]:{start:Date.now(),n:quizTroca(wk)}};st.disabled=true;
    if(await save('votos/'+me.id,{...cur,jogador:mp,v:cur.v||{},quiz})){votos[me.id]={...cur,jogador:mp,quiz};quizSel=null;renderQuiz()}else st.disabled=false;return}
  const go=e.target.closest('[data-qgo]');if(go){const wk=quizWk(),a=quizMine(wk),mp=myPlayer();if(!a||quizFeito(a)||!quizSel||!mp||!me.id)return;const q=quizQ(wk,a.n||0);if(!q)return;
    if(Date.now()>quizFecho(wk))return note('Esta pergunta já fechou.');if(quizEsgotou(a)){renderQuiz();return note('Acabou o tempo.')}
    const cur=votos[me.id]||{},quiz={...(cur.quiz||{}),[wk]:{...a,q:q.sig,r:quizSel,ok:quizSel===q.ok,t:Date.now()}};go.disabled=true;
    if(await save('votos/'+me.id,{...cur,jogador:mp,v:cur.v||{},quiz})){votos[me.id]={...cur,jogador:mp,quiz};quizSel=null;renderQuiz()}else go.disabled=false;return}
  const ad=e.target.closest('[data-qadm]');if(ad&&isAdm()){const wk=quizWk(),c={troca:{...(quizCfg.troca||{})},off:{...(quizCfg.off||{})}};
    if(ad.dataset.qadm==='troca'){c.troca[wk]=quizTroca(wk)+1;delete c.off[wk]}else{if(c.off[wk])delete c.off[wk];else c.off[wk]=true}
    ad.disabled=true;if(await save('config/quiz',c)){quizCfg=c;renderQuiz();note(ad.dataset.qadm==='troca'?'Pergunta trocada.':quizOff(wk)?'Esta semana fica sem pergunta.':'Pergunta reposta.')}else ad.disabled=false}});
