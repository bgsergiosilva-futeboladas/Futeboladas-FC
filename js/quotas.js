/* Futeboladas FC — quotas e caixa */
/* ---------- pagamentos ---------- */
const PSTART='2025-12';
function monthsList(){const out=[];let k=PSTART;const now=mkey(today());while(k<=now){out.push(k);k=mkAdd(k,1)}return out}
const feeOf=k=>pags[k]&&pags[k].valor!=null?pags[k].valor:feeDefault(k);
const XT={campo:'Pagamento do campo',jantar:'Jantar',bola:'Bola / material',outra:'Outra despesa',entrada:'Outra entrada','acerto+':'Acerto de saldo','acerto-':'Acerto de saldo'};
const xcats=()=>caixa.cats||[],xLabel=t=>XT[t]||(xcats().find(c=>c.id===t)||{}).nome||'Despesa';
const isEnt=t=>t==='entrada'||t==='acerto+'||!!(xcats().find(c=>c.id===t)||{}).ent;
function renderXt(){const sel=$('xt');if(document.activeElement===sel)return;const v=sel.value||'campo';
  const fixS=['campo','jantar','bola','outra'],cs=xcats();
  sel.innerHTML='<optgroup label="Saídas">'+fixS.map(k=>`<option value="${k}">${XT[k]}</option>`).join('')+cs.filter(c=>!c.ent).map(c=>`<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join('')+'</optgroup>'+
    '<optgroup label="Entradas"><option value="entrada">Outra entrada de dinheiro</option>'+cs.filter(c=>c.ent).map(c=>`<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join('')+'</optgroup>'+
    '<option value="__nova">＋ Nova categoria…</option>';
  sel.value=[...sel.options].some(o=>o.value===v)&&v!=='__nova'?v:'campo'}
function cellState(r,k){const d=pags[k]||{};if(!charged(r,k))return'fora';if((d.isentos||[]).includes(r.nome))return'isento';return d.pagos&&d.pagos[r.nome]?'pago':'falta'}
function ledger(){
  /* meses até hoje + meses futuros que já têm pagamentos adiantados ou movimentos (entram na caixa, mas ainda não contam como dívida) */
  const cur=mkey(today()),fut=Object.keys(pags).filter(k=>k>cur&&/^\d{4}-\d{2}$/.test(k)&&(Object.keys(pags[k].pagos||{}).length||(pags[k].mov||[]).length)).sort();
  const ms=[...monthsList()];if(fut.length)for(let k=mkAdd(cur,1);k<=fut[fut.length-1];k=mkAdd(k,1))ms.push(k);
  const deb={},cash=[];let owe=0,saldo=+(caixa.saldoInicial||0);
  for(const k of ms){const d=pags[k]||{};let rec=0;
    for(const r of roster){const s=cellState(r,k);
      if(s==='pago')rec+=d.pagos[r.nome].valor??feeOf(k);
      else if(s==='falta'&&k<=cur){owe+=feeOf(k);(deb[r.nome]=deb[r.nome]||[]).push(k)}}
    const xs=d.mov||[],sum=f=>xs.filter(f).reduce((s,x)=>s+x.valor,0);
    const ent=sum(x=>isEnt(x.tipo)),campoV=sum(x=>x.tipo==='campo'),outV=sum(x=>x.tipo!=='campo'&&!isEnt(x.tipo));
    const dif=rec+ent-campoV-outV;saldo+=dif;cash.push({k,rec,ent,campo:campoV,out:outV,dif});}
  return {ms,deb,owe,cash,saldo:Math.round(saldo*100)/100};
}
const mshort=k=>MES[+k.slice(5)-1].slice(0,3).toLowerCase()+' '+k.slice(2,4);
function renderPay(){
  const L=ledger(),mp=myPlayer(),cur=mkey(today());
  $('pmine').classList.toggle('hide',!mp);
  if(mp){const d=L.deb[mp]||[],tot=d.reduce((s,k)=>s+feeOf(k),0);
    const av=Object.entries(propostas).find(([,p])=>p.tipo==='pagamento'&&p.por===me.id);
    let pay='';
    if(av&&av[1].estado==='pendente')pay=`<div class="mbw"><p style="margin:0">Avisaste que pagaste ${euro(av[1].doc.valor)} por MB WAY (${av[1].doc.meses.map(mname).join(', ')}). À espera da confirmação do tesoureiro.</p><button class="btn" style="margin-top:8px" data-mbc="${av[0]}">Cancelar aviso</button></div>`;
    else if(d.length&&caixa.mbway){const desc='Quota '+d.map(k=>mshort(k)).join('+')+' '+mp;
      pay=`<div class="mbw"><h3><i>MB WAY</i>Pagar agora</h3>${av&&av[1].estado==='rejeitada'?`<p class="owe" style="margin:0 0 6px">O último aviso não foi confirmado${av[1].nota?': '+esc(av[1].nota):''}. <button class="btn" data-mbc="${av[0]}">Dispensar</button></p>`:''}
      <div class="kv"><span class="tag" style="margin:0">Valor</span><b>${euro(tot)}</b><button class="btn" data-cp="${tot.toFixed(2).replace('.',',')}">Copiar</button></div>
      <div class="kv"><span class="tag" style="margin:0">Para</span><b>${esc(caixa.mbway)}</b>${caixa.mbwayNome?`<span class="tag" style="margin:0">${esc(caixa.mbwayNome)}</span>`:''}<button class="btn" data-cp="${esc(caixa.mbway.replace(/\s/g,''))}">Copiar número</button></div>
      <div class="kv"><span class="tag" style="margin:0">Descrição</span><span>${esc(desc)}</span><button class="btn" data-cp="${esc(desc)}">Copiar</button></div>
      <button class="btn pri" data-mbopen="${esc(caixa.mbway.replace(/\s/g,''))}" style="width:100%;margin:8px 0 4px;background:#d6002a">Abrir a app MB WAY</button>
      <p class="tag" style="margin:0 0 6px">O número é copiado ao abrir: na app MB WAY escolhe <b>Enviar dinheiro</b>, cola o número e escreve o valor.</p>
      <ol><li>Abre a app MB WAY (ou a do teu banco) e escolhe <b>Enviar dinheiro</b>.</li><li>Cola o número, o valor e a descrição.</li><li>Depois de enviares, volta aqui e carrega em <b>Já paguei</b>.</li></ol>
      <button class="btn pri" data-mbp="1">Já paguei ${euro(tot)}</button></div>`}
    /* só aparece quando há algo a fazer: pagar por MB WAY ou um aviso de pagamento pendente */
    if(!pay&&d.length)pay=`<div class="qdeve" role="alert"><span class="qd-i">⚠️</span><div><span>Tens quotas por pagar</span><b>Deves ${euro(tot)}</b><small>${d.length} quota${d.length>1?'s':''} · fala com o tesoureiro para pagar</small></div></div>`;
    if(!pay&&!d.length)pay=`<div class="qdeve ok"><span class="qd-i">✅</span><div><span>Quotas em dia</span><b>Boa, está tudo pago!</b><small>Não deves nada. Continua assim 💪</small></div></div>`;
    $('pmine').classList.toggle('hide',!pay);$('pmine').classList.toggle('qd-c',pay.startsWith('<div class="qdeve'));$('pmine').innerHTML=pay}

  /* resumo da caixa e da quota do mês: visível a todos os jogadores (são totais, sem nomes) */
  /* o jogador não tem acesso aos pagamentos dos outros: o tesoureiro/admin calcula os totais e grava-os em config/resumo (só números, sem nomes) */
  {let Q=null;
  if(isTes()){const due=roster.filter(r=>['pago','falta'].includes(cellState(r,cur)));
    Q={mes:cur,saldo:+L.saldo.toFixed(2),owe:+L.owe.toFixed(2),paidN:due.filter(r=>cellState(r,cur)==='pago').length,dueN:due.length,
      recQ:+Object.values((pags[cur]||{}).pagos||{}).reduce((u,p)=>u+(p.valor??feeOf(cur)),0).toFixed(2),espQ:+(due.length*feeOf(cur)).toFixed(2)};
    const o=resumoQ||{};if(['mes','saldo','owe','paidN','dueN','recQ','espQ'].some(k=>o[k]!==Q[k])&&!resumoGrav){resumoGrav=true;save('config/resumo',{...Q,t:Date.now()}).finally(()=>{resumoGrav=false})}}
  else if(resumoQ&&resumoQ.mes)Q=resumoQ;
  $('psum').classList.toggle('hide',!Q);
  if(Q){const nome=MES[+Q.mes.slice(5)-1].toLowerCase(),pc=Q.espQ?Math.min(100,Math.round(Q.recQ/Q.espQ*100)):0;
  $('psum').innerHTML=`<div class="qs-top"><div><span>Saldo em caixa</span><b class="${Q.saldo<0?'owe':''}">${euro(Q.saldo)}</b></div><div><span>Quotas em dívida</span><b class="${Q.owe>0?'owe':''}">${euro(Q.owe)}</b></div></div>
    <div class="qs-m"><div class="qs-h"><span>Quota de ${nome}</span><span><b>${Q.paidN}</b> de ${Q.dueN} pagaram</span></div><div class="qs-bar" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div><div class="qs-f"><span>${euro(Q.recQ)} recebidos</span><span>${Q.espQ>Q.recQ?'faltam '+euro(Q.espQ-Q.recQ):'tudo recebido'}</span></div></div>${!isTes()&&Q.t?`<p class="tag" style="margin:10px 0 0">Atualizado a ${(d=>d.getDate()+' '+MES[d.getMonth()].slice(0,3).toLowerCase()+', '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'))(new Date(Q.t))}</p>`:''}`}}
  const tes=isTes();
  for(const e of document.querySelectorAll('.pay'))e.classList.toggle('hide',!tes);
  if(!tes)return;
  if(document.activeElement!==$('mbn'))$('mbn').value=caixa.mbway||'';if(document.activeElement!==$('mbt'))$('mbt').value=caixa.mbwayNome||'';
  const avs=Object.entries(propostas).filter(([,p])=>p.tipo==='pagamento'&&p.estado==='pendente').sort((a,b)=>a[1].t-b[1].t);
  $('pavisos').classList.toggle('hide',!avs.length);
  if(avs.length)keepSel($('pavisos'),()=>$('pavisos').innerHTML=`<h2 style="margin:0 0 6px">Pagamentos MB WAY avisados (${avs.length})</h2><p class="tag" style="margin:0 0 6px">Confirma na tua app MB WAY que o dinheiro chegou antes de aprovar.</p><ul class="plist">`+avs.map(([id,p])=>`<li style="flex-wrap:wrap"><span style="flex:1 1 14em"><b>${esc(p.autor)}</b> · ${euro(p.doc.valor)}<br><span class="tag" style="margin:0">${p.doc.meses.map(mname).join(', ')} · ${new Date(p.t).toLocaleString('pt-PT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span></span><span class="mini" style="flex-wrap:wrap"><input type="text" data-mbnota="${id}" placeholder="Nota (se recusar)" style="width:10em;min-height:36px"><button class="btn ok" data-mba="${id}">Confirmar</button><button class="btn no" data-mbr="${id}">Não recebi</button></span></li>`).join('')+'</ul>');
  /* registo de quotas do mês */
  const nxt=mkAdd(cur,1),pmonths=[...new Set([...L.ms,nxt])];if(!pgFrom||pgAuto||!pmonths.includes(pgFrom))pgFrom=cur;/* no dia 1 passa sozinho para o mês novo */const K=pgFrom,fee=feeOf(K);
  renderPgWarn();
  $('pgm').innerHTML=[...pmonths].reverse().map(k=>`<option value="${k}"${k===K?' selected':''}>${mname(k)}</option>`).join('');
  const ord={falta:0,pago:1,isento:2};
  const rq=roster.filter(r=>cellState(r,K)!=='fora').sort((a,b)=>ord[cellState(a,K)]-ord[cellState(b,K)]||a.nome.localeCompare(b.nome,'pt'));
  const np=rq.filter(r=>cellState(r,K)==='pago'),rec=np.reduce((s2,r)=>s2+(((pags[K]||{}).pagos||{})[r.nome].valor??fee),0);
  $('pgsum').innerHTML=`Quota de ${MES[+K.slice(5)-1].toLowerCase()}: <b>${euro(fee)}</b>${K===cur?'':` · ${np.length} de ${rq.filter(r=>cellState(r,K)!=='isento').length} pagaram · ${euro(rec)} recebidos`}`;
  keepOpen($('pgrid'),()=>$('pgrid').innerHTML=rq.map(r=>{const st=cellState(r,K),p=((pags[K]||{}).pagos||{})[r.nome];
    return `<li class="q ${st}"><details data-acc="${esc(r.nome)}"><summary><span class="qn">${avatar(r.nome)}<span><b>${esc(r.nome)}</b><br><span class="tag" style="margin:0">${st==='pago'?'Pago'+(p&&p.data?' a '+fdt(p.data):''):st==='isento'?'Dispensado este mês':K>cur?'Por pagar':'Em falta'}</span></span></span></summary>
      <div class="qx">${st==='isento'?`<button type="button" class="btn" data-qi="${esc(r.nome)}">Voltar a cobrar</button>`:st==='falta'?`<button type="button" class="btn" data-qi="${esc(r.nome)}">Dispensar em ${MES[+K.slice(5)-1].toLowerCase()}</button>`:'<span class="tag">Para anular, desliga o interruptor.</span>'}</div></details>
      ${st==='pago'&&pgUndo===r.nome?`<span class="qconf"><span class="tag" style="margin:0">Anular este pagamento?</span><button type="button" class="btn no" data-qa="${esc(r.nome)}">Anular</button><button type="button" class="btn" data-qk="1">Manter</button></span>`:st==='isento'?'<span class="tag" style="margin:0">—</span>':`<button type="button" class="tg${st==='pago'?' on':''}" role="switch" aria-checked="${st==='pago'}" aria-label="${esc(r.nome)} pagou" data-q="${esc(r.nome)}"><i></i></button>`}</li>`}).join('')||'<li class="tag">Ninguém a pagar neste mês.</li>');
  /* caixa */
  /* caixa por ano: 4 colunas (sem scroll horizontal); toca num mês para ver o detalhe */
  const anos=[...new Set(L.cash.map(c=>c.k.slice(0,4)))];if(!anos.includes(cashYear))cashYear=anos[anos.length-1]||String(new Date().getFullYear());
  const yi=anos.indexOf(cashYear),cy=L.cash.filter(c=>c.k.startsWith(cashYear));
  const antes=r2(+(caixa.saldoInicial||0)+L.cash.filter(c=>c.k<cashYear).reduce((s2,c)=>s2+c.dif,0)),fimAno=r2(antes+cy.reduce((s2,c)=>s2+c.dif,0));
  const curY=cashYear===mkey(today()).slice(0,4);
  $('pcashy').textContent=cashYear;$('pcashp').disabled=yi<=0;$('pcashn').disabled=yi>=anos.length-1;
  const rows=[...cy].reverse(),vis=cashAll||!curY?rows:rows.slice(0,3);
  $('pcash').innerHTML=`<thead><tr><th class="l">Mês</th><th>Entradas</th><th>Saídas</th><th>Saldo do mês</th></tr></thead><tbody>`+
    vis.map(c=>{const ent=c.rec+c.ent,sai=c.campo+c.out,op=cashOpen===c.k;
      return `<tr class="cxr" data-cx="${c.k}" style="cursor:pointer" aria-expanded="${op}"><td class="l"><b>${+c.k.slice(5)}</b> <span class="tag" style="margin:0">${op?'▴':'▾'}</span></td><td class="paid">${ent?'+'+euro(ent):'–'}</td><td class="owe">${sai?'−'+euro(sai):'–'}</td><td class="${c.dif<0?'owe':'paid'}">${euro(c.dif)}</td></tr>`+
      (op?`<tr><td colspan="4" class="tag" style="text-align:left;white-space:normal;padding-top:0">${MES[+c.k.slice(5)-1]}: quotas ${euro(c.rec)} · outras entradas ${euro(c.ent)} · campo −${euro(c.campo)} · despesas −${euro(c.out)}</td></tr>`:'')}).join('')+
    (vis.length<rows.length?`<tr><td class="l tag" colspan="4" style="text-align:left">… mais ${rows.length-vis.length} meses de ${cashYear}</td></tr>`:'')+
    `<tr><td class="l" colspan="3">${yi<=0?'Saldo inicial':'Transitado de '+(+cashYear-1)}</td><td>${euro(antes)}</td></tr></tbody>`+
    `<tfoot><tr><th class="l" colspan="3">${curY?'Saldo atual':'Saldo no fim de '+cashYear}</th><th class="${fimAno<0?'owe':'paid'}">${euro(fimAno)}</th></tr></tfoot>`;
  {const e2=cy.reduce((a,c)=>a+c.rec+c.ent,0),s2=cy.reduce((a,c)=>a+c.campo+c.out,0);$('pcashres').innerHTML=`${cashYear}${curY?' (até agora)':''}: entraram <b class="paid">${euro(e2)}</b> · saíram <b class="owe">${euro(s2)}</b>`;cashYearData={ano:cashYear,cy,antes,fimAno}}
  $('mbsum').textContent=caixa.mbway?(caixa.mbway+(caixa.mbwayNome?' · '+caixa.mbwayNome:'')):'Não configurado';
  $('pcashall').classList.toggle('hide',!curY||rows.length<=3);$('pcashall').textContent=cashAll?'Mostrar só os últimos 3 meses':'Ver todos os meses de '+cashYear+' ('+rows.length+')';
  $('pcashs').innerHTML='Saldo: <span class="'+(L.saldo<0?'owe':'paid')+'">'+euro(L.saldo)+'</span>';
  psSaldo=L.saldo;if(!$('psform').classList.contains('hide'))psDif();
  /* devedores */
  const dl=Object.entries(L.deb).sort((a,b)=>b[1].reduce((s,k)=>s+feeOf(k),0)-a[1].reduce((s,k)=>s+feeOf(k),0)||a[0].localeCompare(b[0],'pt'));
  keepOpen($('pdebt'),()=>$('pdebt').innerHTML=dl.map(([n,ks])=>`<li style="display:block;padding:0"><details data-acc="${esc(n)}"><summary style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px;list-style:none"><span>${esc(n)} <span class="tag" style="margin:0">${ks.length} ${ks.length>1?'meses':'mês'}</span></span><span class="owe">${euro(ks.reduce((s,k)=>s+feeOf(k),0))}</span></summary><p class="tag" style="margin:0 0 8px">${ks.map(mshort).join(', ')}</p></details></li>`).join('')||'<li class="paid">Ninguém deve nada.</li>');
  /* saídas */
  const xs=L.ms.flatMap(k=>((pags[k]||{}).mov||[]).map((x,i)=>({...x,k,i}))).sort((a,b)=>a.data<b.data?1:-1);
  $('xsum').textContent=xs.length?xs.length+' movimento'+(xs.length>1?'s':'')+' · último a '+fdt(xs[0].data):'nenhum';
  $('xmore').classList.toggle('hide',xs.length<=xShow);$('xmore').textContent='Ver mais ('+(xs.length-xShow)+')';
  $('xlist').innerHTML=xs.slice(0,xShow).map(x=>`<li><span>${esc(xLabel(x.tipo))}${x.desc?' · '+esc(x.desc):''}<br><span class="tag" style="margin:0">${fdt(x.data)}</span></span><span class="mini"><span class="${isEnt(x.tipo)?'paid':'owe'}">${isEnt(x.tipo)?'+':'−'}${euro(x.valor)}</span><button class="btn no" data-xk="${x.k}" data-xi="${x.i}" aria-label="Apagar">✕</button></span></li>`).join('')||'<li class="tag">Sem movimentos registados.</li>';
  renderXt();if(!$('xd').value)$('xd').value=today();
}
/* acerto de saldo: em vez de mexer no saldo inicial, regista um movimento "Acerto de saldo" com justificação obrigatória */
/* separadores da página das quotas (tesoureiro/admin) */
let ptab='q',cashYearData=null;
$('pcashx').addEventListener('click',()=>{const D=cashYearData;if(!D||!isTes())return;
  const n=v=>String(Math.round(v*100)/100).replace('.',','),q=t=>'"'+String(t).replace(/"/g,'""')+'"';
  const L2=[['Caixa Futeboladas FC '+D.ano],[],['Mês','Quotas','Outras entradas','Campo','Despesas','Saldo do mês'],
    ...D.cy.map(c=>[MES[+c.k.slice(5)-1],n(c.rec),n(c.ent),n(-c.campo),n(-c.out),n(c.dif)]),[],
    [(D.ano===String(+PSTART.slice(0,4))?'Saldo inicial':'Transitado de '+(+D.ano-1)),'','','','',n(D.antes)],['Saldo no fim','','','','',n(D.fimAno)],[],['Movimentos'],['Data','Tipo','Descrição','Valor']];
  for(const c of D.cy)for(const x of ((pags[c.k]||{}).mov||[]))L2.push([x.data,xLabel(x.tipo),x.desc||'',n(isEnt(x.tipo)?x.valor:-x.valor)]);
  const csv='\ufeff'+L2.map(r=>r.map(q).join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='caixa-futeboladas-'+D.ano+'.csv';document.body.appendChild(a);a.click();a.remove()});
document.addEventListener('change',e=>{if(e.target.name!=='ptab')return;ptab=e.target.value;for(const d of document.querySelectorAll('[data-pt]'))d.classList.toggle('hide',d.dataset.pt!==ptab)});
let psSaldo=0,xShow=10,cashAll=false;let cashYear=String(new Date().getFullYear()),cashOpen=null;
$('pcashp').addEventListener('click',()=>{cashYear=String(+cashYear-1);cashOpen=null;renderPay()});
$('pcashn').addEventListener('click',()=>{cashYear=String(+cashYear+1);cashOpen=null;renderPay()});
$('pcash').addEventListener('click',e=>{const r=e.target.closest('tr[data-cx]');if(!r)return;cashOpen=cashOpen===r.dataset.cx?null:r.dataset.cx;renderPay()});
$('pcashall').addEventListener('click',()=>{cashAll=!cashAll;renderPay()});
$('xmore').addEventListener('click',()=>{xShow+=20;renderPay()});
const r2=v=>Math.round(v*100)/100;
function psDif(){$('psnow').textContent='Saldo na app: '+euro(psSaldo);const v=$('psreal').value;
  if(v===''||isNaN(+v))return $('psdif').textContent='';const d=r2(+v-psSaldo);
  $('psdif').innerHTML=d===0?'Não há diferença: não é preciso acerto.':`Vai ser registado um acerto de <b class="${d>0?'paid':'owe'}">${d>0?'+':'−'}${euro(Math.abs(d))}</b>.`}
$('psfix').addEventListener('click',()=>{if(!isTes())return;$('psform').classList.remove('hide');$('psreal').value='';$('psjus').value='';$('psmsg').textContent='';psDif();$('psreal').focus()});
$('psno').addEventListener('click',()=>$('psform').classList.add('hide'));
$('psreal').addEventListener('input',psDif);
$('psok').addEventListener('click',async()=>{if(!isTes())return;const v=$('psreal').value,j=$('psjus').value.trim().replace(/\s+/g,' ');
  if(v===''||isNaN(+v))return $('psmsg').textContent='Escreve o saldo real da conta.';
  const d=r2(+v-psSaldo);if(d===0)return $('psmsg').textContent='O saldo já está certo.';
  if(j.length<10)return $('psmsg').textContent='Explica o motivo do acerto (pelo menos 10 caracteres).';
  if(!confirm('Registar um acerto de '+(d>0?'+':'−')+euro(Math.abs(d))+'?\n\nSaldo: '+euro(psSaldo)+' → '+euro(r2(+v))+'\nMotivo: '+j))return;
  const k=mkey(today()),c=pags[k]||{};const mov=[...(c.mov||[]),{tipo:d>0?'acerto+':'acerto-',valor:Math.abs(d),desc:j,data:today(),antes:psSaldo,depois:r2(+v)}];
  const b=$('psok');b.disabled=true;const ok=await save('pagamentos/'+k,{...c,mov});b.disabled=false;
  if(ok){$('psform').classList.add('hide');note('Acerto registado: saldo '+euro(r2(+v))+'.')}else $('psmsg').textContent='Não foi possível gravar.'});
async function copyTxt(t){try{await navigator.clipboard.writeText(t);note('Copiado: '+t)}catch(x){prompt('Copia:',t)}}
const MBW_AND='intent://#Intent;package=pt.sibs.android.mbway;S.browser_fallback_url='+encodeURIComponent('https://play.google.com/store/apps/details?id=pt.sibs.android.mbway')+';end';
const MBW_IOS='https://apps.apple.com/pt/app/mb-way/id918126133';
$('pmine').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mbopen!==undefined){try{await navigator.clipboard.writeText(b.dataset.mbopen)}catch(x){}
    const ua=navigator.userAgent;location.href=/android/i.test(ua)?MBW_AND:MBW_IOS;return}
  if(b.dataset.cp!==undefined)return copyTxt(b.dataset.cp);
  if(b.dataset.mbc){const p=propostas[b.dataset.mbc];if(p&&p.por===me.id)try{await db.doc('propostas/'+b.dataset.mbc).delete()}catch(x){note('Não foi possível cancelar.')}return}
  if(b.dataset.mbp){const mp=myPlayer(),d=ledger().deb[mp]||[];if(!d.length)return;
    for(const [id,p] of Object.entries(propostas))if(p.tipo==='pagamento'&&p.por===me.id)try{await db.doc('propostas/'+id).delete()}catch(x){}
    b.disabled=true;await propor({tipo:'pagamento',alvo:d[0],doc:{meses:d,valor:d.reduce((s,k)=>s+feeOf(k),0)}});b.disabled=false}});
$('pavisos').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!isTes())return;
  if(b.dataset.mba){const id=b.dataset.mba,p=propostas[id];if(!p)return;b.disabled=true;let ok=true;
    for(const k of p.doc.meses){const c=pags[k]||{},pg={...(c.pagos||{})};if(pg[p.autor])continue;pg[p.autor]={valor:feeOf(k),data:today(),via:'mbway'};
      ok=await save('pagamentos/'+k,{...c,pagos:pg,isentos:(c.isentos||[]).filter(x=>x!==p.autor)})&&ok}
    if(ok){await avisaPagamento(id,true);try{await db.doc('propostas/'+id).delete()}catch(x){}avisoAtraso(p.autor,p.doc.meses.reduce((a,m)=>m>a?m:a,''))}}
  if(b.dataset.mbr){const id=b.dataset.mbr,nota=(document.querySelector(`[data-mbnota="${id}"]`)||{}).value||'';if(await save('propostas/'+id,{...propostas[id],estado:'rejeitada',nota:nota.trim()}))avisaPagamento(id,false)}});
/* avisa o jogador: pagamento confirmado ou não validado pelo tesoureiro */
async function avisaPagamento(id,ok){try{if(window.SB)await window.SB.functions.invoke('notificar',{body:{pagamento:id,ok}})}catch(x){}}
$('mbsave').addEventListener('click',async()=>{const n=$('mbn').value.trim(),t=$('mbt').value.trim();
  if(!n&&t)return $('mbmsg').textContent='Escreve o número de telemóvel do MB WAY.';
  if(n&&!/^\+?[\d\s]{9,15}$/.test(n))return $('mbmsg').textContent='Número inválido: escreve os 9 algarismos, por exemplo 912 345 678.';
  if(await save('config/caixa',{...caixa,mbway:n,mbwayNome:t}))$('mbmsg').textContent=n?'Guardado: os jogadores já podem pagar por MB WAY para '+n+'.':'MB WAY desligado (sem número).'});
var pgFrom=null,pgUndo=null,pgAuto=true;
$('pgm').addEventListener('change',e=>{pgFrom=e.target.value;pgAuto=e.target.value===mkey(today());pgUndo=null;renderPay()});
/* ao registar um pagamento: avisar o tesoureiro se o jogador ainda deve meses anteriores */
let pgWarn=null;
function atrasosDe(n,k){const r=roster.find(x=>x.nome===n);if(!r)return[];return monthsList().filter(m=>m<k&&cellState(r,m)==='falta')}
function avisoAtraso(n,k){const ms=atrasosDe(n,k);pgWarn=ms.length?{n,k,ms}:null;renderPgWarn()}
function renderPgWarn(){const w=$('pgwarn');if(!w)return;
  if(pgWarn)pgWarn.ms=atrasosDe(pgWarn.n,pgWarn.k);/* atualiza: pode já ter pago entretanto */
  if(pgWarn&&!pgWarn.ms.length)pgWarn=null;
  w.classList.toggle('hide',!pgWarn);if(!pgWarn)return w.innerHTML='';
  const tot=pgWarn.ms.reduce((s2,m)=>s2+feeOf(m),0);
  w.innerHTML=`<p style="margin:0 0 8px"><b>⚠️ ${esc(pgWarn.n)} ainda deve ${pgWarn.ms.length>1?'meses anteriores':'um mês anterior'}:</b> ${pgWarn.ms.map(pgWarn.ms.length>3?mshort:mname).join(', ')} (${euro(tot)}).</p><div class="row" style="gap:8px"><button class="btn pri" type="button" id="pgwall">Registar também como pago${pgWarn.ms.length>1?'s':''}</button><button class="btn" type="button" id="pgwx">Fechar</button></div>`}
document.addEventListener('click',async e=>{
  if(e.target.closest('#pgwx')){pgWarn=null;renderPgWarn();return}
  const b=e.target.closest('#pgwall');if(!b||!pgWarn||!isTes())return;
  const {n,ms}=pgWarn;if(!confirm('Registar '+ms.map(mname).join(', ')+' como pago'+(ms.length>1?'s':'')+' por '+n+'?'))return;
  b.disabled=true;let ok=true;
  for(const m of ms){const c=pags[m]||{},pg={...(c.pagos||{})};if(pg[n])continue;pg[n]={valor:feeOf(m),data:today()};ok=await save('pagamentos/'+m,{...c,pagos:pg,isentos:(c.isentos||[]).filter(x=>x!==n)})&&ok}
  if(ok){note('Registado: '+n+' tem tudo pago até '+mname(ms[ms.length-1]).toLowerCase()+'.');pgWarn=null}
  renderPgWarn()});
$('pgrid').addEventListener('click',async e=>{
  const b=e.target.closest('button[data-q],button[data-qi],button[data-qa],button[data-qk]');if(!b||!isTes())return;
  if(b.dataset.qk){pgUndo=null;return renderPay()}
  const n=b.dataset.q||b.dataset.qi||b.dataset.qa,k=pgFrom,c=pags[k]||{},p={...(c.pagos||{})};let isen=[...(c.isentos||[])];
  const r=roster.find(x=>x.nome===n),st=cellState(r,k);
  if(b.dataset.q&&st==='pago'){pgUndo=n;return renderPay()}   /* pede confirmação antes de anular */
  if(b.dataset.qa){pgUndo=null;delete p[n]}
  else if(b.dataset.q){p[n]={valor:feeOf(k),data:today()};b.classList.add('on')}
  else{if(st==='isento')isen=isen.filter(x=>x!==n);else{isen.push(n);delete p[n]}}
  b.disabled=true;const okS=await save('pagamentos/'+k,{...c,pagos:p,isentos:isen});b.disabled=false;
  if(okS&&b.dataset.q&&p[n])avisoAtraso(n,k);
});
$('xt').addEventListener('change',e=>{const n=e.target.value==='__nova';$('xnew').classList.toggle('hide',!n);if(n){$('xcn').value='';$('xmsg').textContent='';$('xcn').focus()}});
$('xcno').addEventListener('click',()=>{$('xnew').classList.add('hide');$('xt').value='campo'});
$('xcok').addEventListener('click',async()=>{
  const nome=$('xcn').value.trim().replace(/\s+/g,' '),ent=document.querySelector('input[name="xcd"]:checked').value==='e';
  if(!nome)return $('xcn').focus();
  const all=[...Object.values(XT),'Outra entrada de dinheiro',...xcats().map(c=>c.nome)];
  const ex=xcats().find(c=>c.nome.toLowerCase()===nome.toLowerCase());
  if(ex||all.some(n=>n.toLowerCase()===nome.toLowerCase())){$('xnew').classList.add('hide');$('xt').blur();renderXt();if(ex)$('xt').value=ex.id;return $('xmsg').textContent='Essa categoria já existe.'}
  const id='c'+Date.now().toString(36);$('xcok').disabled=true;
  const ok=await save('config/caixa',{...caixa,cats:[...xcats(),{id,nome,ent}]});$('xcok').disabled=false;
  if(ok){caixa={...caixa,cats:[...xcats(),{id,nome,ent}]};$('xnew').classList.add('hide');$('xt').blur();renderXt();$('xt').value=id;$('xmsg').textContent='Categoria "'+nome+'" criada.'}
});

/* ---------- registo de alterações aos pagamentos (só admin) ---------- */
let rlog=null;
function rlogLines(r){
  const A=r.antes||{},D=r.depois||{},out=[],e=x=>esc(String(x));
  if(r.doc.startsWith('pagamentos/')){const k=r.doc.slice(11),m=MES[+k.slice(5)-1]+' '+k.slice(0,4);
    const pa=A.pagos||{},pd=D.pagos||{};
    for(const n of Object.keys(pd))if(!pa[n])out.push(`Quota de ${m}: marcou <b>${e(n)}</b> como pago (${euro(pd[n].valor??feeOf(k))})`);
    for(const n of Object.keys(pa))if(!pd[n])out.push(`Quota de ${m}: anulou o pagamento de <b>${e(n)}</b>`);
    const ia=A.isentos||[],id=D.isentos||[];
    for(const n of id)if(!ia.includes(n))out.push(`Quota de ${m}: dispensou <b>${e(n)}</b>`);
    for(const n of ia)if(!id.includes(n))out.push(`Quota de ${m}: voltou a cobrar <b>${e(n)}</b>`);
    const ma=A.mov||[],md=D.mov||[],sig=x=>JSON.stringify(x),sa=ma.map(sig),sd=md.map(sig);
    const mv=x=>`${e(xLabel(x.tipo))}${x.desc?' · '+e(x.desc):''} ${isEnt(x.tipo)?'+':'−'}${euro(x.valor)} (${fdt(x.data)})`;
    md.forEach((x,i)=>{if(!sa.includes(sd[i]))out.push(/^acerto/.test(x.tipo)?`⚖️ Caixa: <b>acerto de saldo</b> ${x.tipo==='acerto+'?'+':'−'}${euro(x.valor)}${x.antes!=null?' ('+euro(x.antes)+' → '+euro(x.depois)+')':''} · motivo: “${e(x.desc||'')}”`:'Caixa: registou o movimento '+mv(x))});
    ma.forEach((x,i)=>{if(!sd.includes(sa[i]))out.push('Caixa: apagou o movimento '+mv(x))});
    if(A.valor!==D.valor&&(A.valor!=null||D.valor!=null))out.push(`Quota de ${m}: valor ${A.valor!=null?euro(A.valor):'automático'} → ${D.valor!=null?euro(D.valor):'automático'}`);
    if(r.acao==='delete')out.push(`Apagou todos os registos de ${m}`);
  }else{
    if(A.saldoInicial!==D.saldoInicial)out.push(`Caixa: saldo inicial ${euro(+(A.saldoInicial||0))} → ${euro(+(D.saldoInicial||0))}`);
    if((A.mbway||'')!==(D.mbway||''))out.push(`MB WAY: número ${e(A.mbway||'—')} → ${e(D.mbway||'—')}`);
    if((A.mbwayNome||'')!==(D.mbwayNome||''))out.push(`MB WAY: titular ${e(A.mbwayNome||'—')} → ${e(D.mbwayNome||'—')}`);
    const ca=(A.cats||[]).map(c=>c.nome),cd=(D.cats||[]).map(c=>c.nome);
    for(const c of cd)if(!ca.includes(c))out.push('Caixa: criou a categoria “'+e(c)+'”');
  }
  return out}
function renderRlog(){if(!rlog)return;const q=$('rlogq').value;
  const rows=rlog.filter(r=>!q||(r.quem_nome||'?')===q).flatMap(r=>rlogLines(r).map(t=>({r,t})));
  $('rlogl').innerHTML=rows.map(({r,t})=>`<li style="flex-wrap:wrap"><span style="flex:1 1 16em">${t}</span><span class="tag" style="margin:0">${esc(r.quem_nome||'?')} · ${new Date(r.quando).toLocaleString('pt-PT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span></li>`).join('')||'<li class="tag">Sem alterações registadas.</li>'}
$('rlogb').addEventListener('click',async()=>{if(!isAdm()||!window.SB)return;const b=$('rlogb');b.disabled=true;b.textContent='A carregar…';
  const {data,error}=await window.SB.from('registo_pagamentos').select('quando,quem_nome,doc,acao,antes,depois').order('quando',{ascending:false}).limit(400);
  b.disabled=false;b.textContent='Atualizar';if(error)return note('Não foi possível ler o registo ('+error.message+').');
  rlog=data||[];const ppl=[...new Set(rlog.map(r=>r.quem_nome||'?'))].sort((a,b)=>a.localeCompare(b,'pt'));
  $('rlogq').innerHTML='<option value="">Todas as pessoas</option>'+ppl.map(n=>`<option>${esc(n)}</option>`).join('');$('rlogf').classList.remove('hide');renderRlog()});
$('rlogq').addEventListener('change',renderRlog);
$('xadd').addEventListener('click',async()=>{
  const data=$('xd').value,valor=Math.round(+$('xv').value*100)/100,tipo=$('xt').value;
  if(tipo==='__nova')return $('xmsg').textContent='Cria primeiro a categoria.';
  if(!data||!(valor>0))return $('xmsg').textContent='Indica a data e o valor.';
  const k=mkey(data),c=pags[k]||{};
  if(await save('pagamentos/'+k,{...c,mov:[...(c.mov||[]),{tipo,desc:$('xn').value.trim(),data,valor}]})){$('xv').value='';$('xn').value='';$('xmsg').textContent='Registado em '+mname(k)+'.'}
});
$('xlist').addEventListener('click',async e=>{
  const b=e.target.closest('button[data-xk]');if(!b)return;
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Apagar?';return}
  const k=b.dataset.xk,c=pags[k]||{},xs=[...(c.mov||[])];xs.splice(+b.dataset.xi,1);await save('pagamentos/'+k,{...c,mov:xs});
});

