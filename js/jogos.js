/* Futeboladas FC — jogos: lista, formulário, bloqueio de edição e desistências */
/* ---------- jogos ---------- */
function renderGames(){
  renderNewGame();renderMyGames();
  const GV=games.filter(g=>!semJogoFut(g));
  const keys=[...new Set(GV.map(g=>mkey(g.data)))].sort();
  if(!keys.length){$('msel').innerHTML='';$('gsel').innerHTML='';$('mtab').innerHTML='<p>Ainda não há jogos.</p>';$('glist').innerHTML='';$('gtop').innerHTML='';return}
  if(!keys.includes(month))month=keys[keys.length-1];
  $('msel').innerHTML=[...keys].reverse().map(k=>`<option value="${k}"${k===month?' selected':''}>${mname(k)}</option>`).join('');
  const mg=GV.filter(g=>mkey(g.data)===month).sort((a,b)=>a.data<b.data?-1:1);
  const S=compute(mg,roster,MVP.win),rows=S.list.filter(s=>s.J>0);
  $('mtab').innerHTML=rows.length?`<table class="mt"><thead><tr><th>#</th><th class="l">Jogador</th><th>Pts</th><th>J</th><th class="dk">V</th><th class="dk">E</th><th class="dk">D</th><th class="mb">V-E-D</th><th class="dk">+Cap</th><th>Atr.</th></tr></thead><tbody>`+
    rows.map((s,i)=>`<tr><td class="pos">${i+1}</td><td class="l nm"><span class="dk">${esc(s.nome)}</span><span class="mb">${esc(shortName(s.nome))}</span></td><td class="pts">${s.pts}</td><td>${s.J}</td><td class="dk">${s.V}</td><td class="dk">${s.E}</td><td class="dk">${s.D}</td><td class="mb">${s.V}-${s.E}-${s.D}</td><td class="dk">${s.capW}</td><td>${s.atr?'−'+s.atr:'0'}</td></tr>`).join('')+'</tbody></table>':'<p style="margin:0">Sem jogos disputados neste mês.</p>';
  $('mtitle').textContent='Jogos de '+mname(month);
  const resl={V:['Vitória','var(--win)'],E:['Empate','var(--draw)'],D:['Derrota','var(--loss)']};
  const team=(t,r,lbl,atr)=>`<div class="team"><h4>${lbl} ${r?`<span class="res" style="background:${resl[r][1]}">${resl[r][0]}</span>`:''}</h4><ol>${t.map((n,i)=>`<li class="${inRoster(n)?'':'g'}">${esc(n)}${i===0?'<span class="cap">C</span>':''}${atr.includes(n)?'<span class="late">atrasado</span>':''}</li>`).join('')}</ol></div>`;
  const gameMeta=g=>{const m=MVP.by[g.id],t=[g.modo==='auto'?'Equipas automáticas (sem ponto de capitão)':g.modo==='capitaes'?'Capitães sorteados (+1 ao capitão vencedor)':''];if(m&&m.open)t.push('Votação MVP aberta até '+fdt(iso(new Date(m.closeAt)))+' às 23:59');const x=t.filter(Boolean);return x.length?`<p class="tag" style="margin:0;grid-column:1/-1">${esc(x.join(' · '))}</p>`:''};
  const pend=id=>Object.values(propostas).some(p=>p.tipo==='jogo'&&p.estado!=='rejeitada'&&(p.alvo===id||p.de===id));
  const acts=g=>(!g.cancelado&&!g.r&&isApo()?`<span class="row"><button class="btn pri" data-e="${g.id}">Registar resultado</button>${isAdm()?`<button class="btn no" data-d="${g.id}">Apagar</button>`:''}</span>`:g.r&&!isAdm()?`<span class="row"><span class="tag" style="margin:0">🔒 Resultado confirmado</span></span>`:isAdm()?`<span class="row"><button class="btn" data-e="${g.id}">Editar</button><button class="btn no" data-d="${g.id}">Apagar</button></span>`:isApo()?`<span class="row"><button class="btn" data-e="${g.id}">Editar</button></span>`:'')+(pend(g.id)?'<span class="tag">alteração pendente</span>':'')+(lockedByOther(g.id)?`<span class="tag">🔒 ${esc(lockedByOther(g.id).autor||'')} a editar</span>`:'');
  if(!mg.some(g=>g.id===gsel))gsel=mg.length?mg[mg.length-1].id:null;
  $('gsel').innerHTML=[...mg].reverse().map(g=>`<option value="${g.id}"${g.id===gsel?' selected':''}>${fdt(g.data)}${g.cancelado?' · não houve jogo':g.r?'':' · falta o resultado'}</option>`).join('');
  const sg=mg.filter(g=>g.id===gsel);
  /* no topo: a crónica e os votos do MVP do jogo escolhido */
  {const g=sg[0],m=g&&MVP.by[g.id],C=g&&g.r&&!g.cancelado?cronicaHTML(g):'',bars=m&&!m.open&&m.total?mvpBars(m):'';
   $('gtop').classList.toggle('hide',gview==='meus');
   $('gtop').innerHTML=(g&&g.r&&!g.cancelado?placarHTML(g,false):'')+(C||bars?`<div class="card" style="margin-bottom:14px">${C}${bars?`<h3 style="margin:${C?'16px':'0'} 0 0;font-size:15px">🏆 MVP do jogo de ${fdt(g.data)}</h3>${mvpBars(m)}`:m&&m.open?`<p class="tag" style="margin:12px 0 0">🏆 Votação do MVP a decorrer: os votos aparecem quando fechar. <a href="#classificacao" data-goitab="jogo">Votar ›</a></p>`:''}<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn shb" aria-label="Partilhar" title="Partilhar" type="button" data-shg="${g.id}"><svg class="shi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.5V3.5M7.5 7.5 12 3l4.5 4.5M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7.5A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>`:'')}
  $('glist').innerHTML=sg.map(g=>g.cancelado?`<div class="card game"><h3>${fdt(g.data)} · Não houve jogo${acts(g)}</h3>${g.motivo?`<p style="margin:0;grid-column:1/-1" class="tag">${esc(g.motivo)}</p>`:''}</div>`:
    `<div class="card game"><h3>${fdt(g.data)}${acts(g)}</h3>${g.r?'':`<p class="tag" style="margin:0;grid-column:1/-1">⏳ ${g.modo==='capitaes'?'Capitães sorteados.':'Equipas publicadas (automáticas).'} ${Date.now()<gameStart(g.data)?'Ainda não se jogou.':g.modo==='capitaes'?'Falta escolher os restantes jogadores, quem ganhou e quem chegou atrasado.':'Falta registar quem ganhou e quem chegou atrasado.'}</p>`}${gameMeta(g)}${g.r?'':`<div class="row" style="grid-column:1/-1;justify-content:flex-end"><button class="btn shb" aria-label="Partilhar" title="Partilhar" type="button" data-shg="${g.id}"><svg class="shi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.5V3.5M7.5 7.5 12 3l4.5 4.5M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7.5A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`}${(L=>team(L.a,g.r,eqNome(g.coletes,'a',g),g.atr||[])+team(L.b,INV[g.r],eqNome(g.coletes,'b',g),g.atr||[]))(ladosComNomes(g))}</div>`).join('');
}
var gsel=null;
/* Jogos → "Os meus jogos": só os jogos de quem está ligado, com o resultado do seu lado */
let gview='todos';
function renderMyGames(){const mp=myPlayer();$('gview').classList.toggle('hide',!mp);if(!mp)gview='todos';
  for(const r of document.querySelectorAll('#gview input'))r.checked=r.value===gview;
  $('mygames').classList.toggle('hide',gview!=='meus');$('gselw').classList.toggle('hide',gview==='meus');document.querySelector('[data-gv="todos"]').classList.toggle('hide',gview==='meus');
  if(gview!=='meus')return;
  const INVR={V:'D',E:'E',D:'V'},mine=games.filter(g=>played(g)&&(g.a.includes(mp)||g.b.includes(mp))).sort((a,b)=>a.data<b.data?1:-1);
  const rs=mine.map(g=>{const k=g.a.includes(mp)?'a':'b',r=k==='a'?g.r:INVR[g.r],t=k==='a'?g.a:g.b;
    const eq=eqNome(g.coletes,k,g);
    return {g,r,eq,cap:t[0]===mp,mvp:(MVP.win[g.id]||[]).includes(mp),atr:(g.atr||[]).includes(mp)}});
  const c=x=>rs.filter(o=>o.r===x).length,V=c('V'),E=c('E'),D=c('D'),J=rs.length;
  const RS={V:['V','var(--win)','Vitória'],E:['E','var(--draw)','Empate'],D:['D','var(--loss)','Derrota']};
  $('mygames').innerHTML=!J?'<p style="margin:0">Ainda não tens jogos registados.</p>':
    `<h2 style="margin:0 0 4px">Os meus jogos</h2><p class="tag" style="margin:0 0 10px"><b>${J}</b> jogos · <b style="color:var(--win)">${V}</b> V · <b style="color:var(--draw)">${E}</b> E · <b style="color:var(--loss)">${D}</b> D · ${Math.round(V/J*100)}% de vitórias</p><ul class="plist">`+
    rs.map(o=>`<li data-gogame="${o.g.id}" style="cursor:pointer"><span style="display:flex;align-items:center;gap:10px"><b style="flex:none;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:#fff;background:${RS[o.r][1]}" title="${RS[o.r][2]}">${RS[o.r][0]}</b><span>${fdt(o.g.data)}<br><span class="tag" style="margin:0">${o.eq}${o.cap?' · capitão':''}${o.mvp?' · 🏆 MVP':''}${o.atr?' · ⏰ atraso':''}</span></span></span><span class="tag" style="margin:0">›</span></li>`).join('')+'</ul>'}
document.addEventListener('change',e=>{if(e.target.name!=='gview')return;gview=e.target.value;renderGames()});
document.addEventListener('click',e=>{const li=e.target.closest('[data-gogame]');if(!li)return;const g=games.find(x=>x.id===li.dataset.gogame);if(!g)return;
  gview='todos';month=mkey(g.data);gsel=g.id;renderGames();$('glist').scrollIntoView({behavior:'smooth',block:'start'})});

$('prizes').addEventListener('click',e=>{const b=e.target.closest('.pflip');if(b)b.classList.toggle('on')});
$('msel').addEventListener('change',e=>{month=e.target.value;gsel=null;renderGames()});
$('gsel').addEventListener('change',e=>{gsel=e.target.value;renderGames()});
/* não se "criam" jogos: o botão só aparece quando falta o resultado do último dia de jogo (já começou e ainda sem resultado) */
function jogoPendente(){const n=nextThu(today()),d=Date.now()>=gameStart(n)?n:addD(n,-7);
  const g=games.find(x=>x.data===d);if(g&&(g.r||g.cancelado))return null;return{d,id:g?g.id:null}}
function renderNewGame(){const b=$('newGame'),p=jogoPendente();b.classList.toggle('hide',!p||!isApo());if(p)b.textContent='📋 Registar resultado de '+fdt(p.d)}
$('newGame').addEventListener('click',()=>{const p=jogoPendente();if(!p)return renderNewGame();p.id?startEdit(p.id):startEdit(null,{data:p.d})});
$('glist').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.e){startEdit(b.dataset.e);return}
  if(b.dataset.d){
    if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirmar?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Apagar'}},4000);return}
    const g=games.find(x=>x.id===b.dataset.d);
    if(g&&!g.r&&!g.cancelado&&(conv[g.data]||{}).equipas&&Date.now()<gameStart(g.data)){
      /* jogo pré-registado pelas equipas publicadas: apagá-lo sozinho deixava as equipas na convocatória */
      const m=(prompt('Apagar este jogo cancela as equipas publicadas na convocatória ('+fdt(g.data)+'). O jogo e as inscrições continuam.\n\nRazão (os jogadores veem):')||'').trim().replace(/\s+/g,' ');
      if(!m){delete b.dataset.sure;b.textContent='Apagar';return}
      const e=await cancelarEquipas(g.data,m);if(e)note(e);return}
    try{await db.doc('jogos/'+b.dataset.d).delete()}catch(err){note('Não foi possível apagar.')}
  }
});

/* ---------- formulário de jogo ---------- */
function opts(sel,taken){
  const act=roster.filter(r=>(r.ativo!==false||r.nome===sel)&&(r.nome===sel||!(taken&&taken.has(r.nome)))).map(r=>r.nome).sort((a,b)=>a.localeCompare(b,'pt'));
  const isOther=sel&&sel!==SUB&&!inRoster(sel);
  return '<option value="">— escolher —</option>'+act.map(n=>`<option${n===sel?' selected':''}>${esc(n)}</option>`).join('')+
   `<option value="${SUB}"${sel===SUB||isOther?' selected':''}>Substituto</option>`;
}
function teamHtml(k,lbl,list){
  let h=`<div><label>${lbl}</label>`;
  for(let i=0;i<7;i++){const n=list[i]||'';const other=n&&n!==SUB&&!inRoster(n);
    h+=`<div class="slot"><span>${i===0?'Capitão':'Jogador '+(i+1)}</span><select data-t="${k}" data-i="${i}" aria-label="${lbl} ${i===0?'capitão':'jogador '+(i+1)}">${opts(n)}</select><input type="text" class="hide" data-o="${k}${i}" value="" aria-hidden="true" tabindex="-1"></div>`}
  return h+'</div>';
}
function modoInfo(){const v=(document.querySelector('input[name=modo]:checked')||{}).value;$('fmodoinfo').textContent=v==='auto'?'Equipas automáticas: o capitão não ganha ponto extra.':v==='capitaes'?'O capitão da equipa vencedora ganha 1 ponto extra. Põe cada capitão no primeiro lugar da sua equipa.':editId?'Jogo antigo: mantém a regra anterior (ponto ao capitão vencedor).':''}
document.querySelectorAll('input[name=modo]').forEach(r=>r.addEventListener('change',modoInfo));
function setPlayed(p){for(const r of document.querySelectorAll('input[name=hj]'))r.checked=r.value===(p?'1':'0');$('fplay').classList.toggle('hide',!p);$('fnoplay').classList.toggle('hide',p)}
/* ---------- bloqueio de edição: só uma pessoa de cada vez em cada jogo ---------- */
const LOCK_TTL=120000;let formOpen=false,myLock=null,lockBeat=null,openSnap=null;
const lockOf=gid=>{const l=propostas['lk-'+gid];return l&&l.tipo==='lock'&&Date.now()-l.t<LOCK_TTL?l:null};
const lockedByOther=gid=>{const l=lockOf(gid);return l&&l.por!==me.id?l:null};
const hhmm=t=>new Date(t).toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'});
async function takeLock(gid){
  const o=lockedByOther(gid);if(o)return o;
  if(myLock&&myLock!==gid)await dropLock();
  const ok=await save('propostas/lk-'+gid,{tipo:'lock',alvo:gid,por:me.id,autor:myPlayer()||'admin',t:Date.now()});
  if(!ok)return {autor:'?',t:Date.now()};
  await new Promise(r=>setTimeout(r,900));           /* se dois abrirem ao mesmo tempo, fica quem gravou por último */
  const l=propostas['lk-'+gid];if(l&&l.por!==me.id)return l;
  myLock=gid;clearInterval(lockBeat);
  lockBeat=setInterval(()=>{if(!myLock)return;const c=propostas['lk-'+myLock];
    if(c&&c.por!==me.id){lostLock(c);return}
    save('propostas/lk-'+myLock,{tipo:'lock',alvo:myLock,por:me.id,autor:myPlayer()||'admin',t:Date.now()})},30000);
  return null;
}
async function dropLock(){const g=myLock;myLock=null;formOpen=false;clearInterval(lockBeat);
  if(g){const c=propostas['lk-'+g];if(c&&c.por===me.id)try{await db.doc('propostas/lk-'+g).delete()}catch(x){}}}
function lostLock(c){dropLock();openForm(null,null,true);location.hash='#jogos';note((c.autor||'Outra pessoa')+' assumiu a edição deste jogo. As tuas alterações não foram gravadas.')}
const busyMsg=l=>(l.autor||'Outra pessoa')+' está a editar este jogo desde as '+hhmm(l.t)+'. Espera que termine (fica livre ao fim de 2 minutos sem atividade).';
async function startEdit(id,preset){
  const gid=id||'g'+((preset&&preset.data)||'').replace(/-/g,'');
  if(id&&!isAdm()&&(games.find(g=>g.id===id)||{}).r)return note('O resultado deste jogo já foi confirmado: as equipas e o resultado já não podem ser alterados.');
  if(id&&!isAdm()&&Object.values(propostas).some(p=>p.tipo==='jogo'&&p.estado==='pendente'&&(p.alvo===id||p.de===id)))return note('Já há uma alteração deste jogo à espera de aprovação.');
  if(gid.length>1){const o=lockedByOther(gid);if(o)return note(busyMsg(o))}
  formOpen=true;openForm(id,preset);location.hash='#novo';
  const gk=id||'g'+$('fdate').value.replace(/-/g,'');
  const o=await takeLock(gk);
  if(o){formOpen=false;openForm(null,null,true);location.hash='#jogos';note(busyMsg(o))}
}
function openForm(id,preset,noLock){
  editId=id;const g=id?games.find(x=>x.id===id):preset||null;fCol=g&&g.coletes||null;openSnap=id&&g?JSON.stringify(g):null;
  $('ftitle').textContent=(id?(g.r||g.cancelado?'Editar jogo de ':'Registar resultado de ')+fdt(g.data):g&&g.data?'Registar resultado de '+fdt(g.data):'Registar jogo')+'';
  let d=g&&g.data;
  if(!d){const last=[...games].filter(g=>!semJogoFut(g)).sort((a,b)=>a.data<b.data?1:-1)[0];d=last?addD(last.data,7):nextThu(today())}
  $('fdate').value=d;
  setPlayed(!(g&&g.cancelado));
  for(const r of document.querySelectorAll('input[name=modo]'))r.checked=!!(g&&g.modo===r.value);modoInfo();$('fmot').value=g&&g.motivo||'';
  for(const r of document.querySelectorAll('#fres input'))r.checked=!!(g&&r.value===g.r);
  {const cl=(g&&g.coletes)||fCol;$('fresl').textContent='Resultado da '+eqNome(cl,'a',g).replace(/^Primeira/,'primeira');$('fteams').innerHTML=teamHtml('a',eqNome(cl,'a',g),g&&g.a||[])+teamHtml('b',eqNome(cl,'b',g),g&&g.b||[])}
  $('fteams').dataset.built=1;$('ferr').textContent='';refreshSelects();
  lateBoxes(g&&g.atr||[]);
}
function refreshSelects(){
  const all=[...document.querySelectorAll('#fteams select')],val=s=>s.value===OUT?'':s.value;
  for(const s of all){
    const o=document.querySelector(`[data-o="${s.dataset.t}${s.dataset.i}"]`);
    const v=s.value===OUT?(o.value.trim()||OUT):s.value;
    const taken=new Set(all.filter(x=>x!==s).map(val).filter(n=>n&&n!==SUB));
    s.innerHTML=opts(v===OUT?'':v,taken);if(v===OUT)s.value=OUT;
    o.classList.toggle('hide',s.value!==OUT);
  }
  lateBoxes();
}
function readTeam(k){return [...document.querySelectorAll(`select[data-t="${k}"]`)].map(s=>s.value===OUT?document.querySelector(`[data-o="${k}${s.dataset.i}"]`).value.trim():s.value)}
function lateBoxes(checked){
  const cur=checked||[...document.querySelectorAll('#flate input:checked')].map(i=>i.value);
  const ps=[...readTeam('a'),...readTeam('b')].filter(n=>n&&inRoster(n));
  $('flate').innerHTML=ps.length?ps.map(n=>`<label><input type="checkbox" value="${esc(n)}"${cur.includes(n)?' checked':''}>${esc(n)}</label>`).join(''):'<span class="tag">Escolhe primeiro os jogadores.</span>';
}
for(const r of document.querySelectorAll('input[name=hj]'))r.addEventListener('change',()=>setPlayed(r.value==='1'&&r.checked||(r.value==='0'&&!r.checked)));
$('fteams').addEventListener('change',e=>{
  const s=e.target;if(s.tagName==='SELECT'){const o=document.querySelector(`[data-o="${s.dataset.t}${s.dataset.i}"]`);o.classList.toggle('hide',s.value!==OUT);if(s.value===OUT)o.focus();refreshSelects();return}
  lateBoxes();
});
$('fteams').addEventListener('input',e=>{if(e.target.dataset.o)lateBoxes()});
$('fcancel').addEventListener('click',()=>{dropLock();openForm(null,null,true);location.hash='#jogos'});
$('fdate').addEventListener('change',async()=>{if(editId||!$('fdate').value)return;const o=await takeLock('g'+$('fdate').value.replace(/-/g,''));if(o){$('ferr').textContent=busyMsg(o)}else $('ferr').textContent=''});
addEventListener('pagehide',()=>{if(myLock)dropLock()});
$('f').addEventListener('submit',async e=>{
  e.preventDefault();const err=t=>$('ferr').textContent=t;
  if(!db||!isApo())return err('Não tens permissão para registar jogos.');
  const data=$('fdate').value;if(!data)return err('Falta a data.');
  const id='g'+data.replace(/-/g,'');
  if(id!==editId&&games.some(g=>g.id===id))return err('Já existe um registo nessa data. Edita-o na lista de jogos.');
  const lk=editId||id,ol=lockedByOther(lk)||(editId&&id!==editId?lockedByOther(id):null);
  if(ol)return err(busyMsg(ol));
  if(myLock!==lk){const o=await takeLock(lk);if(o)return err(busyMsg(o))}
  if(editId&&!isAdm()&&(games.find(g=>g.id===editId)||{}).r)return err('O resultado deste jogo já foi confirmado e não pode ser alterado.');
  if(editId){const cur=games.find(g=>g.id===editId);if(!cur||JSON.stringify(cur)!==openSnap)return err('Este jogo foi alterado por outra pessoa enquanto editavas. Sai e volta a abrir para veres a versão atual.')}
  const houve=document.querySelector('input[name=hj]:checked').value==='1';
  let doc;
  if(!houve)doc={data,cancelado:true,motivo:$('fmot').value.trim()};
  else{
    const r=(document.querySelector('#fres input:checked')||{}).value;
    const a=readTeam('a'),b=readTeam('b'),modo=(document.querySelector('input[name=modo]:checked')||{}).value;
    if(!modo&&!editId)return err('Indica como foram feitas as equipas.');
    if(!r)return err('Falta o resultado do jogo.');
    const miss=[...a,...b].filter(x=>!x).length;
    if(miss)return err('Faltam preencher '+miss+(miss>1?' vagas':' vaga')+'. Usa "Substituto" se faltou alguém.');
    const all=[...a,...b].filter(n=>n!==SUB);const dup=all.find((n,i)=>all.indexOf(n)!==i);
    if(dup)return err(dup+' aparece mais do que uma vez.');
    doc={data,r,a,b,atr:[...document.querySelectorAll('#flate input:checked')].map(i=>i.value)};if(fCol)doc.coletes=fCol;if(modo)doc.modo=modo;
    /* nomes dos substitutos (os do registo anterior ou os das equipas publicadas), para o skill deles continuar de jogo para jogo */
    {const cur=editId&&games.find(g=>g.id===editId),S=subsJogo({...doc,...(cur&&cur.sn?{sn:cur.sn}:{})});if(S.a.length||S.b.length)doc.sn=S}
    /* quem disse que ia e desistiu antes do jogo (para a crónica): só o admin e os apontadores leem as desistências, por isso fica gravado no jogo */
    {const cur=editId&&games.find(g=>g.id===editId),des=desistentes(data,[...a,...b],cur&&cur.des);if(des.length){doc.des=des;const M={...((cur&&cur.desm)||{}),...motivosDes(data)},dm={};for(const n of des)if(M[n])dm[n]=M[n];if(Object.keys(dm).length)doc.desm=dm}}
    const fg={a,b,modo},rt=r==='E'?'Empate':r==='V'?'Ganhou a '+eqNome(fCol,'a',fg):'Ganhou a '+eqNome(fCol,'b',fg),at=doc.atr.length?'\nAtrasados: '+doc.atr.join(', '):'';
    if(!confirm('Confirmas as equipas e o resultado?\n\n'+eqNome(fCol,'a',fg)+': '+a.join(', ')+'\n'+eqNome(fCol,'b',fg)+': '+b.join(', ')+'\nResultado: '+rt+at+''+(editId&&(games.find(g=>g.id===editId)||{}).r?'\n\nEste jogo já tinha resultado confirmado. Como administrador podes alterá-lo.':'\n\nDepois de gravar já não é possível alterar (só o administrador).')))return;
  }
  /* o apontador grava diretamente (já não precisa de aprovação); só não pode mudar a data de um jogo existente */
  if(!isAdm()&&editId&&editId!==id)return err('Só o administrador pode mudar a data de um jogo já registado.');
  const tinhaR=editId&&(games.find(g=>g.id===editId)||{}).r;
  if(await save('jogos/'+id,doc)){
    if(doc.r&&!tinhaR)avisaResultado(id);
    if(editId&&editId!==id)try{await db.doc('jogos/'+editId).delete()}catch(x){}
    month=mkey(data);gsel=id;await dropLock();openForm(null,null,true);location.hash='#jogos';
  }
});

/* desistência de quem já estava convocado: a justificação é obrigatória (fica na crónica). null = cancelou */
function pedeMotivo(nome,proprio){let q=proprio?'Estavas convocado. Porque é que desistes?\n\n(A justificação é obrigatória e pode aparecer na crónica do jogo.)':'Vais tirar o '+nome+' da convocatória. Qual é o motivo?\n\n(Obrigatório. O '+nome+' recebe uma notificação com este motivo, e pode aparecer na crónica do jogo.)';
  for(;;){const m=prompt(q);if(m===null)return null;const t=m.replace(/\s+/g,' ').trim().slice(0,120);if(t)return t;q='A justificação é obrigatória. Escreve o motivo (ou Cancelar para não desistir).'}}
async function registaDesist(d,nome,motivo,adm){const id='d'+Date.now()+Math.random().toString(36).slice(2,6),doc={nome};if(motivo)doc.motivo=motivo;if(adm)doc.adm=true;
  if(await save('propostas/'+id,{tipo:'desistencia',alvo:d,doc,por:me.id,autor:myPlayer()||'',t:Date.now(),estado:'aviso'}))
    try{window.SB&&window.SB.functions.invoke('notificar',{body:{desistencia:id}}).catch(()=>{})}catch(x){}}
/* justificações dadas nas desistências de uma data (a mais recente de cada jogador) */
function motivosDes(data){const o={};for(const p of Object.values(propostas).filter(p=>p.tipo==='desistencia'&&p.alvo===data&&p.doc&&p.doc.motivo).sort((x,y)=>x.t-y.t))o[p.doc.nome]=p.doc.motivo;return o}
/* desistências de uma data (propostas 'desistencia'), sem quem acabou por jogar ou voltou a dizer que ia */
function desistentes(data,jogou,antes){const P=presence(data),out=[];
  const L=Object.values(propostas).filter(p=>p.tipo==='desistencia'&&p.alvo===data&&p.doc&&p.doc.nome).sort((x,y)=>x.t-y.t).map(p=>p.doc.nome);
  for(const n of [...(antes||[]),...L])if(n!==SUB&&!jogou.includes(n)&&!(P.map[n]&&P.map[n].vai)&&!out.includes(n))out.push(n);
  return out}
