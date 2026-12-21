/* Futeboladas FC — jogadores, acessos e contas */
/* ---------- jogadores e acessos ---------- */
const skOpts=v=>Array.from({length:6},(_,i)=>`<option${i===v?' selected':''}>${i}</option>`).join('');
$('rsk').innerHTML=skOpts(SKDEF);
function renderRoster(){
  const S=compute(games,roster),J=Object.fromEntries(S.list.map(s=>[s.nome,s.J]));
  const rs=[...roster].sort((a,b)=>(b.ativo!==false)-(a.ativo!==false)||a.nome.localeCompare(b.nome,'pt'));
  $('rtab').innerHTML=`<thead><tr><th class="l">Nome</th><th>Jogos</th>${isAdm()?'<th>Skill</th><th></th>':''}</tr></thead><tbody>`+rs.map(r=>`<tr><td class="l"><button type="button" class="pname" data-card="${esc(r.nome)}">${avatar(r.nome)}<span>${esc(r.nome)}</span></button>${r.ativo===false?'<span class="tag">saiu</span>':''}</td><td>${J[r.nome]||0}</td>${isAdm()?`<td><select data-sk="${esc(r.nome)}" style="width:4.5em" aria-label="Skill de ${esc(r.nome)}">${skOpts(skillOf(r.nome))}</select></td><td><button class="btn" data-n="${esc(r.nome)}">${r.ativo===false?'Voltou':'Saiu'}</button></td>`:''}</tr>`).join('')+'</tbody>';
  if(!isAdm())return;
  renderAccess();
}
function backupJSON(){
  const fb={};for(const [id,f] of Object.entries(fotos)){if(!f.jogador||!f.img||!fotoOk(id,f))continue;const k='j-'+slug(f.jogador);if(!fb[k]||f.t>fb[k].t)fb[k]=f}
  return JSON.stringify({v:2,criado:new Date().toISOString(),plantel:roster.map(r=>({...r,skill:skillOf(r.nome)})),skills,jogos:[...games].sort((a,b)=>a.data<b.data?-1:1).map(({id,...g})=>g),pagamentos:pags,campo,caixa,conv,votos,mvpvotos,fotos:fb});
}
async function renderAccess(){
  const ids=[...new Set([...Object.keys(acessos),...Object.keys(pedidos),me.id].filter(Boolean))];
  const ps=U&&U.profiles?await U.profiles(ids):{};
  const nm=id=>(ps[id]&&ps[id].name)||'Conta sem nome visível';
  const plOpts=v=>'<option value="">— jogador —</option>'+roster.filter(r=>r.ativo!==false).map(r=>`<option${r.nome===v?' selected':''}>${esc(r.nome)}</option>`).join('');
  const roleChecks=(id,vals,attr)=>`<span class="checks" style="gap:4px">${Object.entries(PAPEL).map(([k,l])=>`<label style="min-height:36px;padding:0 10px"><input type="checkbox" ${attr}="${id}" value="${k}"${vals.includes(k)?' checked':''}${k==='jogador'?' checked disabled title="Todas as contas são Jogador"':attr==='data-ar'&&id===me.id&&me.owner&&k==='admin'?' disabled':''}>${l}</label>`).join('')}</span>`;
  $('aped').innerHTML=Object.entries(pedidos).filter(([id])=>!acessos[id]).map(([id,p])=>`<li><span>${esc(nm(id))}<br><span class="tag" style="margin:0">diz ser ${esc(p.jogador||'?')}</span></span><span class="mini" style="flex-wrap:wrap">${roleChecks(id,['jogador'],'data-pr')}<button class="btn ok" data-ap="${id}">Aprovar</button></span></li>`).join('')||'<li class="tag">Sem pedidos.</li>';
  const list=Object.keys(acessos);if(me.id&&!list.includes(me.id))list.unshift(me.id);
  { const pend=Object.keys(pedidos).filter(id=>!acessos[id]).length,act=roster.filter(r=>r.ativo!==false),
      linked=new Set(list.map(id=>(acessos[id]||{}).jogador).filter(Boolean)),semConta=act.filter(r=>!linked.has(r.nome));
    const st=(n,l,c)=>`<span style="display:inline-flex;align-items:baseline;gap:5px;padding:6px 11px;border-radius:999px;background:var(--glass2);border:1px solid var(--line);font-size:13px;color:var(--mute)"><b class="${c||''}" style="font-size:15px;color:${c?'':'var(--ink)'}">${n}</b>${l}</span>`;
    $('astat').innerHTML=st(list.length+pend,'registados')+st(list.length,'com acesso','paid')+st(pend,'por aprovar',pend?'owe':'')+st(semConta.length,'sem conta');
    $('asem').textContent=semConta.length?'Ainda sem conta: '+semConta.map(r=>r.nome).join(', ')+'.':'Todos os jogadores ativos já têm conta.';
    $('apedn').textContent='('+pend+')';$('alistn').textContent='('+list.length+')'; }
  const R={admin:['Admin','#b3141b'],tesoureiro:['Tesoureiro','#a07d12'],apontador:['Apontador','#2a6f9e'],jogador:['Jogador','#6e6266']};
  const nmo=id=>((acessos[id]||{}).jogador||'')||'Sem jogador';
  list.sort((x,y)=>(y===me.id)-(x===me.id)||nmo(x).localeCompare(nmo(y),'pt'));
  keepOpen($('alist'),()=>$('alist').innerHTML=list.map(id=>{const a=acessos[id]||{},own=id===me.id&&me.owner,rs=own?[...new Set(['admin',...rolesOf(a)])]:rolesOf(a);
    return `<li class="acc"><details data-acc="${id}"><summary>${avatar(a.jogador||'?')}<span class="acc-n"><b>${esc(nmo(id))}</b>${id===me.id?' <span class="tag">(tu)</span>':''}<br><span class="tag" style="margin:0">${esc(nm(id))}</span></span><span class="acc-r">${rs.map(r=>`<i style="--c:${(R[r]||R.jogador)[1]}">${(R[r]||[r])[0]}</i>`).join('')}</span></summary>
    <div class="acc-b"><label>Jogador</label><select data-aj="${id}" aria-label="Jogador">${plOpts(a.jogador)}</select><label>Perfis</label>${roleChecks(id,rs,'data-ar')}${id===me.id?'':`<div class="pwr"><button class="btn" type="button" data-apw="${id}" style="align-self:flex-start">🔑 Repor password</button>${pwBox(id)}</div>`}${own?'':`<button class="btn no" data-ax="${id}" style="align-self:flex-start">Remover acesso</button>`}</div></details></li>`}).join(''));
}
/* ---------- admin: repor password (gera uma temporária; a pessoa é obrigada a mudar ao entrar) ---------- */
const pwRes={};
const pwMsg=(r)=>'Olá! A tua password da app Futeboladas FC foi reposta.\n\nEmail: '+r.email+'\nPassword temporária: '+r.pass+'\n\nEntra em '+location.origin+' e vais ter de escolher uma password nova.';
function pwBox(id){const r=pwRes[id];if(!r)return'';
  if(r.erro)return`<p class="err" style="margin:6px 0 0">${esc(r.erro)}</p>`;
  return`<div class="card" style="margin-top:8px;padding:12px;border-color:var(--gold)"><p class="tag" style="margin:0 0 4px">Password temporária para ${esc(r.email||'esta conta')}:</p><p style="margin:0 0 8px;font:800 22px/1.2 ui-monospace,monospace;letter-spacing:.04em;user-select:all">${esc(r.pass)}</p><div class="row" style="gap:8px"><button class="btn pri" type="button" data-apwc="${id}">Copiar mensagem</button><button class="btn" type="button" data-apwx="${id}">Esconder</button></div><p class="tag" style="margin:8px 0 0">Envia-a só à própria pessoa. Ao entrar, a app obriga-a a escolher uma password nova. Some daqui em 10 minutos.</p></div>`}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-apw],button[data-apwc],button[data-apwx]');if(!b||!isAdm())return;
  if(b.dataset.apwx){delete pwRes[b.dataset.apwx];renderAccess();return}
  if(b.dataset.apwc){const r=pwRes[b.dataset.apwc];if(!r)return;try{await navigator.clipboard.writeText(pwMsg(r));note('Mensagem copiada. Cola-a no WhatsApp da pessoa.')}catch(x){note('Não deu para copiar: seleciona a password e copia à mão.')}return}
  const id=b.dataset.apw,quem=(acessos[id]||{}).jogador||'esta conta';
  if(!confirm('Repor a password de '+quem+'?\n\nA password atual deixa de funcionar. Vais receber uma temporária para lhe enviares.'))return;
  if(!window.SB)return;b.disabled=true;b.textContent='A gerar…';
  try{const {data,error}=await window.SB.functions.invoke('notificar',{body:{resetpass:id}});
    let msg=data&&data.erro;if(error&&!msg){try{msg=(await error.context.json()).erro}catch(x){}}
    pwRes[id]=data&&data.pass?{pass:data.pass,email:data.email}:{erro:msg||'Não foi possível repor a password.'}}
  catch(x){pwRes[id]={erro:'Não foi possível repor a password.'}}
  const keep=id;setTimeout(()=>{if(pwRes[keep]&&pwRes[keep].pass){delete pwRes[keep];renderAccess()}},10*60e3);
  await renderAccess();const d=document.querySelector(`#alist details[data-acc="${id}"]`);if(d)d.open=true});
/* separadores da página Jogadores (Contas e Cópias só para o administrador) */
let jtab='p';
document.addEventListener('change',e=>{if(e.target.name!=='jtab')return;jtab=e.target.value;for(const d of document.querySelectorAll('[data-jt]'))d.classList.toggle('hide',d.dataset.jt!==jtab);if(jtab==='a')loadNtf()});
/* ---------- admin: quem tem as notificações ativas (push_subs via notif_ativas, só o admin lê) ---------- */
async function loadNtf(){const box=$('ntfb');if(!box||!isAdm()||!window.SB)return;
  try{const {data,error}=await window.SB.rpc('notif_ativas');if(error)throw error;
    const ativ=Object.fromEntries((data||[]).map(x=>[x.user_id,x.n]));
    const contas=n=>Object.entries(acessos).filter(([,a])=>a&&a.jogador===n).map(([u])=>u);
    const L=roster.filter(r=>r.ativo!==false).map(r=>{const us=contas(r.nome);if(!us.length)return[r.nome,2,'👤','Sem conta na app','var(--mute)'];
      const k=us.reduce((s,u)=>s+(ativ[u]||0),0);return k?[r.nome,1,'🔔','Ativas'+(k>1?' ('+k+' telemóveis)':''),'var(--win)']:[r.nome,0,'🔕','Não ativadas','var(--loss)']});
    L.sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0],'pt'));
    const c=i=>L.filter(x=>x[1]===i).length;
    const st=(n,l,col)=>`<span style="display:inline-flex;align-items:baseline;gap:5px;padding:6px 11px;border-radius:999px;background:var(--glass2);border:1px solid var(--line);font-size:13px;color:var(--mute)"><b style="font-size:15px;color:${col}">${n}</b>${l}</span>`;
    box.innerHTML=`<div class="row" style="gap:8px;margin:0 0 6px">${st(c(1),'ativas','var(--win)')}${st(c(0),'não ativadas','var(--loss)')}${st(c(2),'sem conta','var(--ink)')}</div><ul style="list-style:none;margin:0;padding:0">`+
      L.map(([n,,i,t,col])=>`<li style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line)"><span style="flex:none;width:22px;text-align:center">${i}</span><b style="flex:1;min-width:0;font-weight:600;overflow-wrap:anywhere">${esc(n)}</b><span style="flex:0 1 52%;font-size:13px;line-height:1.3;color:${col};text-align:right">${t}</span></li>`).join('')+'</ul>';
  }catch(x){box.innerHTML='<p class="tag">Não foi possível ler as notificações'+(x&&x.message?' ('+esc(x.message)+')':'')+'.</p>'}}
$('ntfr').addEventListener('click',()=>{$('ntfb').innerHTML='<p class="tag">A carregar…</p>';loadNtf()});
$('rtab').addEventListener('change',async e=>{const s=e.target;if(!s.dataset.sk)return;await saveJogSk(s.dataset.sk,+s.value)});
$('rtab').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!b.dataset.n)return;const mk=mkey(today());
  const n=b.dataset.n,r0=roster.find(r=>r.nome===n),sai=r0&&r0.ativo!==false;
  if(sai&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirmar saída?';return}
  if(!await save('config/plantel',{roster:roster.map(r=>r.nome===n?(r.ativo===false?{...r,ativo:true,saida:null,desde:r.desde&&r.desde>mk?mk:r.desde||null}:{...r,ativo:false,saida:mk}):r)}))return;
  if(sai){const m={};let cut=0;for(const [id,a] of Object.entries(acessos)){if(a.jogador===n&&!(id===me.id&&me.owner)){cut++;continue}m[id]=a}
    if(cut)await save('config/acessos',{map:m});
    for(const [id,p] of Object.entries(pedidos))if(p.jogador===n)try{await db.doc('pedidos/'+id).delete()}catch(x){}
    note(n+' saiu.'+(cut?' O acesso à app foi cancelado.':''))}});
$('radd').addEventListener('click',async()=>{const n=$('rnew').value.trim().replace(/\s+/g,' ');
  if(!n)return $('rerr').textContent='Escreve o nome.';if(roster.some(r=>r.nome.toLowerCase()===n.toLowerCase()))return $('rerr').textContent='Esse nome já existe.';
  if(n.toLowerCase()===SUB.toLowerCase())return $('rerr').textContent='Nome reservado.';
  if(await save('config/plantel',{roster:[...roster,{nome:n,ativo:true,desde:mkey(today())}]})&&await saveJogSk(n,+$('rsk').value)){$('rnew').value='';$('rerr').textContent=''}});
$('v-jogadores').addEventListener('change',async e=>{const s=e.target;
  if(s.dataset.aj||s.dataset.ar){const id=s.dataset.aj||s.dataset.ar;const a={...(acessos[id]||{})};
    if(s.dataset.aj)a.jogador=s.value;
    else{let ps=[...document.querySelectorAll(`[data-ar="${id}"]:checked`)].map(i=>i.value);if(id===me.id&&me.owner&&!ps.includes('admin'))ps.unshift('admin');
      if(!ps.includes('jogador'))ps.unshift('jogador');a.papeis=ps;delete a.papel}
    await save('config/acessos',{map:{...acessos,[id]:a}})}});
$('v-jogadores').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ap){const id=b.dataset.ap,papeis=[...document.querySelectorAll(`[data-pr="${id}"]:checked`)].map(i=>i.value);if(!papeis.includes('jogador'))papeis.unshift('jogador');
    if(await save('config/acessos',{map:{...acessos,[id]:{jogador:pedidos[id].jogador||'',papeis}}}))try{await db.doc('pedidos/'+id).delete()}catch(x){}}
  if(b.dataset.ax){const m={...acessos};delete m[b.dataset.ax];await save('config/acessos',{map:m})}});
$('bdown').addEventListener('click',()=>{const t=backupJSON(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download='futeboladas-copia-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();$('berr').textContent='Cópia descarregada ('+Math.round(t.length/1024)+' KB).'});
$('bfile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('bk').value=await f.text();$('berr').textContent='Ficheiro carregado. Toca em Restaurar para substituir os dados.'});
$('bcopy').addEventListener('click',async()=>{$('bk').value=backupJSON();try{await navigator.clipboard.writeText($('bk').value);$('berr').textContent='Copiado.'}catch(x){$('bk').select();$('berr').textContent='Seleciona e copia à mão.'}});
$('brest').addEventListener('click',async e=>{
  const b=e.target;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Substituir tudo?';return}
  delete b.dataset.sure;b.textContent='Restaurar';
  try{const o=JSON.parse($('bk').value);if(!o||typeof o!=='object')throw 0;
    /* importação parcial: só grava as partes que vêm no texto */
    const feito=[];
    if(Array.isArray(o.plantel)){
      const sk={jog:{...(skills.jog||{}),...((o.skills||{}).jog||{})},subs:{...(skills.subs||{}),...((o.skills||{}).subs||{})}};
      for(const r of o.plantel)if(okSk(r.skill))sk.jog[r.nome]=r.skill;
      await db.doc('config/skills').set(sk);
      await db.doc('config/plantel').set({roster:o.plantel.map(({skill,...r})=>r)});feito.push(o.plantel.length+' jogadores')}
    if(o.conv){const sk={...skills,subs:{...(skills.subs||{})}};let ch=false;
      for(const [d,c] of Object.entries(o.conv))for(const x of c.subs||[])if(okSk(x.skill)){sk.subs[d+'|'+x.nome]=x.skill;ch=true}
      if(ch)await db.doc('config/skills').set(sk);
      o.conv=Object.fromEntries(Object.entries(o.conv).map(([d,c])=>[d,c.subs?{...c,subs:c.subs.map(({skill,...x})=>x)}:c]))}
    if(Array.isArray(o.jogos)){for(const g of o.jogos)await db.doc('jogos/g'+g.data.replace(/-/g,'')).set(g);if(o.jogos.length)feito.push(o.jogos.length+' jogos')}
    if(o.pagamentos){const ks=Object.keys(o.pagamentos);for(const k of ks)await db.doc('pagamentos/'+k).set(o.pagamentos[k]);feito.push(ks.length+' meses de quotas')}
    if(o.campo)await db.doc('config/campo').set(o.campo);
    if(o.caixa){await db.doc('config/caixa').set({...caixa,...o.caixa});feito.push('caixa')}
    for(const c of ['conv','votos','mvpvotos','fotos'])for(const [k,v] of Object.entries(o[c]||{}))await db.doc(c+'/'+k).set(v);
    $('berr').textContent='Restaurado: '+(feito.join(', ')||'nada para gravar')+'.';
  }catch(x){$('berr').textContent=x instanceof SyntaxError?'Texto inválido: confirma que colaste o texto todo, do primeiro { ao último }.':'Falha ao gravar: '+(x&&(x.message||x.code)||x)}
});

