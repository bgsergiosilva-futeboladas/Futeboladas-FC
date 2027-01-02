/* Futeboladas FC — gestos (arrastar entre separadores) e recortar a foto */
/* separador aberto no cartão do jogador */
var pctab='epoca';
document.addEventListener('change',e=>{if(e.target.name!=='pctab')return;pctab=e.target.value;for(const d of document.querySelectorAll('#pcbody [data-pt]'))d.classList.toggle('hide',d.dataset.pt!==pctab)});
/* folha (janela por cima da página) com ✕; usada pelo quiz */
function folha(html,label){const el=document.createElement('div');el.className='sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
  el.innerHTML=`<div class="pcard folha"><button class="pc-x" type="button" data-wx aria-label="Fechar">✕</button><div class="folha-c">${html}</div></div>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';
  el.addEventListener('click',ev=>{if(ev.target===el||ev.target.closest('[data-wx]')){el.remove();document.body.style.overflow=''}});return el}
/* ---------- arrastar para o lado muda de separador (Início, Convocatória, Quotas, Jogadores, Jogos e o cartão do jogador) ---------- */
(()=>{let x0=null,y0=0,t0=0,alvo=null;
  const vis=el=>el&&!el.classList.contains('hide')&&el.offsetParent!==null;
  const lista=root=>[...root.querySelectorAll('.seg[role="tablist"]')].find(t=>vis(t)&&t.querySelector('input[type=radio]'));
  addEventListener('touchstart',e=>{if(e.touches.length!==1)return;const t=e.target;
    if(t.closest('input,select,textarea,canvas,.ticker,.tk,.scroll,.stand-w,[data-noswipe]'))return x0=null;
    x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();alvo=t},{passive:true});
  addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
    if(Math.abs(dx)<60||Math.abs(dy)>Math.abs(dx)*.6||Date.now()-t0>700)return;
    const sh=alvo.closest('.sheet'),root=sh||document.querySelector('main section:not(.hide)');if(!root)return;
    const tl=lista(root);if(!tl)return;
    const ins=[...tl.querySelectorAll('input[type=radio]')].filter(i=>vis(i.closest('label')));const k=ins.findIndex(i=>i.checked);
    const n=ins[k+(dx<0?1:-1)];if(!n)return;
    n.checked=true;n.dispatchEvent(new Event('change',{bubbles:true}));
    const sc=sh?sh.querySelector('.pcard'):null;if(sc)sc.scrollTo({top:0});else window.scrollTo({top:0})},{passive:true});
})();
function openCard(nome){
  const s=playerStats(nome),r=roster.find(x=>x.nome===nome)||{};
  const c=career(nome),cq=conquistas(c),dr=duplasRivais(c);
  const canPhoto=(myPlayer()===nome)||isAdm();
  const tile=(v,l)=>`<div class="tl"><b>${v}</b><span>${l}</span></div>`;
  const curTxt=s.cur.n?({V:'vitória',E:'empate',D:'derrota'}[s.cur.t]+(s.cur.n>1?'s':''))+' seguida'+(s.cur.n>1?'s':''):'';
  const ms=Object.entries(s.months).sort(),mx=Math.max(1,...ms.map(m=>m[1]));
  $('pcbody').innerHTML=`<div class="pc-head">
    <div class="pc-photo">${avatar(nome,'pc-img')}${canPhoto?`<button class="pc-cam" id="pcphoto" type="button" aria-label="Mudar foto"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button>`:''}</div>
    <div class="pc-id"><span class="pc-pos">${s.pos}º</span><h2>${esc(nome)}</h2><p>${s.pts} pontos${r.ativo===false?' · saiu':''}${s.mvp?` · <span class="pc-mvp">MVP ×${s.mvp}</span>`:''}</p>${c.J>=100?'<span class="pc-gold">💎 Lenda · '+c.J+' jogos</span>':c.J>=50?'<span class="pc-gold">🥇 Membro Gold · '+c.J+' jogos</span>':''}
    <span class="form">${s.forma.map(x=>`<i class="f${x}">${x}</i>`).join('')}</span></div>
    <img class="pc-crest" src="${document.querySelector('.brand img').src}" alt=""></div>
  <div class="seg pctabs" role="tablist" aria-label="Secções do cartão">${[['epoca','Época'],['carreira','Carreira'],['conq','Conquistas']].map(([v,l])=>`<label><input type="radio" name="pctab" value="${v}"${pctab===v?' checked':''}><span>${l}</span></label>`).join('')}</div>
  <div data-pt="epoca"${pctab==='epoca'?'':' class="hide"'}>
  <div class="pc-grid g4">${tile(s.J,'Jogos')}${tile(s.V,'Vitórias')}${tile(s.E,'Empates')}${tile(s.D,'Derrotas')}${tile(s.J?pct(s.pv):'–','% vitórias')}${tile(s.J?(s.pts/s.J).toFixed(2).replace('.',','):'–','Pontos/jogo')}${tile(s.mvp,'MVP')}${tile(pct(s.comp||0),'Comparência')}${tile(s.cap,'Capitão')}${tile(s.capW,'Vitórias capitão')}${tile(s.bestW,'Série de vitórias')}${tile(s.atr,'Atrasos')}</div>
  ${curTxt?`<p class="pc-line">Série atual: <b>${s.cur.n} ${curTxt}</b>${s.first?' · 1.º jogo da época a '+fdt(s.first.data):''}</p>`:s.first?`<p class="pc-line">1.º jogo da época a ${fdt(s.first.data)}</p>`:''}
  ${ms.length?`<h3 class="pc-h3">Pontos por mês</h3><div class="pc-bars">${ms.map(([k,v])=>`<div class="pc-bar"><span>${MES[+k.slice(5)-1].slice(0,3)}</span><i style="width:${Math.max(2,v/mx*100)}%"></i><b>${v}</b></div>`).join('')}</div>`:''}
  </div>
  <div data-pt="carreira"${pctab==='carreira'?'':' class="hide"'}>
  ${c.J?`<p class="pc-line" style="margin-top:12px">Desde ${fdt(c.first.data)} · ${Object.keys(c.eps).map(e=>e+' ('+c.eps[e]+')').join(' · ')}</p>
  <div class="pc-grid g3" style="margin-top:8px">${tile(c.J,'Jogos')}${tile(c.V,'Vitórias')}${tile(pct(c.V/c.J),'% vitórias')}${tile(c.mvp,'MVP')}${tile(c.bestW,'Série de vitórias')}${tile(c.capW,'Vitórias capitão')}</div>
  ${dr.dupla||dr.fregues?`<h3 class="pc-h3">Duplas e rivais</h3>
  ${dr.dupla?`<p class="pc-line">🤝 Melhor dupla: <b>${esc(dr.dupla[0])}</b> · ${dr.dupla[1].v} vitórias em ${dr.dupla[1].j} jogos juntos (${pct(dr.dupla[1].v/dr.dupla[1].j)})</p>`:''}
  ${dr.azar?`<p class="pc-line">🙈 Dupla azarada: <b>${esc(dr.azar[0])}</b> · ${dr.azar[1].v} vitórias em ${dr.azar[1].j} jogos juntos</p>`:''}
  ${dr.fregues?`<p class="pc-line">😎 Freguês: <b>${esc(dr.fregues[0])}</b> · ganhaste ${dr.fregues[1].v} de ${dr.fregues[1].j} jogos contra ele</p>`:''}
  ${dr.carrasco?`<p class="pc-line">😤 Carrasco: <b>${esc(dr.carrasco[0])}</b> · perdeste ${dr.carrasco[1].d} de ${dr.carrasco[1].j} jogos contra ele</p>`:''}`:''}`:'<p class="pc-line" style="margin-top:12px">Ainda sem jogos registados.</p>'}
  ${r.ativo!==false&&roster.some(x=>x.nome===nome)?`<h3 class="pc-h3">Comparar</h3><select id="pccmpsel" aria-label="Comparar com outro jogador"><option value="">— comparar ${esc(shortName(nome))} com… —</option>${cmpNomes(nome).map(n=>`<option>${esc(n)}</option>`).join('')}</select><div id="pccmp"></div>`:''}
  </div>
  <div data-pt="conq"${pctab==='conq'?'':' class="hide"'}>
  <p class="pc-line" style="margin-top:12px"><b>${cq.filter(x=>x.ok).length} de ${cq.length}</b> conquistas desbloqueadas na carreira.</p>
  ${(()=>{const H=missoesHist(nome);if(!H.length)return'';const f=H.reduce((t,m)=>t+m.n,0),T=H.length*3;return`<h3 class="pc-h3" style="margin-top:6px">🎯 Missões da época</h3><p class="mss"><b>${f}</b> de ${T} cumpridas</p>`})()}
  <div class="pc-cq">${[...cq].sort((a,b)=>b.ok-a.ok).map(x=>`<div class="cq${x.ok?' on':''}" title="${esc(x.d)}"><span class="cqi">${x.i}</span><b>${x.t}</b><span>${esc(x.d)}${x.ok?'':' · <b>'+x.v+'/'+x.o+'</b>'}</span>${x.ok?'':`<i style="width:${Math.round(x.v/x.o*100)}%"></i>`}</div>`).join('')}</div>
  </div>
`;
  $('pcard').classList.remove('hide');$('pcard').dataset.n=nome;document.body.style.overflow='hidden';$('pcclose').focus();
}
function closeCard(){$('pcard').classList.add('hide');document.body.style.overflow=''}
$('pcclose').addEventListener('click',closeCard);
$('pcard').addEventListener('click',e=>{if(e.target.id==='pcard')closeCard();if(e.target.id==='pcphoto')$('pcfile').click()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pcard').classList.contains('hide'))closeCard()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-card]');if(b){e.preventDefault();openCard(b.dataset.card)}});
/* ---------- recortar a foto no círculo ---------- */
const CROP={img:null,nome:null,z:1,min:1,x:0,y:0,pts:new Map()};
function cropDraw(){const c=$('crcv'),g=c.getContext('2d'),S=c.width,im=CROP.img;g.fillStyle='#111';g.fillRect(0,0,S,S);
  const w=im.width*CROP.z,h=im.height*CROP.z;g.drawImage(im,S/2-w/2+CROP.x,S/2-h/2+CROP.y,w,h)}
function cropClamp(){const S=$('crcv').width,w=CROP.img.width*CROP.z,h=CROP.img.height*CROP.z,mx=Math.max(0,(w-S)/2),my=Math.max(0,(h-S)/2);
  CROP.x=Math.max(-mx,Math.min(mx,CROP.x));CROP.y=Math.max(-my,Math.min(my,CROP.y))}
function cropZoom(z){CROP.z=Math.max(CROP.min,Math.min(CROP.min*5,z));$('crz').value=CROP.z/CROP.min;cropClamp();cropDraw()}
function cropOpen(img,nome){const c=$('crcv'),S=Math.round(Math.min(320,innerWidth-80))*2;c.width=c.height=S;
  CROP.img=img;CROP.nome=nome;CROP.min=S/Math.min(img.width,img.height);CROP.z=CROP.min;CROP.x=CROP.y=0;$('crz').value=1;
  $('crop').classList.remove('hide');cropDraw()}
$('pcfile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const nome=$('pcard').dataset.n;
  if(myPlayer()!==nome&&!isAdm())return note('Só podes mudar a tua própria foto.');
  const img=new Image();img.onload=()=>cropOpen(img,nome);img.onerror=()=>note('Não foi possível ler essa imagem.');img.src=URL.createObjectURL(f)});
$('crz').addEventListener('input',e=>cropZoom(CROP.min*+e.target.value));
$('crcv').addEventListener('wheel',e=>{e.preventDefault();cropZoom(CROP.z*(e.deltaY<0?1.08:1/1.08))},{passive:false});
$('crcv').addEventListener('pointerdown',e=>{e.target.setPointerCapture(e.pointerId);CROP.pts.set(e.pointerId,{x:e.clientX,y:e.clientY})});
$('crcv').addEventListener('pointermove',e=>{const p=CROP.pts.get(e.pointerId);if(!p)return;const k=$('crcv').width/$('crcv').getBoundingClientRect().width;
  if(CROP.pts.size===2){const [a,b]=[...CROP.pts.values()],d0=Math.hypot(a.x-b.x,a.y-b.y);p.x=e.clientX;p.y=e.clientY;const [c2,d2]=[...CROP.pts.values()],d1=Math.hypot(c2.x-d2.x,c2.y-d2.y);if(d0>0)cropZoom(CROP.z*d1/d0);return}
  CROP.x+=(e.clientX-p.x)*k;CROP.y+=(e.clientY-p.y)*k;p.x=e.clientX;p.y=e.clientY;cropClamp();cropDraw()});
for(const ev of ['pointerup','pointercancel'])$('crcv').addEventListener(ev,e=>CROP.pts.delete(e.pointerId));
$('crno').addEventListener('click',()=>$('crop').classList.add('hide'));
$('crok').addEventListener('click',async()=>{const src=$('crcv'),O=320,c=document.createElement('canvas');c.width=c.height=O;
  c.getContext('2d').drawImage(src,0,0,src.width,src.height,0,0,O,O);const url=c.toDataURL('image/jpeg',.85),nome=CROP.nome;
  const path=myPlayer()===nome?'fotos/'+me.id:'fotos/j-'+slug(nome);$('crok').disabled=true;
  const doc={jogador:nome,img:url,t:Date.now()};
  if(await save(path,doc)){fotos[path.slice(6)]=doc;$('crop').classList.add('hide');openCard(nome);refresh()}$('crok').disabled=false});
