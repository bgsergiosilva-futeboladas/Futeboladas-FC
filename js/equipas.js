/* Futeboladas FC — equipas: automáticas, publicar, avaliação e o que o algoritmo aprendeu */
/* ---------- equipas ---------- */
function capCounts(){const c={};for(const g of games.filter(played))for(const t of [g.a,g.b])c[t[0]]=(c[t[0]]||0)+1;return c}
function withCaptain(t){
  const cc=capCounts();const real=t.filter(p=>p.nome!==SUB);
  if(!real.length)return t;
  const c=[...real].sort((x,y)=>(cc[x.nome]||0)-(cc[y.nome]||0)||y.skill-x.skill)[0];
  return [c,...t.filter(p=>p!==c)];
}
const keepSel=(root,fn)=>{const v={};root.querySelectorAll('select[data-sk2]').forEach(s=>v[s.dataset.sk2]=s.value);fn();root.querySelectorAll('select[data-sk2]').forEach(s=>{if(v[s.dataset.sk2])s.value=v[s.dataset.sk2]})};
const subSkOpts=sel=>`<option value=""${sel==null?' selected':''}>Skill ?</option>`+[0,1,2,3,4,5].map(v=>`<option value="${v}"${v===sel?' selected':''}>Skill ${v}</option>`).join('');
const pkey=P=>P.go.join('|')+'#'+P.subs.map(s=>s.nome+':'+subSk(cdate,s)).join('|');
let tKey=null;
/* chave das equipas: muda só quando muda alguma coisa que as afeta (presenças, skills, jogos ou equipas publicadas) —
   assim as equipas não mudam ao entrar na app enquanto os dados ainda estão a chegar */
const teamKey=P=>cdate+'#'+pkey(P)+'#'+games.filter(played).length+'#'+(isAdm()?JSON.stringify(skills.jog||{})+JSON.stringify(skills.aj||{})+JSON.stringify(skills.subs||{}):'')+'#'+JSON.stringify(((conv[cdate]||{}).equipas)||null);
function buildTeams(prev){
  if(!cdate||cAuto)cdate=convDefault();tDate=cdate;
  const P=presence(cdate),key=teamKey(P);
  if(tKey!==key){
    tKey=key;tOpts=null;teams=null;
    const pl=P.go.map(n=>({nome:n}));
    for(const s of P.subs)pl.push(s.nome===SUB?{nome:SUB}:{nome:SUB,label:'Substituto · '+s.nome,sub:s.nome});
    while(pl.length<MAXJ)pl.push({nome:SUB});
    if(isAdm()){
      /* o administrador tem as skills: calcula aqui */
      for(const p of pl)if(p.nome!==SUB)p.skill=Math.round((skillOf(p.nome)+ajOf(p.nome))*10)/10;
      const r0=pl.filter(p=>p.nome!==SUB),avg0=r0.length?Math.round(r0.reduce((s,p)=>s+p.skill,0)/r0.length):SKDEF;
      /* substituto com nome: o skill que já tinha (deste jogo ou do último em que veio) mais o que as equipas aprenderam com ele */
      for(const p of pl)if(p.sub){const v=subSk(cdate,{nome:p.sub});p.skill=okSk(v)?Math.round((v+ajSub(p.sub))*10)/10:avg0}
      /* com o ajuste o skill pode passar de 5 ou ficar abaixo de 0 (ex.: 5 + 0,1): continua a valer, só os lugares vazios levam a média */
      const isN=v=>typeof v==='number'&&isFinite(v),kn=pl.filter(p=>isN(p.skill)),avg=kn.length?Math.round(kn.reduce((s,p)=>s+p.skill,0)/kn.length):SKDEF;
      for(const p of pl)if(!isN(p.skill))p.skill=avg;
      const pub=(conv[cdate]||{}).equipas,pA=pub&&pub.modo==='auto'&&pub.a?pub:null;
      tOpts=balance(pl,pairHistory(games,roster),pA).map(o=>({a:withCaptain(o.a),b:withCaptain(o.b),mv:o.mv}));
    }else{
      /* o apontador não vê skills: o servidor equilibra e devolve só as equipas */
      window.SB.rpc('equipas_auto',{p_data:cdate,p_lista:pl.map(p=>({nome:p.nome,sub:p.sub||null})),p_pares:pairHistory(games,roster),p_cap:capCounts(),p_pub:(()=>{const q=(conv[cdate]||{}).equipas;return q&&q.modo==='auto'&&q.a?{a:q.a,b:q.b}:null})()})
        .then(({data,error})=>{if(tKey!==key)return;
          if(error||!Array.isArray(data)||!data.length){tKey=null;note('Não foi possível fazer as equipas'+(error?': '+error.message:'')+'.');return}
          tOpts=data.map(o=>({a:o.a.map(i=>pl[i]),b:o.b.map(i=>pl[i]),mv:o.mv||0}));pickTeam(prev)});
      return;
    }
  }
  if(tOpts&&tOpts.length)pickTeam(prev);
}
/* ao abrir: mostra as equipas publicadas (se as houver) ou a melhor combinação — sempre as mesmas.
   Só "Outra combinação" escolhe outra ao acaso. */
function publishedIdx(){const pub=(conv[cdate]||{}).equipas;if(!pub||pub.modo!=='auto'||!pub.an||!pub.bn)return 0;
  const key=L=>L.map(p=>p.nome+'|'+(p.label||'')).sort().join(','),want=L=>[...L].sort().join(',');
  const nm=L=>L.map(p=>p.nome).sort().join(','),A=want(pub.an),B=want(pub.bn);
  let i=tOpts.findIndex(o=>nm(o.a)===A&&nm(o.b)===B);if(i>=0)return i;
  i=tOpts.findIndex(o=>nm(o.a)===B&&nm(o.b)===A);if(i>=0){const o=tOpts[i];tOpts.splice(i,0,{a:o.b,b:o.a});return i}
  /* alguém entrou ou saiu depois de publicar: fica a proposta que mexe em menos jogadores (já vem em primeiro) */
  const ids=new Set([...tOpts[0].a,...tOpts[0].b].map(p=>p.label||p.nome));if(![...pub.a,...pub.b].every(x=>ids.has(x)))return 0;
  /* não está entre as opções calculadas (trocas feitas à mão antes de publicar): reconstrói a partir do que foi publicado */
  const pool=[...tOpts[0].a,...tOpts[0].b],used=new Set(),take=(n,l)=>{let k=pool.findIndex((p,j)=>!used.has(j)&&p.nome===n&&(p.label||p.nome)===l);if(k<0)k=pool.findIndex((p,j)=>!used.has(j)&&p.nome===n);if(k<0)return{nome:n};used.add(k);return pool[k]};
  const o={a:pub.an.map((n,j)=>take(n,pub.a[j])),b:pub.bn.map((n,j)=>take(n,pub.b[j]))};tOpts.unshift(o);return 0}
function pickTeam(prev){const top=Math.min(6,tOpts.length);
  if(prev===undefined){tIdx=publishedIdx();setTeam();return}
  do{tIdx=Math.floor(Math.random()*top)}while(top>1&&tIdx===prev);
  setTeam();
}
function setTeam(){const o=tOpts[tIdx];teams={a:[...o.a],b:[...o.b],n:teamKey(presence(cdate))};sel=null;renderTeams(true)}
function renderTeams(keep){
  if(!loaded)return;
  if(!cdate||cAuto)cdate=convDefault();
  /* depois do resultado já não se fazem equipas para esse jogo: corrige-se no registo do jogo, em Jogos */
  const gF=games.find(x=>x.data===cdate&&(x.r||x.cancelado)),nO=!gF&&convNotOpen(cdate);$('elock').classList.toggle('hide',!gF&&!nO);$('ework').classList.toggle('hide',!!gF||nO);
  if(nO){$('elock').querySelector('h2').textContent='Inscrições ainda fechadas';$('elock').querySelector('div').textContent='🔒';$('elock').querySelector('a').textContent='Ir para a Convocatória';$('elock').querySelector('a').href='#convocatoria';
    $('elockt').textContent='As equipas para '+fdt(cdate)+' só se fazem depois de abrirem as inscrições, na segunda-feira às 08:30, e de os jogadores responderem.';return}
  $('elock').querySelector('h2').textContent='Jogo terminado';$('elock').querySelector('div').textContent='🏁';$('elock').querySelector('a').textContent='Ir para Jogos';$('elock').querySelector('a').href='#jogos';
  if(gF){$('elockt').textContent='O jogo de '+fdt(cdate)+(gF.cancelado?' foi cancelado.':' já tem resultado.')+' Se for preciso corrigir quem jogou em cada equipa, edita o jogo em Jogos. As equipas do próximo jogo ficam disponíveis quando abrir a convocatória.';return}
  for(const b of $('emode').children)b.classList.toggle('on',b.dataset.em===emode);
  $('eafin').classList.toggle('hide',emode!=='auto'||!isApo());
  if(emode==='capitaes')return renderCaps(keep);
  $('eother').textContent='Outra combinação';
  $('ehelp').textContent='Equipas automáticas: o capitão não ganha ponto extra. Toca num jogador de cada equipa para os trocar.';
  const P=presence(cdate),subs=MAXJ-Math.min(P.go.length,MAXJ);
  for(const id of ['eother','esave'])$(id).disabled=!P.go.length;
  if(!P.go.length){teams=null;$('etitle').textContent='Equipas para '+fdt(cdate);$('einfo').textContent='';
    $('epitch').className='pitch';$('epitch').innerHTML='<div class="card" style="grid-column:1/-1"><p style="margin:0">Ainda ninguém confirmou presença para este jogo. As equipas são feitas só com quem disse que vai, por isso confirma primeiro os jogadores na <a href="#convocatoria">Convocatória</a>.</p></div>';return}
  if(!keep||!teams||tDate!==cdate||teams.n!==teamKey(P))buildTeams();
  if(!teams){$('epitch').className='pitch';$('epitch').innerHTML='<div class="card" style="grid-column:1/-1"><p style="margin:0">A preparar as equipas…</p></div>';$('einfo').textContent='';return}
  $('etitle').textContent='Equipas para '+fdt(cdate);$('esave').textContent=isAdm()?'Publicar na convocatória':'Enviar para aprovação';
  const lastG=[...games].filter(played).sort((a,b)=>a.data<b.data?1:-1)[0];
  let kept=0;if(lastG){const same=(x,y)=>(teams.a.some(p=>p.nome===x)&&teams.a.some(p=>p.nome===y))||(teams.b.some(p=>p.nome===x)&&teams.b.some(p=>p.nome===y));
    for(const t of [lastG.a,lastG.b])for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++)if(t[i]!==SUB&&t[j]!==SUB&&same(t[i],t[j]))kept++}
  const fill=MAXJ-P.go.length-P.subs.length;$('einfo').textContent=P.go.length+' confirmados'+(P.subs.length?' + '+P.subs.length+' substituto'+(P.subs.length>1?'s':''):'')+(fill>0?' · faltam '+fill+', preenchidos com Substituto':'')+(lastG?' · '+kept+' dupla'+(kept===1?'':'s')+' repetida'+(kept===1?'':'s')+' do último jogo':'');
  const pubE=(conv[cdate]||{}).equipas;
  if(pubE&&pubE.modo==='auto'&&pubE.a){const ids=L=>L.map(p=>p.label||p.nome).sort().join(','),same=ids(teams.a)===[...pubE.a].sort().join(',')&&ids(teams.b)===[...pubE.b].sort().join(',');
    if(!same){const gone=[...pubE.a,...pubE.b].filter(x=>x!==SUB&&![...teams.a,...teams.b].some(p=>(p.label||p.nome)===x));
      $('einfo').innerHTML=esc($('einfo').textContent)+`<span class="echg">⚠️ ${gone.length?esc(gone.map(shortName).join(', '))+(gone.length>1?' saíram':' saiu')+' depois de publicares. ':'A convocatória mudou depois de publicares. '}Esta proposta mexe ${tOpts[tIdx]&&tOpts[tIdx].mv!=null?'em <b>'+(tOpts[tIdx].mv+gone.length)+'</b> lugar'+(tOpts[tIdx].mv+gone.length===1?'':'es'):'no mínimo possível'}: publica de novo para atualizar a convocatória.</span>`}}
  const sum=t=>Math.round(t.reduce((s,p)=>s+p.skill,0)*10)/10,adm=isAdm();
  $('epitch').className='card lu-draft';
  $('epitch').innerHTML=lineupHTML({a:teams.a.map(p=>p.label||p.nome),b:teams.b.map(p=>p.label||p.nome),coletes:eColetes()},cdate,{sel,skill:adm?(k,i)=>teams[k][i].skill:null,tot:adm?k=>sum(teams[k]):null});
  renderAfinar();
}
/* só para o admin: o que os jogadores acharam das equipas e skills que os resultados sugerem rever */
function skillHints(){const G=careerGames(),st={},act=new Set(roster.filter(r=>r.ativo!==false).map(r=>r.nome)),kn=n=>n!==SUB&&(act.has(n)||okSk((skills.jog||{})[n]));
  for(const g of G){const sum=t=>{const k=t.filter(kn).map(skillOf),av=k.length?k.reduce((x,y)=>x+y,0)/k.length:SKDEF;return t.reduce((x,n)=>x+(kn(n)?skillOf(n):av),0)};
    const e=Math.max(.2,Math.min(.8,.5+(sum(g.a)-sum(g.b))*.04)),sa=g.r==='V'?1:g.r==='E'?.5:0;
    for(const [t,d] of [[g.a,sa-e],[g.b,e-sa]])for(const n of t)if(act.has(n)){const x=st[n]||(st[n]={n:0,r:0});x.n++;x.r+=d}}
  return Object.entries(st).filter(([,x])=>x.n>=20).map(([n,x])=>({nome:n,j:x.n,m:x.r/x.n,z:(x.r/x.n)/(.45/Math.sqrt(x.n))})).filter(o=>Math.abs(o.z)>=2.2&&Math.abs(o.m)>=.1).sort((a,b)=>Math.abs(b.z)-Math.abs(a.z))}
/* só admin: o que o algoritmo já aprendeu com trocas depois de publicar e com os resultados */
function ajHTML(){const {aj,info,trocas}=aprendido(),L=Object.entries(aj).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0],'pt'));
  const sg=v=>(v>0?'+':'−')+Math.abs(v).toFixed(1).replace('.',','),nm=L2=>esc(L2.map(shortName).join(', '));
  const tr=trocas.slice().reverse().slice(0,5).map(t=>{const g=t.g,A=eqNome(g.coletes,'a',g),B=eqNome(g.coletes,'b',g);
    return `<p class="avsk"><b>${fdtc(t.data)}</b>: ${t.ab.length?nm(t.ab)+' passou da '+esc(A)+' para a '+esc(B):''}${t.ab.length&&t.ba.length?' e ':''}${t.ba.length?nm(t.ba)+' da '+esc(B)+' para a '+esc(A):''}.${t.d?' Conta como a '+esc(t.d>0?A:B)+' ter sido vista como mais forte.':' Mesmo skill dos dois lados: não conta.'}</p>`}).join('');
  return `<h3 class="pc-h3" style="margin-top:14px">O que as equipas já aprenderam</h3>
    ${tr?'<p class="tag" style="margin:0 0 6px">Trocas feitas depois de publicar:</p>'+tr:'<p class="tag">Ainda não houve trocas depois de publicar.</p>'}
    ${L.length?`<div class="avaj">${L.map(([n,v])=>{const sb=n.startsWith(SUBP);return `<span class="${v>0?'up':'dn'}"><b>${esc(sb?n.slice(SUBP.length):shortName(n))}</b>${sb?' <i>(sub)</i>':''} ${sb?(subBase(n.slice(SUBP.length))??'?'):skillOf(n)} ${sg(v)}<small>${info[n].t?info[n].t+' troca'+(info[n].t>1?'s':'')+' · ':''}${info[n].j} jogo${info[n].j>1?'s':''}</small></span>`}).join('')}</div>`:''}
    <p class="tag">Ao fazer equipas, soma-se ao skill um ajuste pequeno (no máximo ±0,5) que vem das trocas feitas depois de publicar e dos resultados dos jogos com equipas automáticas. O skill que puseste não muda. Uma troca só diz que uma equipa parecia mais forte, não diz quem está mal avaliado, por isso cada uma vale pouco e o ajuste só cresce se se repetir.</p>`}
/* totais das respostas: admin e apontadores (o servidor só devolve contagens, nunca quem respondeu o quê) */
let eqTot=null,eqTotT=0;
function renderAfinar(){const el=$('eafin');if(!isApo()||emode!=='auto'){el.classList.add('hide');return}el.classList.remove('hide');
  if(Date.now()-eqTotT>60000){eqTotT=Date.now();window.SB.rpc('equilibrio_votos',{}).then(({data,error})=>{if(!error&&data){eqTot=data;renderAfinar()}})}
  const tot=eqTot||{};
  const gs=games.filter(g=>played(g)&&tot[g.id]).sort((a,b)=>a.data<b.data?1:-1).slice(0,6),all=gs.reduce((o,g)=>(o.s+=tot[g.id].s,o.m+=tot[g.id].m,o.n+=tot[g.id].n,o),{s:0,m:0,n:0}),N=all.s+all.m+all.n;
  const bar=t=>{const k=t.s+t.m+t.n;return `<div class="avbar">${['s','m','n'].map(c=>t[c]?`<i class="${c}" style="flex:${t[c]}"></i>`:'').join('')}</div><small>${t.s} sim · ${t.m} mais ou menos · ${t.n} não</small>`};
  const H=isAdm()?skillHints():null;
  el.innerHTML=`<summary><b>Afinar o equilíbrio</b><span>${N?Math.round(all.s/N*100)+'% acharam as equipas equilibradas':'só admin e apontadores'}</span></summary>
    <h3 class="pc-h3">O que os jogadores acharam</h3>${gs.length?gs.map(g=>`<div class="avrow"><span>${fdtc(g.data)}</span><div>${bar(tot[g.id])}</div></div>`).join(''):'<p class="tag">Ainda sem respostas. Depois de cada jogo, quem jogou responde no voto do MVP se as equipas estavam equilibradas.</p>'}
    ${H?`<h3 class="pc-h3" style="margin-top:14px">Skills a rever</h3>`:''}${!H?'':H.length?H.map(o=>`<p class="avsk"><b>${esc(o.nome)}</b> (skill ${skillOf(o.nome)}): as equipas dele ${o.m>0?'ganham mais':'ganham menos'} do que o skill faz prever, em ${o.j} jogos. ${o.m>0?'Talvez subir.':'Talvez descer.'}</p>`).join('')+'<p class="tag">É só uma pista: os resultados têm muita sorte à mistura. Muda o skill em Jogadores se concordares.</p>':'<p class="tag">Nenhum skill parece desajustado. Só aparecem aqui jogadores com 20 ou mais jogos em que a diferença é grande e consistente.</p>'}${isAdm()?ajHTML():''}`}
$('epitch').addEventListener('click',e=>{
  const b=e.target.closest('[data-k][data-i]');if(!b)return;const k=b.dataset.k,i=+b.dataset.i;
  if(!sel||sel.k===k){sel=sel&&sel.k===k&&sel.i===i?null:{k,i};renderTeams(true);return}
  const o=sel.k;const x=teams[o][sel.i];teams[o][sel.i]=teams[k][i];teams[k][i]=x;
  teams.a=withCaptain(teams.a);teams.b=withCaptain(teams.b);sel=null;renderTeams(true);
});
function drawCaps(force){const P=presence(cdate),pool=P.go.filter(inRoster);if(pool.length<2){caps=null;return}
  const pub=(conv[cdate]||{}).equipas;if(!force&&pub&&pub.modo==='capitaes'&&pool.includes(pub.capA)&&pool.includes(pub.capB)){caps={a:pub.capA,b:pub.capB,d:cdate,n:P.go.join('|')};return}
  /* rotação: saem os que foram capitães menos vezes; entre empatados, à sorte */
  const cc=capCounts(),sh=[...pool];for(let i=sh.length-1;i>0;i--){const r=Math.floor(Math.random()*(i+1));[sh[i],sh[r]]=[sh[r],sh[i]]}
  sh.sort((x,y)=>(cc[x]||0)-(cc[y]||0));caps={a:sh[0],b:sh[1],d:cdate,n:P.go.join('|')}}
function renderCaps(keep){
  const P=presence(cdate),pool=P.go.filter(inRoster);
  $('etitle').textContent='Sorteio de capitães · '+fdt(cdate);$('esave').textContent=isAdm()?'Publicar na convocatória':'Enviar para aprovação';
  $('eother').textContent='Sortear de novo';
  $('ehelp').textContent='Saem sempre, à sorte, dois dos que foram capitães menos vezes, para todos serem capitães o mesmo número de vezes. Os dois sorteados escolhem as equipas. Depois o apontador regista o jogo com as equipas e o resultado; o capitão da equipa vencedora ganha 1 ponto extra.';
  for(const id of ['eother','esave'])$(id).disabled=pool.length<2;
  if(pool.length<2){caps=null;$('einfo').textContent='';$('epitch').className='pitch';$('epitch').innerHTML='<div class="card" style="grid-column:1/-1"><p style="margin:0">São precisos pelo menos 2 jogadores confirmados na <a href="#convocatoria">Convocatória</a> para sortear os capitães.</p></div>';return}
  if(!keep||!caps||caps.d!==cdate||caps.n!==P.go.join('|')||!pool.includes(caps.a)||!pool.includes(caps.b))drawCaps();
  $('einfo').textContent='Sorteio entre '+pool.length+' confirmados';
  $('epitch').className='pitch';$('epitch').innerHTML=[['a',caps.a],['b',caps.b]].map(([k,n])=>`<div class="side"${eColetes()===k?' style="border-color:var(--gold)"':''}><h3>Capitão · ${eqNome(eColetes(),k)}</h3><p class="big" style="margin:0">${esc(n)}<span class="cap">C</span></p></div>`).join('');
}
$('emode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;emode=b.dataset.em;$('eerr').textContent='';renderTeams(true)});
$('eother').addEventListener('click',()=>{if(emode==='capitaes'){drawCaps(true);renderCaps(true)}else buildTeams(tIdx)});
/* equipas automáticas publicadas → o jogo fica pré-registado (só falta o resultado e os atrasados) */
async function preRegistar(data,eq){
  if(!eq||!isAdm())return;
  const id='g'+data.replace(/-/g,''),g=games.find(x=>x.id===id);
  if(g&&(g.r||g.cancelado))return;
  if(eq.modo==='auto'&&eq.an){const sn=L=>(L||[]).map(String).filter(x=>x.startsWith(SUBP)).map(x=>x.slice(SUBP.length)),S={a:sn(eq.a),b:sn(eq.b)};
    await save('jogos/'+id,{data,a:eq.an,b:eq.bn,modo:'auto',coletes:eq.coletes,atr:[],...(S.a.length||S.b.length?{sn:S}:{})})}
  /* sorteio de capitães: fica o registo da quinta só com os capitães; o resto escolhe-se ao registar o resultado */
  if(eq.modo==='capitaes'&&eq.capA&&eq.capB)await save('jogos/'+id,{data,a:[eq.capA],b:[eq.capB],modo:'capitaes',coletes:eq.coletes,atr:[]});
}
function avisaEquipas(d){try{window.SB&&window.SB.functions.invoke('notificar',{body:{equipas:d}}).catch(()=>{})}catch(x){}}
function avisaResultado(gid){try{window.SB&&window.SB.functions.invoke('notificar',{body:{resultado:gid}}).catch(()=>{})}catch(x){}}
/* quem joga de coletes sorteia-se ao fazer as equipas, para o campo da proposta ser igual ao que fica publicado */
/* fixo para cada data (não muda ao reabrir a app); "Outra combinação" não mexe nisto */
let eCol=null;function eColetes(){const pc=((conv[cdate]||{}).equipas||{}).coletes;if(pc==='a'||pc==='b')return pc;if(!eCol||eCol.d!==cdate)eCol={d:cdate,k:seeded('coletes'+cdate)()<.5?'a':'b'};return eCol.k}
$('esave').addEventListener('click',async()=>{if(convNotOpen(cdate)||games.some(x=>x.data===cdate&&(x.r||x.cancelado)))return renderTeams(true);const c=conv[cdate]||{};const col=eColetes();
  const eq=emode==='capitaes'?{modo:'capitaes',capA:caps.a,capB:caps.b,coletes:col}:{modo:'auto',a:teams.a.map(p=>p.label||p.nome),b:teams.b.map(p=>p.label||p.nome),an:teams.a.map(p=>p.nome),bn:teams.b.map(p=>p.nome),coletes:col};
  if(!isAdm()){if(await propor({tipo:'equipas',alvo:cdate,doc:eq}))$('eerr').textContent='Enviado para aprovação do administrador.';return}
  if(await save('conv/'+cdate,{...c,equipas:eq})){await preRegistar(cdate,eq);avisaEquipas(cdate);$('eerr').textContent='Publicado na convocatória.'+(eq.modo==='auto'?' O jogo ficou pré-registado em Jogos: depois só falta indicar quem ganhou e quem chegou atrasado.':' O jogo ficou pré-registado em Jogos com os dois capitães: no fim escolhem-se os restantes jogadores e o resultado.')}});

