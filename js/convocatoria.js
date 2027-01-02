/* Futeboladas FC — convocatória: inscrições, bonecos, cartão FTV, campo, semanas sem jogo, cancelar equipas, «Estou fora» e dias sem jogo */
/* ---------- convocatória ---------- */
/* inscrições abrem na segunda-feira da semana do jogo às 08:30 */
function convOpenAt(date){const[y,m,d]=date.split('-').map(Number);return new Date(y,m-1,d-3,8,30,0).getTime()}
const convNotOpen=date=>Date.now()<convOpenAt(date);
function convCloseAt(date){const[y,m,d]=date.split('-').map(Number);return new Date(y,m-1,d-1,23,59,59).getTime()}
const convClosed=date=>Date.now()>convCloseAt(date)||games.some(g=>g.data===date&&(g.r||g.cancelado));
function presence(date){
  const lim=convCloseAt(date);
  const c=conv[date]||{},man=c.manual||{};
  const map={};
  const opn=convOpenAt(date);
  for(const v of Object.values(votos)){const x=v.v&&v.v[date];if(x&&v.jogador&&!(x.t>lim)&&!(x.t<opn)&&(!map[v.jogador]||x.t>map[v.jogador].t))map[v.jogador]=x}
  /* "Estou fora": ausência marcada para um intervalo de datas conta como "Não vou" (até alguém responder outra coisa depois) */
  for(const v of Object.values(votos)){if(!v.jogador||!Array.isArray(v.fora))continue;for(const f of v.fora)if(f&&f.de<=date&&date<=f.ate&&!(f.t>lim)&&(!map[v.jogador]||f.t>map[v.jogador].t))map[v.jogador]={vai:false,t:f.t,fora:f}}
  /* marcações do admin antes de abrirem as inscrições não contam (só para jogos que ainda não passaram) */
  const futuro=date>=today();
  for(const [n,x] of Object.entries(man))if(!(futuro&&x.t<opn)&&(!map[n]||x.t>map[n].t))map[n]=x;
  const act=roster.filter(r=>r.ativo!==false).map(r=>r.nome);
  const yes=Object.entries(map).filter(([n,x])=>x.vai&&act.includes(n)).sort((a,b)=>a[1].t-b[1].t).map(e=>e[0]);
  const no=act.filter(n=>map[n]&&!map[n].vai),none=act.filter(n=>!map[n]).sort((a,b)=>a.localeCompare(b,'pt'));
  const subs=((conv[date]||{}).subs||[]).slice(0,Math.max(0,MAXJ-Math.min(yes.length,MAXJ)));
  return {go:yes.slice(0,MAXJ),wait:yes.slice(MAXJ),no,none,map,subs};
}
/* quem não respondeu à convocatória até quarta às 23:59 (resposta própria, «Estou fora» ou marcação do admin dentro do prazo).
   Só para a crónica (sem pontos): conta quem estava no plantel, tem conta na app e já tinha aparecido numa semana anterior ou nesta. */
const SEMRESP_INI='2026-12-17';
function semResposta(d){if(d<SEMRESP_INI||!Object.keys(acessos).length)return[];const lim=convCloseAt(d),opn=convOpenAt(d),ok=new Set(),vi=new Set(),mk=mkey(d);
  for(const v of Object.values(votos)){if(!v||!v.jogador)continue;const x=v.v&&v.v[d];if(x&&x.t>=opn&&x.t<=lim)ok.add(v.jogador);
    if(Object.keys(v.v||{}).some(k=>k<=d))vi.add(v.jogador);
    for(const f of Array.isArray(v.fora)?v.fora:[]){if(f&&f.de<=d)vi.add(v.jogador);if(f&&f.de<=d&&d<=f.ate&&f.t<=lim)ok.add(v.jogador)}}
  for(const [k,c] of Object.entries(conv))for(const [n,x] of Object.entries((c&&c.manual)||{})){if(k<=d)vi.add(n);if(k===d&&x&&x.t<=lim)ok.add(n)}
  for(const g of games)if(played(g)&&g.data<=d)for(const n of [...g.a,...g.b])vi.add(n);
  const contas=new Set(Object.values(acessos).map(a=>a&&a.jogador).filter(Boolean));
  return roster.filter(r=>(!r.desde||r.desde<=mk)&&(r.ativo!==false||(r.saida&&mk<r.saida))&&contas.has(r.nome)&&vi.has(r.nome)&&!ok.has(r.nome)).map(r=>r.nome)}


/* ---------- bonecos animados (um por página) ---------- */
const MASCOT=(()=>{
  const svg=b=>`<svg viewBox="0 0 64 48">${b}</svg>`;
  const head=(x,y)=>`<circle class="sk" cx="${x}" cy="${y}" r="5"/><path d="M${x-5} ${y-1}a5 5 0 0 1 10 0z" fill="#3b2a20"/>`;
  const man=(x,shirt,shorts='#1d2a44')=>`${head(x,10)}<rect x="${x-5}" y="16" width="10" height="13" rx="3" fill="${shirt}"/><rect x="${x-4.5}" y="28" width="9" height="5" rx="1.5" fill="${shorts}"/><line class="ln" x1="${x-2.5}" y1="33" x2="${x-2.5}" y2="45"/><line class="ln" x1="${x+2.5}" y1="33" x2="${x+2.5}" y2="45"/>`;
  return {
  /* árbitro a levantar o painel das substituições */
  convocatoria:svg(`${man(16,'#f2c200','#111')}<line class="ln" x1="11" y1="19" x2="9" y2="28"/>
    <g class="m-ref"><line class="ln" x1="21" y1="19" x2="31" y2="13"/><rect x="29" y="2" width="31" height="20" rx="3" fill="#111" stroke="#555" stroke-width="1"/>
    <g class="m-led" font-family="ui-monospace,monospace" font-weight="800" font-size="12"><text x="33" y="16.5" fill="#ff3b30">7</text><text x="44" y="16.5" fill="#34c759">11</text></g></g>`),
  /* boneco a dar toques na bola */
  jogadores:svg(`${head(26,10)}<rect x="21" y="16" width="10" height="13" rx="3" fill="#c81d24"/><rect x="21.5" y="28" width="9" height="5" rx="1.5" fill="#fff" stroke="#bbb" stroke-width=".6"/>
    <line class="ln" x1="21" y1="19" x2="16" y2="26"/><line class="ln" x1="31" y1="19" x2="36" y2="25"/><line class="ln" x1="24" y1="33" x2="23" y2="45"/>
    <g class="m-kl"><line class="ln" x1="26" y1="30" x2="26" y2="45"/></g>
    <g class="m-bb"><circle cx="36" cy="38" r="4.2" fill="#fff" stroke="#222" stroke-width="1"/><path d="M36 35.6l2 1.5-.8 2.3h-2.4l-.8-2.3z" fill="#222"/></g>`),
  /* tabela com jogadores a trocar de lugar */
  classificacao:svg(`<g font-family="var(--f)" font-weight="800" font-size="8" class="ink"><text x="1" y="11">1</text><text x="1" y="25">2</text><text x="1" y="39">3</text></g>
    <g class="m-dn"><rect x="8" y="3" width="54" height="11" rx="3" fill="#c9a04a" opacity=".9"/><circle cx="14" cy="8.5" r="3" fill="#fff"/><rect x="20" y="7" width="22" height="3" rx="1.5" fill="#fff" opacity=".85"/><path class="m-da" d="M52 6.5h6l-3 4z" fill="#ff3b30"/></g>
    <g class="m-up"><rect x="8" y="17" width="54" height="11" rx="3" fill="#c81d24"/><circle cx="14" cy="22.5" r="3" fill="#fff"/><rect x="20" y="21" width="28" height="3" rx="1.5" fill="#fff" opacity=".85"/><path class="m-ua" d="M52 24.5h6l-3-4z" fill="#34c759"/></g>
    <rect x="8" y="31" width="54" height="11" rx="3" fill="#8a8a8a" opacity=".55"/><circle cx="14" cy="36.5" r="3" fill="#fff"/><rect x="20" y="35" width="18" height="3" rx="1.5" fill="#fff" opacity=".85"/>`),
  /* um boneco a dar dinheiro ao outro */
  pagamentos:svg(`${man(12,'#c81d24')}<line class="ln" x1="7" y1="19" x2="5" y2="28"/><g class="m-arm"><line class="ln" x1="17" y1="19" x2="23" y2="24"/></g>
    <g class="m-hop">${man(52,'#c9a04a')}<line class="ln" x1="57" y1="19" x2="59" y2="28"/><line class="ln" x1="47" y1="19" x2="42" y2="24"/></g>
    <g class="m-note"><rect x="17" y="19" width="15" height="9" rx="1.5" fill="#2e9e5b" stroke="#1f6e3f" stroke-width=".8"/><text x="24.5" y="26.2" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">€</text></g>`),
  /* campo visto de cima, jogadores a trocar a bola */
  jogos:svg(`<rect x="1" y="5" width="62" height="38" rx="4" fill="#2f8a4a"/><g fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1"><rect x="3" y="7" width="58" height="34" rx="1.5"/><line x1="32" y1="7" x2="32" y2="41"/><circle cx="32" cy="24" r="6"/><rect x="3" y="16" width="7" height="16"/><rect x="54" y="16" width="7" height="16"/></g>
    <g class="m-r"><circle cx="14" cy="14" r="3" fill="#c81d24" stroke="#fff" stroke-width=".8"/><circle cx="26" cy="31" r="3" fill="#c81d24" stroke="#fff" stroke-width=".8"/><circle cx="44" cy="18" r="3" fill="#c81d24" stroke="#fff" stroke-width=".8"/></g>
    <circle class="m-w1" cx="36" cy="30" r="3" fill="#f2f2f2" stroke="#333" stroke-width=".8"/><circle class="m-w2" cx="22" cy="20" r="3" fill="#f2f2f2" stroke="#333" stroke-width=".8"/><circle cx="58" cy="24" r="3" fill="#f2c200" stroke="#333" stroke-width=".8"/>
    <circle class="m-bl" cx="17" cy="15" r="1.8" fill="#fff" stroke="#111" stroke-width=".6"/>`),
  /* duas camisolas a trocar de equipa */
  equipas:svg(`<g class="m-sa"><path d="M10 12l-6 4 3 6 3-2v17h14V20l3 2 3-6-6-4q-7 5-14 0z" fill="#c81d24" stroke="#7d0f14" stroke-width="1"/><text x="17" y="31" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">1</text></g>
    <g class="m-sb"><path d="M40 12l-6 4 3 6 3-2v17h14V20l3 2 3-6-6-4q-7 5-14 0z" fill="#f2c200" stroke="#8a6d00" stroke-width="1"/><text x="47" y="31" text-anchor="middle" font-size="9" font-weight="800" fill="#222">2</text></g>`),
  /* marcador a mudar o resultado */
  novo:svg(`<rect x="4" y="12" width="56" height="30" rx="5" fill="#111" stroke="#555" stroke-width="1"/><rect x="4" y="12" width="56" height="7" rx="3" fill="#c81d24"/>
    <g font-family="ui-monospace,monospace" font-weight="800" font-size="16" fill="#ffd60a" text-anchor="middle"><text class="m-d m-l0" x="18" y="37">0</text><text class="m-d m-l1" x="18" y="37">1</text><text class="m-d m-l2" x="18" y="37">2</text><text x="32" y="36" font-size="12" fill="#888">-</text><text class="m-d m-r0" x="46" y="37">0</text><text class="m-d m-r1" x="46" y="37">1</text></g>
    <g class="m-pop"><text x="32" y="9" text-anchor="middle" font-size="8.5" font-weight="900" fill="#34c759">GOLO!</text></g>`)
  }})();

/* ---------- cartão FTV: meteorologia (Open-Meteo), contagem e rodapé "última hora" ---------- */
const WXC={0:['Céu limpo','c'],1:['Pouco nublado','p'],2:['Pouco nublado','p'],3:['Nublado','n'],45:['Nevoeiro','f'],48:['Nevoeiro','f'],51:['Chuvisco','r'],53:['Chuvisco','r'],55:['Chuvisco','r'],56:['Chuvisco','r'],57:['Chuvisco','r'],61:['Chuva fraca','r'],63:['Chuva','r'],65:['Chuva forte','r'],66:['Chuva gelada','r'],67:['Chuva gelada','r'],71:['Neve','s'],73:['Neve','s'],75:['Neve','s'],77:['Neve','s'],80:['Aguaceiros','r'],81:['Aguaceiros','r'],82:['Aguaceiros fortes','r'],85:['Neve','s'],86:['Neve','s'],95:['Trovoada','t'],96:['Trovoada','t'],99:['Trovoada','t']};
const wxIcon=t=>{const moon='<path d="M19 6a9 9 0 1 0 9 12 7 7 0 0 1-9-12z" fill="#ffe08a"/>',cl=(f='#eef3f8')=>`<path d="M12 31h18a6 6 0 0 0 0-12 8 8 0 0 0-15-1 6 6 0 0 0-3 13z" fill="${f}"/>`;
  const b={c:moon,p:'<g transform="translate(-3 -3) scale(.8)">'+moon+'</g>'+cl(),n:cl('#d5dde6'),f:cl('#d5dde6')+'<path d="M8 34h24M11 37h18" stroke="#d5dde6" stroke-width="2" stroke-linecap="round"/>',r:cl('#d5dde6')+'<path d="M15 33l-2 5M21 33l-2 5M27 33l-2 5" stroke="#7cc4ff" stroke-width="2.2" stroke-linecap="round"/>',s:cl('#d5dde6')+'<g fill="#fff"><circle cx="15" cy="36" r="1.6"/><circle cx="21" cy="38" r="1.6"/><circle cx="27" cy="36" r="1.6"/></g>',t:cl('#bfc7d1')+'<path d="M21 31l-4 6h4l-2 5 6-7h-4l2-4z" fill="#ffd24a"/>'}[t]||cl();
  return `<svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true">${b}</svg>`};
const wxCache={};
function getWx(date){
  const k=campo||{},lat=+k.lat||41.588,lon=+k.lon||-8.432,key=date+'|'+lat+'|'+lon;
  if(wxCache[key])return wxCache[key].v;
  const dd=Math.round((dobj(date)-dobj(today()))/864e5);if(dd<0||dd>15)return null;
  wxCache[key]={v:null};
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,relative_humidity_2m&timezone=Europe%2FLisbon&start_date=${date}&end_date=${date}`)
    .then(r=>r.json()).then(j=>{const h=j.hourly,i=h.time.findIndex(t=>t.endsWith('T21:00'));if(i<0)return;
      wxCache[key].v={t:Math.round(h.temperature_2m[i]),p:h.precipitation_probability[i],c:h.weather_code[i],w:Math.round(h.wind_speed_10m[i]),u:h.relative_humidity_2m[i]};
      if(curView==='convocatoria'&&cdate===date)renderFTV(dobj(date),games.find(x=>x.data===date))}).catch(()=>{});
  return null}
function ftvTime(date,g){
  const st=gameStart(date),now=Date.now();
  if(g&&g.cancelado)return{lv:'SEM JOGO',off:true,cd:date>=today()?'não há jogo':'não houve jogo'};
  if(g&&g.r||now>=st+3600e3)return{lv:'FINAL',off:true,cd:'jogo terminado'};
  if(now>=st)return{lv:'AO VIVO',cd:'a decorrer'};
  const m=Math.floor((st-now)/6e4),dd=Math.floor(m/1440),hh=Math.floor(m%1440/60),mi=m%60;
  return{lv:'EM BREVE',cd:'faltam '+(dd?dd+'d '+hh+'h':hh?hh+'h '+String(mi).padStart(2,'0')+'min':mi+' min')}}
function renderFTV(d,g){
  const date=cdate,P=presence(date),T=ftvTime(date,g),eq=eqEfetivas(date),wx=getWx(date);
  const items=[];
  const venc=g&&g.r&&g.r!=='E'?eqNome(g.coletes,g.r==='V'?'a':'b',g):null;
  if(g&&g.r)items.push(venc?'RESULTADO FINAL: 🏆 Ganhou a '+venc:'RESULTADO FINAL: 🤝 Empate');
  else if(g&&g.cancelado)items.push((date>=today()?'Não há jogo esta semana':'Não houve jogo')+(g.motivo?': '+g.motivo:''),...(date>=today()?['Próximo jogo: '+DIA[4]+', '+fdt(proxJogoReal(addD(date,7)))]:[]));
  else if(eq&&eq.modo==='auto')items.push(eqNome(eq.coletes,'a',eq).toUpperCase()+': '+eq.a.join(', '),eqNome(eq.coletes,'b',eq).toUpperCase()+': '+eq.b.join(', '));
  else if(eq&&eq.modo==='capitaes')items.push('CAPITÃES: '+eq.capA+(eq.coletes?' ('+eqNome(eq.coletes,'a')+')':'')+' vs '+eq.capB+(eq.coletes?' ('+eqNome(eq.coletes,'b')+')':''));
  if(!(g&&(g.r||g.cancelado))){
    if(convNotOpen(date))items.push('Inscrições abrem segunda às 08:30');
    else{const c=[...P.go,...P.subs.map(x=>x.nome)];items.push('CONFIRMADOS ('+c.length+'/'+MAXJ+'): '+(c.join(', ')||'ainda ninguém'));
      if(c.length<MAXJ)items.push('Faltam '+(MAXJ-c.length));if(P.wait.length)items.push('Lista de espera: '+P.wait.join(', '));
      if(!convClosed(date))items.push('Respostas até quarta às 23:59')}}
  if(wx&&!(g&&(g.r||g.cancelado)))items.push('Previsão para as 21h: '+wx.t+'° · '+(WXC[wx.c]||['—'])[0].toLowerCase()+' · chuva '+wx.p+'% · vento '+wx.w+' km/h · humidade '+wx.u+'%');
  const txt=items.map(x=>`<span>${esc(x)} ·</span>`).join(''),dur=Math.max(18,Math.round(items.join(' ').length/6));
  const nConf=P.go.length+P.subs.length;
  $('ticket').innerHTML=`<div class="ph"></div><div class="sh"></div>
   <div class="bug"><span class="ch">F<i>TV</i></span><span class="lv${T.off?' off':''}" id="ftvlv">${T.lv}</span></div>
   ${wx?`<div class="wxb">${wxIcon((WXC[wx.c]||[])[1])}<div>${wx.t}°<small>${esc((WXC[wx.c]||['—'])[0])} · chuva ${wx.p}%</small></div></div>`:''}
   <div class="lt"><span class="k">${g&&(g.r||g.cancelado)||Date.now()>=gameStart(date)?'Jogo':'Próximo jogo'} · ${esc((campo&&campo.nome)||'Campo FUT7')}</span>
    <div class="t"><b>${DIA[d.getDay()].slice(0,3).toUpperCase()} ${d.getDate()} · ${g&&(g.r||g.cancelado)?`<i style="font-size:.6em;white-space:nowrap">${g.cancelado?'SEM JOGO':'JOGO FINALIZADO'}</i>`:'<i>21:00H</i>'}</b>${g&&(g.r||g.cancelado)?'':`<small>${MES[d.getMonth()]}<br>Fut7 · Palmeira</small>`}</div>
    ${g&&(g.r||g.cancelado)?'':`<div class="s"><span>✅ ${nConf}/${MAXJ} confirmados</span><span id="ftvcd">⏱ ${T.cd}</span></div>`}</div>
   <div class="tk"><b>ÚLTIMA HORA</b><div class="run" style="--dur:${dur}s">${txt}${txt}</div></div>`;
}
setInterval(()=>{if(curView!=='convocatoria'||!cdate||!$('ftvcd'))return;const T=ftvTime(cdate,games.find(x=>x.data===cdate));$('ftvcd').textContent='⏱ '+T.cd;const l=$('ftvlv');l.textContent=T.lv;l.classList.toggle('off',!!T.off)},30000);

/* ---------- convocatória: os 7 iniciais em campo (equipas automáticas publicadas) ---------- */
const NICK={'Kevin Silva':'Kevin','Kevin Azevedo':'Kevin Az','Gonçalo Brás':'Gonçalo','Gonçalo Lage':'Lage','Tiago Félix':'Félix','Tiago Costa':'Costa','Miguel Menezes':'Miguel','Rui Monteiro':'Monteiro','Ricardo Peixoto':'Peixoto'};
let LU_DATE=null;
/* nome curto de um substituto: o que foi definido ao juntá-lo; senão o primeiro nome, com a inicial do apelido
   (ou "(S)") se já houver um jogador do plantel com o mesmo primeiro nome */
function subShort(full,curto){if(curto)return curto;if(NICK[full])return NICK[full];const w=full.trim().split(/\s+/),f=w[0];
  const clash=roster.some(r=>r.ativo!==false&&r.nome.split(/\s+/)[0].toLowerCase()===f.toLowerCase());
  return clash?(w[1]?f+' '+w[1][0]+'.':f+' (S)'):f}
function shortName(n){if(NICK[n])return NICK[n];if(/^Substituto · /.test(n)){const full=n.slice(13).trim(),e=((conv[LU_DATE]||{}).subs||[]).find(x=>x.nome===full);return subShort(full,e&&e.curto)}const w=String(n).trim().split(/\s+/),f=w[0];
  const same=roster.filter(r=>r.ativo!==false&&r.nome.split(/\s+/)[0]===f&&r.nome!==n);return same.length&&w[1]?f+' '+w[1][0]+'.':f}
function seeded(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
const LU_SLOTS=[['AV',.5,.86],['GR',.5,.07],['DEF',.27,.3],['DEF',.73,.3],['MÉD',.15,.56],['MÉD',.85,.56],['MÉD',.5,.6],['MÉD',.5,.73]];
/* perspetiva desenhada em 2D (sem transformações 3D, que no iPhone falham):
   y=0 é o fundo do campo, y=1 a frente; o fundo fica mais estreito e comprimido */
const LU_TOP=72,LU_BOT=96,LU_Y0=3,LU_Y1=97,LU_K=.45;
const luF=y=>y*(1+LU_K*y)/(1+LU_K);
const luPt=(x,y)=>{const f=luF(y),w=LU_TOP+(LU_BOT-LU_TOP)*f;return [50+(x-.5)*w,LU_Y0+(LU_Y1-LU_Y0)*f,.8+.2*f]};
function luPitchSVG(){
  const P=(x,y)=>luPt(x,y).slice(0,2).map(v=>v.toFixed(2)).join(' ');
  const poly=pts=>pts.map(([x,y])=>P(x,y)).join(' ');
  let bands='';for(let i=0;i<12;i++){const a=i/12,b=(i+1)/12;bands+=`<polygon points="${poly([[0,a],[1,a],[1,b],[0,b]])}" fill="${i%2?'#2a7d43':'#2f8a4a'}"/>`}
  const circ=Array.from({length:36},(_,i)=>{const t=i/36*Math.PI*2;return P(.5+.16*Math.cos(t),.5+.075*Math.sin(t))}).join(' ');
  const L='fill="none" stroke="rgba(255,255,255,.9)" stroke-width="1.3" vector-effect="non-scaling-stroke"';
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${bands}
   <polygon points="${poly([[0,0],[1,0],[1,1],[0,1]])}" ${L}/><polyline points="${poly([[0,.5],[1,.5]])}" ${L}/><polygon points="${circ}" ${L}/>
   <polyline points="${poly([[.26,0],[.26,.12],[.74,.12],[.74,0]])}" ${L}/><polyline points="${poly([[.26,1],[.26,.88],[.74,.88],[.74,1]])}" ${L}/>
   <polyline points="${poly([[.4,0],[.4,.04],[.6,.04],[.6,0]])}" ${L}/><polyline points="${poly([[.4,1],[.4,.96],[.6,.96],[.6,1]])}" ${L}/></svg>`}
/* equipas a mostrar para uma data: as publicadas na convocatória, mas se o jogo já foi registado/editado em Jogos com outras equipas, mandam as do jogo (é delas que saem os pontos); os «Substituto · Nome» da convocatória mantêm-se */
function eqEfetivas(date){const t=(conv[date]||{}).equipas,g=games.find(x=>x.data===date);
  if(!t||t.modo!=='auto'||!t.a||!g||g.cancelado||g.modo!=='auto'||!Array.isArray(g.a)||!Array.isArray(g.b))return t;
  const sw=!!(t.coletes&&g.coletes&&t.coletes!==g.coletes),G={a:sw?g.b:g.a,b:sw?g.a:g.b};
  const nm=k=>t[k+'n']||(t[k]||[]).map(x=>String(x).startsWith(SUB)?SUB:x);
  if(JSON.stringify(nm('a'))===JSON.stringify(G.a)&&JSON.stringify(nm('b'))===JSON.stringify(G.b))return t;
  const pool={a:[],b:[]};for(const k of['a','b'])nm(k).forEach((x,i)=>{if(x===SUB)pool[k].push((t[k]||[])[i]||SUB)});
  const out={a:G.a.slice(),b:G.b.slice()};
  for(const k of['a','b'])out[k]=out[k].map(n=>n===SUB&&pool[k].length?{l:pool[k].shift()}:n);
  const rest=[...pool.a,...pool.b];for(const k of['a','b'])out[k]=out[k].map(n=>n&&n.l?n.l:n===SUB&&rest.length?rest.shift():n);
  return{...t,a:out.a,b:out.b,an:G.a.slice(),bn:G.b.slice()}}
/* resultado do jogo para o campo da convocatória: que lado ('a'/'b' das equipas publicadas) ganhou */
function luResult(t,date){const g=games.find(x=>x.data===date);if(!g)return null;
  if(g.cancelado)return{canc:true};if(!g.r)return null;if(g.r==='E')return{empate:true};
  const gk=g.r==='V'?'a':'b';/* lado vencedor no registo do jogo */
  let k=gk;if(t.coletes&&g.coletes)k=(gk===g.coletes)?t.coletes:(t.coletes==='a'?'b':'a');/* alinha pelos coletes */
  return{k}}
/* posição de cada jogador no campo (em % do campo + escala da perspetiva); ti=0 é a equipa de cima. Igual na app e na imagem */
function luPos(tm,ti,date){const n=tm.L.length,rnd=seeded(date+tm.k);
  const slots=LU_SLOTS.slice(0,Math.max(n,1));const rest=slots.slice(1);for(let i=rest.length-1;i>0;i--){const r=Math.floor(rnd()*(i+1));[rest[i],rest[r]]=[rest[r],rest[i]]}
  const order=[slots[0],...rest];
  return tm.L.map((nm,i)=>{const [,x,y]=order[i]||[0,.5,.5],top=ti===0;
    const fx=top?1-x:x,fy=top?y*.47+.02:1-(y*.47+.02);return luPt(fx,fy)})}
/* o: rascunho na página Equipas (sem animação de entrada, jogadores tocáveis para trocar, skill opcional) */
function lineupHTML(t,date,o){
  LU_DATE=date;const res=o?null:luResult(t,date);const calm=!!o||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const teams=[['a',t.a||[]],['b',t.b||[]]].map(([k,L])=>({k,L,col:t.coletes?t.coletes===k:null,win:res&&res.k?res.k===k:null}));
  teams.sort((x,y)=>(y.col?1:0)-(x.col?1:0));
  const lbl=tm=>eqNome(t.coletes,tm.k,t);
  let j=0;const dots=teams.map((tm,ti)=>{const pos=luPos(tm,ti,date);
    return tm.L.map((nm,i)=>{const [px,py,sc]=pos[i];
      const tg=o?'button':'div',at=o?` type="button" data-k="${tm.k}" data-i="${i}" aria-label="${esc(nm)}: tocar para trocar"`:'',sk=o&&o.skill?o.skill(tm.k,i):null;
      return `<${tg}${at} class="lu-p ${tm.col?'co':'sc'}${tm.win===true?' win':tm.win===false?' lose':''}${o&&o.sel&&o.sel.k===tm.k&&o.sel.i===i?' sel':''}" style="left:${px.toFixed(2)}%;top:${py.toFixed(2)}%;z-index:${Math.round(py)};--s:${sc.toFixed(3)}"><div class="lu-b" style="animation-delay:${calm?0:(1.9+(j++)*.09).toFixed(2)}s"><span class="lu-d">${i===0?'C':''}</span><span class="lu-n">${esc(shortName(nm))}${sk!=null?`<small class="lu-sk">${sk}</small>`:''}</span></div></${tg}>`}).join('')}).join('');
  const d=dobj(date);
  const wi=res&&res.k?teams.findIndex(tm=>tm.win):-1,wt=wi>=0?teams[wi]:null;
  const banner=wt?`<div class="lu-win ${wi===0?'t':'b'}">🏆 VENCEDORES</div>`:'';
  const tot=()=>'';const ov=o&&o.tot?teams.map((tm,ti)=>`<div class="lu-ov ${ti?'b':'t'} ${tm.col?'co':'sc'}"><small>Overall</small><b>${o.tot(tm.k)}</b></div>`).join(''):'';
  const ft=!res?`<div class="lu-ft"><div class="${teams[0].col===false?'sc':'co'}">${lbl(teams[0])}${tot(teams[0])}</div><span>vs</span><div class="${teams[1].col?'co':'sc'}">${lbl(teams[1])}${tot(teams[1])}</div></div>`
    :res.canc?`<div class="lu-ft res dr"><div><small>FIM</small>Jogo cancelado</div></div>`
    :res.empate?`<div class="lu-ft res dr"><div><small>RESULTADO FINAL</small>🤝 Empate entre as duas equipas</div></div>`
    :`<div class="lu-ft res ${wt.col===false?'sc':'co'}"><div><small>RESULTADO FINAL</small>🏆 Ganhou a ${lbl(wt)}</div></div>`;
  return `<div class="lu${calm?' calm':''}${o?' draft':''}"><div class="lu-hd"><div><b>${!res?'Os 7 de cada lado':res.canc?'Jogo cancelado':'Fim do jogo'}</b><span>${DIA[d.getDay()]}, ${fdt(date)} · 21:00</span></div><div class="lu-tv"><span>F<i>TV</i></span>${o?'<span class="l fim">PROPOSTA</span>':res?'<span class="l fim">FINAL</span>':'<span class="l">● EM DIRETO</span>'}</div></div>
   <div class="lu-st">${luPitchSVG()}${dots}${banner}${ov}${res&&!res.canc&&!o?`<button class="btn shb ig lu-sh" aria-label="Partilhar no Instagram" title="Partilhar no Instagram" type="button" data-shcampo><svg class="shi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.5V3.5M7.5 7.5 12 3l4.5 4.5M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7.5A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:''}
    <div class="lu-splash" aria-hidden="true"><img src="assets/logo.webp" alt=""><b>${res?'Já temos o resultado final!':'Já temos o 7 inicial de cada equipa!'}</b></div></div>
   ${ft}</div>`;
}
/* aviso de semana sem jogo (Início e Convocatória) */
/* frase motivacional nas semanas sem jogo: {n} = primeiro nome; muda a cada semana, fixa durante a semana */
const FRASES_SJ=['Sem jogo esta semana, {n}. Aproveita para descansar essas pernas lendárias.','{n}, os campeões também treinam no sofá. Quinta que vem queremos-te a 100%.','Semana de folga, {n}. O pé esquerdo agradece, a equipa sente a tua falta.','{n}, guarda os golos para a próxima. Este campo não vai a lado nenhum.','Nada de bola esta quinta, {n}. Faz alongamentos, que a idade não perdoa.','Pausa técnica, {n}. Até os craques precisam de mudar os pitons.','{n}, uma semana sem futebol é uma semana a sonhar com o próximo hat-trick.','Esta quinta não há jogo, {n}, mas há tempo para lavar os coletes. Só uma sugestão.'];
/* sorteio por conta + semana: aleatório entre jogadores, igual sempre que se entra na mesma semana */
function fraseSemJogo(d,nome){const pn=String(nome||'').trim().split(/\s+/)[0];if(!pn)return '';
  const k=(me.id||nome)+'|'+d;let h=2166136261;for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619)}
  h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;
  return FRASES_SJ[(h>>>0)%FRASES_SJ.length].replace('{n}',pn)}
function avisoSemJogo(d,g,nome){const nx=proxJogoReal(addD(d,7)),fr=fraseSemJogo(d,nome);
  return `<div class="sjav"><span class="sj-i" aria-hidden="true">🚫</span><div><b>Não há jogo ${d===today()?'hoje':'esta quinta'}, ${fdtc(d)}</b>${g.motivo?`<p>${esc(g.motivo)}</p>`:''}${fr?`<p class="sj-fr">${esc(fr)}</p>`:''}<span class="tag" style="margin:0">Próximo jogo: quinta, ${fdtc(nx)} às 21h00.</span></div></div>`}
function renderConv(){
  if(!cdate||cAuto)cdate=convDefault();
  const d=dobj(cdate),g=games.find(x=>x.data===cdate);
  const k=campo,coords=k.lat&&k.lon?`${k.lat}, ${k.lon}`:'';
  const maps=coords?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(k.lat+','+k.lon)}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((k.nome||'')+' '+(k.morada||''))}`;
  const wx=coords?`https://www.windy.com/${k.lat}/${k.lon}?${k.lat},${k.lon},13`:'https://www.ipma.pt/pt/otempo/prev.localidade.hora/#Braga&Braga';
  const diff=Math.round((d-dobj(today()))/864e5);
  $('cweek').textContent=diff===0?'Hoje':diff>0?'Daqui a '+diff+(diff===1?' dia':' dias'):'Há '+(-diff)+(diff===-1?' dia':' dias');
  renderFTV(d,g);
  const P=presence(cdate),mp=myPlayer(),mine=mp&&P.map[mp];
  const closed=convClosed(cdate),notOpen=convNotOpen(cdate),lock=notOpen||(closed&&!isAdm());
  const fimJ=games.some(x=>x.data===cdate&&(x.r||x.cancelado));
  const closeTxt=notOpen?(isAdm()?'As inscrições abrem na segunda-feira, '+fdt(iso(new Date(convOpenAt(cdate))))+', às 08:30. Até lá ninguém pode responder nem ser marcado, nem pelo administrador.':'As inscrições abrem na segunda-feira, '+fdt(iso(new Date(convOpenAt(cdate))))+', às 08:30.'):fimJ?'Jogo terminado. Quem jogou fica no registo do jogo, em Jogos.':closed?(isAdm()?'Convocatória fechada para os jogadores. Como administrador ainda podes alterar a lista.':'Convocatória fechada: já não é possível responder nem mudar a resposta.'):'Respostas até '+DIA[new Date(convCloseAt(cdate)).getDay()]+', '+fdt(iso(new Date(convCloseAt(cdate))))+' às 23:59.';
  const sj=g&&g.cancelado&&!g.r&&cdate>=today()?g:null;
  $('mine').innerHTML=sj?avisoSemJogo(cdate,sj,mp):!me.id?'<p style="margin:0">Inicia sessão para responder à convocatória.</p>':!mp?'<p style="margin:0">A tua conta ainda não está associada a um jogador. Pede acesso no topo da Tabela.</p>':
   `<div class="row" style="justify-content:space-between"><div><b>${esc(mp)}</b>, vais jogar?<br><span class="tag" style="margin:0">${mine?mine.vai?(P.go.includes(mp)?'Estás confirmado.':'Estás em lista de espera ('+(P.wait.indexOf(mp)+1)+'.º). Só vais se alguém desistir; recebes um aviso se fores convocado.'):(mine.fora?'Estás marcado como fora ('+foraTxt(mine.fora)+').':'Disseste que não vais.'):'Ainda não respondeste.'}<br>${closeTxt}</span></div>
   <div class="row"><button class="btn ${mine&&mine.vai?'ok':''}" data-v="1" ${lock?'disabled':''}>Vou</button><button class="btn ${mine&&!mine.vai?'pri':''}" data-v="0" ${lock?'disabled':''}>Não vou</button></div></div>`;
  renderFora();
  $('ccount').textContent=(P.go.length+P.subs.length)+'/'+MAXJ;
  const ctl=n=>isAdm()&&!fimJ&&!notOpen?`<span class="mini"><button class="btn" data-m="${esc(n)}" data-x="1" aria-label="${esc(n)} vai">✓</button><button class="btn" data-m="${esc(n)}" data-x="0" aria-label="${esc(n)} não vai">✕</button></span>`:'';
  const pendS=Object.entries(propostas).filter(([,p])=>p.tipo==='substituto'&&p.alvo===cdate&&p.estado==='pendente');
  const g0=games.some(x=>x.data===cdate&&(x.r||x.cancelado)),free=MAXJ-P.go.length-P.subs.length-pendS.length;
  const canSub=!g0&&!!myPlayer()&&free>0&&!notOpen&&(P.none.length===0||P.go.length+P.subs.length+P.none.length<MAXJ);
  keepSel($('cyes'),()=>$('cyes').innerHTML=(P.go.map((n,i)=>`<li><span><span class="dot y"></span>${i+1}. ${esc(n)}</span>${ctl(n)}</li>`).join('')
    +P.subs.map((s,i)=>{const sk=isAdm()?subSk(cdate,s):null,o=s.nome!==SUB&&subConhecido(s.nome),ant=o?o.datas.filter(d=>d<cdate).length:0,aj=isAdm()&&s.nome!==SUB?ajSub(s.nome):0,
        inf=[s.curto?'Nas equipas: '+esc(s.curto):'',(s.nome===SUB?'Vaga preenchida por ':'Trazido por ')+esc(shortName(s.por||'?')),ant?(ant+1)+'.ª vez':'',aj?'aprendido '+(aj>0?'+':'−')+Math.abs(aj).toFixed(1).replace('.',','):''].filter(Boolean).join(' · ');
      return `<li class="subli"><div class="sl-t"><span class="dot w"></span><div><div class="sl-n"><b>${P.go.length+i+1}. ${s.nome===SUB?'Substituto':esc(s.nome)}</b>${s.nome===SUB?'':'<span class="sl-p">Substituto</span>'}</div><small>${inf}</small></div></div>${isApo()?`<div class="sl-c">${isAdm()?`<select data-ss="${i}" class="sl-sk${sk==null?' falta':''}" aria-label="Skill do substituto">${subSkOpts(sk)}</select>`:''}${s.nome!==SUB?`<button type="button" class="sl-b" data-rn="${i}" aria-label="Mudar o nome nas equipas" title="Nome nas equipas">✎</button>`:''}<button type="button" class="sl-b no" data-rs="${i}" aria-label="Retirar substituto" title="Retirar">✕</button></div>`:''}</li>`}).join('')
    +pendS.map(([id,p])=>`<li><span><span class="dot"></span>Substituto · ${esc(p.doc.nome)} <span class="tag">pendente · proposto por ${esc(p.autor||'?')}</span></span>${isAdm()?`<span class="mini"><select data-sk2="${id}" aria-label="Skill do substituto" style="width:5.5em;min-height:34px">${subSkOpts(subBase(p.doc.nome,p.alvo))}</select><button class="btn ok" data-sa="${id}">Aprovar</button><button class="btn no" data-sr="${id}">Rejeitar</button></span>`:''}</li>`).join(''))||'<li class="tag">Ainda ninguém confirmou.</li>');
  $('csub').classList.toggle('hide',!canSub||isApo());
  /* admin e apontadores: preencher as vagas que faltam com um jogador (sem repetir) ou com "Substituto" (pode repetir) */
  const canFill=isApo()&&!g0&&!notOpen&&free>0;$('cfill').classList.toggle('hide',!canFill);
  if(canFill){$('cfillinfo').textContent='Faltam '+free+' jogador'+(free>1?'es':'')+' para os '+MAXJ+'. Escolhe quem vai jogar ou põe “Substituto” nas vagas.';
    const livre=roster.filter(r=>r.ativo!==false&&!P.go.includes(r.nome)).map(r=>r.nome).sort((a,b)=>a.localeCompare(b,'pt'));
    const cur=$('cfillsel').value;$('cfilln').classList.toggle('hide',cur!==SUB);$('cfillsel').innerHTML='<option value="">— escolher —</option>'+livre.map(n=>`<option>${esc(n)}</option>`).join('')+`<option value="${SUB}">Substituto</option>`;
    if([...$('cfillsel').options].some(o=>o.value===cur))$('cfillsel').value=cur}
  if(isAdm()&&!$('csubsk').options.length)$('csubsk').innerHTML=subSkOpts(null);
  {const h=subsConhecidos().filter(o=>!((conv[cdate]||{}).subs||[]).some(x=>nk(x.nome)===nk(o.nome))).map(o=>`<option value="${esc(o.nome)}">`).join('');if($('subsdl').innerHTML!==h)$('subsdl').innerHTML=h}
  $('csubinfo').textContent=canSub?(P.none.length===0?'Já todos responderam e faltam '+free+' jogador'+(free>1?'es':'')+'.':'Mesmo que todos os que faltam respondam, não se chega a 14: faltam pelo menos '+(MAXJ-P.go.length-P.subs.length-P.none.length)+'.')+' Podes propor um substituto; o administrador tem de aprovar.':'';
  $('cwaitH').classList.toggle('hide',!P.wait.length);
  $('cwait').innerHTML=P.wait.map(n=>`<li><span><span class="dot w"></span>${esc(n)}</span>${ctl(n)}</li>`).join('');
  $('cno').innerHTML=P.no.map(n=>`<li><span><span class="dot n"></span>${esc(n)}</span>${ctl(n)}</li>`).join('')||'<li class="tag">Ninguém disse que não vai.</li>';
  $('cnone').innerHTML=P.none.map(n=>`<li><span><span class="dot"></span>${esc(n)}</span>${ctl(n)}</li>`).join('')||'<li class="tag">Já todos responderam.</li>';
  $('cnon').textContent=P.no.length;$('cnonen').textContent=P.none.length;$('cno').closest('.card').classList.toggle('hide',fimJ);
  const ds=isApo()?Object.values(propostas).filter(p=>p.tipo==='desistencia'&&p.alvo===cdate).sort((a,b)=>b.t-a.t):[];
  $('cdesist').classList.toggle('hide',!ds.length||fimJ);
  $('cdesist').innerHTML=ds.length?`<h2 style="margin:0 0 6px">↩️ Desistências (${ds.length})</h2><p class="tag" style="margin:0 0 6px">Disseram que iam e depois mudaram para “Não vou”. Só o administrador e os apontadores veem isto.</p><ul class="plist">${ds.map(p=>`<li><span><b>${esc(p.doc.nome)}</b>${p.doc.motivo?'<br><span class="tag" style="margin:0">«'+esc(p.doc.motivo)+'»</span>':''}</span><span class="tag" style="margin:0">${new Date(p.t).toLocaleString('pt-PT',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span></li>`).join('')}</ul>`:'';
  const t=eqEfetivas(cdate);
  $('cteams').classList.toggle('hide',!t);
  {const k=t&&Array.isArray(t.a)&&!fimJ?classico(t.a,t.b):null;$('cclass').classList.toggle('hide',!k);$('cclass').innerHTML=classicoTxt(k)}
  $('cshare').classList.toggle('hide',!(t&&t.modo!=='capitaes'&&Array.isArray(t.a))||games.some(x=>x.data===cdate&&x.r));
  /* separadores: Jogo (todos) · Lista (todos até sair a convocatória) · Gestão (admin e apontadores).
     Jogadores com as equipas publicadas: sem separadores, só o Jogo com as equipas */
  const pub=!!t&&!isApo();$('mine').classList.toggle('hide',pub||(fimJ&&!sj));$('mine').classList.toggle('sjc',!!sj);/* depois do jogo já não se responde */
  if(pub||(!isApo()&&(ctab==='gestao'||sj)))ctab='jogo';if(curView==='convocatoria')document.body.classList.toggle('noscr',ctab==='jogo');
  $('ctabs').classList.toggle('hide',pub||(!!sj&&!isApo()));renderSemJogo();document.querySelector('#ctabs [data-ctl="gestao"]').classList.toggle('hide',!isApo());
  for(const r of document.querySelectorAll('#ctabs input'))r.checked=r.value===ctab;
  for(const d of document.querySelectorAll('[data-ct]'))d.classList.toggle('hide',d.dataset.ct!==ctab);
  {const c=P.go.length+P.subs.length;$('cjsum').classList.toggle('hide',!!t||notOpen||fimJ);$('cjsum').innerHTML=`<b>${c}/${MAXJ}</b> confirmados${P.wait.length?' · '+P.wait.length+' em lista de espera':''}${P.none.length?' · '+P.none.length+' ainda não responderam':''} · <a href="#" data-gotab="lista">ver a lista</a>`}
  $('cfillc').classList.toggle('hide',$('cfill').classList.contains('hide'));
  $('cadmnote').classList.toggle('hide',!(t&&isApo()));$('cavisar').classList.toggle('hide',!isAdm()||jogoComecou(cdate));$('crec').classList.toggle('hide',!(t&&isAdm()));if($('crec').dataset.d!==cdate){$('crec').dataset.d=cdate;$('crec').open=false}
  {const pode=!!t&&isApo()&&!g0&&!notOpen&&!jogoComecou(cdate);$('ccanc').classList.toggle('hide',!pode);
   if($('ccanc').dataset.d!==cdate){$('ccanc').dataset.d=cdate;$('ccanc').open=false;$('ccm').value='';$('ccmsg').textContent=''}
   /* equipas canceladas e ainda não republicadas: aviso com a razão no topo do Jogo */
   const ec=!t&&!fimJ&&(conv[cdate]||{}).eqCanc;$('ceqc').classList.toggle('hide',!ec);
   if(ec)$('ceqc').innerHTML=`<div class="sjav"><span class="sj-i" aria-hidden="true">❌</span><div><b>As equipas foram canceladas</b><p>${esc(ec.motivo||'')}</p><span class="tag" style="margin:0">Canceladas por ${esc(ec.por||'?')} · ${cancHora(ec.t)}. O jogo mantém-se: as equipas vão ser refeitas.</span></div></div>`}
  renderPrev(t,cdate);
  if(!t||t.modo==='capitaes')delete $('cteams').dataset.k;
  if(t&&t.modo==='capitaes'){$('cteams').innerHTML=`<h2 style="margin-top:0">Capitães sorteados</h2><p class="tag" style="margin:0 0 8px">Os dois capitães escolhem as equipas. O capitão da equipa vencedora ganha 1 ponto extra.</p><div class="pitch">${[[eqNome(t.coletes,'a',{a:[t.capA]}),t.capA,'a'],[eqNome(t.coletes,'b',{b:[t.capB]}),t.capB,'b']].map(([l,c,k])=>`<div class="side" style="${t.coletes===k?'border-color:var(--gold)':''}"><h3>${l}<span class="bib ${t.coletes===k?'on':''}">${t.coletes===k?'De coletes':'Sem coletes'}</span></h3><p class="big" style="margin:0">${esc(c)}<span class="cap">C</span></p></div>`).join('')}</div>`}
  else if(t){const g0=games.find(x=>x.data===cdate)||{},k=cdate+'|'+JSON.stringify(t)+'|'+(g0.r||'')+(g0.cancelado?'c':'')+(g0.coletes||'');if($('cteams').dataset.k!==k){$('cteams').dataset.k=k;$('cteams').innerHTML=lineupHTML(t,cdate)}}
}
/* ---------- admin: quem recebeu os avisos das equipas (notif_log.det, só o admin lê) ---------- */
/* ---------- previsão do vencedor (só o admin vê) ----------
   força de cada jogador = skill que o admin deu + ajuste aprendido com os resultados ANTERIORES a esse jogo (aprendido(data); substitutos com nome usam o deles,
   «Substituto» sem nome conta como a média da equipa). Probabilidade = logística da diferença de força; PV_K afinado nos 25 jogos
   de jun–dez 2026 (melhor ajuste ≈0,15 por ponto de skill). Limitada a 10–90%: com tão poucos jogos nunca há certezas. Empates não entram. */
const PV_K=.15;
/* ajuste aprendido só com os jogos antes de d (assim a previsão não muda depois do resultado e o histórico não usa o futuro) */
let pvC={k:'',m:{}};
function pvAj(d){const k=games.length+'|'+JSON.stringify(skills.jog||{})+JSON.stringify(skills.subs||{})+'|'+games.map(g=>g.data+(g.r||'')).join();
  if(pvC.k!==k)pvC={k,m:{}};return pvC.m[d]||(pvC.m[d]=aprendido(d).aj)}
const pvAjOf=(aj,n)=>{const k=nk(n),e=Object.entries(aj).find(([x])=>nk(x)===k);return e?e[1]:0};
function pvRat(n,d){n=String(n);if(n===SUB)return null;const aj=pvAj(d);
  if(n.startsWith(SUBP)){const nm=n.slice(SUBP.length),v=subSk(d,{nome:nm});return okSk(v)?v+pvAjOf(aj,n):null}
  return skillOf(n)+(aj[n]||0)}
function pvTot(L,d){const v=(L||[]).map(n=>pvRat(n,d)),k=v.filter(x=>x!=null),av=k.length?k.reduce((x,y)=>x+y,0)/k.length:SKDEF;return v.reduce((s,x)=>s+(x==null?av:x),0)}
const pvP=(A,B,d)=>Math.min(.9,Math.max(.1,1/(1+Math.exp(-PV_K*(pvTot(A,d)-pvTot(B,d))))));
/* como teria corrido nos jogos já feitos (com as skills de hoje, por isso um pouco otimista; o ajuste aprendido só usa os jogos anteriores) */
function pvHist(ate){const out=[];
  for(const g of games.filter(g=>played(g)&&(g.r==='V'||g.r==='D')&&Array.isArray(g.a)&&Array.isArray(g.b)&&g.data<ate).sort((x,y)=>x.data<y.data?-1:1)){
    const L=ladosComNomes(g),p=pvP(L.a,L.b,g.data);if(Math.abs(p-.5)<.005)continue;
    const fa=p>.5,ok=fa===(g.r==='V');out.push({d:g.data,pf:fa?p:1-p,ok})}
  return out}
function renderPrev(t,date){const box=$('cpv');const pode=isAdm()&&t&&t.modo==='auto'&&Array.isArray(t.a)&&Array.isArray(t.b)&&skOk;
  box.classList.toggle('hide',!pode);if(!pode)return;
  const pa=pvP(t.a,t.b,date),fa=pvTot(t.a,date),fb=pvTot(t.b,date),res=luResult(t,date);
  const L=[['a',pa,fa],['b',1-pa,fb]].sort((x,y)=>(t.coletes===y[0]?1:0)-(t.coletes===x[0]?1:0));
  const fav=Math.abs(pa-.5)<.05?null:pa>.5?'a':'b',pct=v=>Math.round(v*100)+'%',n1=v=>v.toFixed(1).replace('.',',');
  const bar=([k,p,f])=>{const co=t.coletes?t.coletes===k:k==='a';return `<div style="margin:8px 0"><div class="row" style="justify-content:space-between;gap:8px"><b>${esc(eqNome(t.coletes,k,t))}</b><span><b style="font-size:18px">${pct(p)}</b> <span class="tag" style="margin:0">força ${n1(f)}</span></span></div>
    <div style="height:10px;border-radius:5px;background:var(--line);overflow:hidden;margin-top:4px"><div style="height:100%;width:${(p*100).toFixed(1)}%;background:${co?'#f2c200':'#c81d24'}"></div></div></div>`};
  const H=pvHist(date),ac=H.filter(x=>x.ok).length,cl=H.filter(x=>x.pf>=.6),acl=cl.filter(x=>x.ok).length;
  const fim=res&&!res.canc?(res.empate?'Acabou empatado: a previsão não conta.':fav?(res.k===fav?'✅ A previsão acertou: ganhou o favorito.':'❌ A previsão falhou: ganhou quem tinha menos hipóteses.'):'Era um jogo equilibrado; ganhou a '+esc(eqNome(t.coletes,res.k,t))+'.'):'';
  box.innerHTML=`<h2 style="margin:0 0 2px">🔮 Previsão do jogo</h2><p class="tag" style="margin:0 0 4px">Só tu vês isto. ${fav?'Favorita: <b>'+esc(eqNome(t.coletes,fav,t))+'</b>.':'Jogo equilibrado, sem favorito claro.'}</p>
    ${L.map(bar).join('')}
    ${fim?`<p style="margin:8px 0 0">${fim}</p>`:''}
    <p class="tag" style="margin:10px 0 0">Com base no skill de cada jogador e no que a app aprendeu com os resultados. ${H.length?`Nos ${H.length} jogos anteriores, o favorito ganhou ${ac} (${pct(ac/H.length)})${cl.length?`; quando dava 60% ou mais, ganhou ${acl} de ${cl.length}`:''}. Conta com as skills de hoje, por isso o histórico é um pouco otimista.`:''}</p>
    ${H.length?`<p class="tag" style="margin:6px 0 0">Últimos jogos: ${H.slice(-5).reverse().map(x=>`${fdtc(x.d)} ${x.ok?'✅':'❌'} ${pct(x.pf)}`).join(' · ')}</p>`:''}`}
const REC_TIPO={pub:'Equipas publicadas',man:'Avisar convocados',lem:'Lembrete no dia do jogo'};
async function loadRec(){const box=$('crecb');if(!box||!isAdm()||!window.SB)return;const d=cdate;
  box.innerHTML='<p class="tag">A carregar…</p>';
  try{
    const [lg,at]=await Promise.all([window.SB.from('notif_log').select('chave,enviado,n,det').like('chave','%'+d+'%'),window.SB.rpc('notif_ativas')]);
    if(d!==cdate)return;
    if(lg.error)throw lg.error;
    const rows=(lg.data||[]).map(r=>({...r,tipo:r.chave.startsWith('equipas-pub|')?'pub':r.chave.startsWith('equipas-man|')?'man':r.chave==='equipas@'+d?'lem':null})).filter(r=>r.tipo).sort((a,b)=>a.enviado<b.enviado?-1:1);
    const ativ=Object.fromEntries(((at&&at.data)||[]).map(x=>[x.user_id,x.n]));
    const P=presence(d),conv=[...P.go];
    const contas=n=>Object.entries(acessos).filter(([,a])=>a&&a.jogador===n).map(([u])=>u);
    const hora=t=>{const o=new Date(t);return fdt(iso(o))+' às '+String(o.getHours()).padStart(2,'0')+':'+String(o.getMinutes()).padStart(2,'0')};
    const estado=(n,det)=>{const us=contas(n);if(!us.length)return['👤','Sem conta na app','var(--mute)'];
      if(!det)return null;const k={e:0,f:0,x:0,s:0,dentro:false};for(const u of us){const x=det[u];if(x){k.dentro=true;k.e+=x.e;k.f+=x.f;k.x+=x.x;k.s+=x.s}}
      if(!k.dentro)return['—','Não estava na lista deste envio','var(--mute)'];
      if(k.e)return['✅','Recebeu'+(k.e>1?' ('+k.e+' telemóveis)':''),'var(--win)'];
      if(!k.s)return['🔕','Notificações não ativadas','var(--loss)'];
      if(k.x)return['⚠️','Ativação caducou: tem de voltar a ativar','var(--loss)'];
      return['⚠️','O envio falhou','var(--loss)']};
    const linha=(n,e)=>`<li style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line)"><span style="flex:none;width:22px;text-align:center">${e[0]}</span><b style="flex:1;min-width:0;font-weight:600">${esc(n)}</b><span style="flex:0 1 52%;font-size:13px;line-height:1.3;color:${e[2]};text-align:right">${e[1]}</span></li>`;
    let h='';
    if(!rows.length)h+='<p class="tag" style="margin:0 0 10px">Ainda não foi enviado nenhum aviso das equipas para este jogo.</p>';
    for(const r of rows){
      const est=conv.map(n=>[n,estado(n,r.det)]);
      const ok=est.filter(([,e])=>e&&e[0]==='✅').length;
      h+=`<h3 style="margin:14px 0 4px;font-size:15px">${REC_TIPO[r.tipo]} · ${hora(r.enviado)}</h3>`;
      if(!r.det){h+=`<p class="tag" style="margin:0">Enviado para ${r.n??0} telemóve${r.n===1?'l':'is'}. Este envio foi antes do registo por pessoa, por isso não há detalhe.</p>`;continue}
      h+=`<p class="tag" style="margin:0 0 4px">Recebido por <b>${ok} de ${conv.length}</b> convocados · ${r.n??0} telemóve${r.n===1?'l':'is'}.</p><ul style="list-style:none;margin:0;padding:0">`+
        est.sort((a,b)=>(a[1][0]==='✅')-(b[1][0]==='✅')||a[0].localeCompare(b[0],'pt')).map(([n,e])=>linha(n,e)).join('')+'</ul>'}
    /* estado atual: quem tem as notificações ativas neste momento */
    const agora=conv.map(n=>{const us=contas(n);if(!us.length)return[n,['👤','Sem conta na app','var(--mute)']];const k=us.reduce((s,u)=>s+(ativ[u]||0),0);return[n,k?['🔔','Ativas'+(k>1?' ('+k+' telemóveis)':''),'var(--win)']:['🔕','Não ativadas','var(--loss)']]});
    const sem=agora.filter(([,e])=>e[0]!=='🔔').sort((a,b)=>a[0].localeCompare(b[0],'pt'));
    h+=`<h3 style="margin:16px 0 4px;font-size:15px">Notificações agora</h3><p class="tag" style="margin:0 0 4px">${sem.length?sem.length+' dos convocados não recebem avisos. No iPhone, a app tem de estar no ecrã principal e as notificações ativadas dentro dela.':'Todos os convocados têm as notificações ativas.'}</p>`+
      (sem.length?'<ul style="list-style:none;margin:0;padding:0">'+sem.map(([n,e])=>linha(n,e)).join('')+'</ul>':'');
    box.innerHTML=h;
  }catch(x){box.innerHTML='<p class="tag">Não foi possível ler o registo dos avisos'+(x&&x.message?' ('+esc(x.message)+')':'')+'. Confirma que a base de dados já tem a atualização.</p>'}}
$('crec').addEventListener('toggle',()=>{if($('crec').open)loadRec()});
let ctab='jogo';
document.addEventListener('change',e=>{if(e.target.name!=='ctab')return;ctab=e.target.value;document.body.classList.toggle('noscr',ctab==='jogo');renderConv()});
document.addEventListener('click',e=>{const a=e.target.closest('[data-gotab]');if(!a)return;e.preventDefault();ctab=a.dataset.gotab;renderConv();window.scrollTo({top:0,behavior:'smooth'})});
$('cavisar').addEventListener('click',async()=>{if(!isAdm()||!window.SB||jogoComecou(cdate))return;const P=presence(cdate);
  if(!confirm('Enviar agora o aviso das equipas aos '+P.go.length+' convocados?'))return;const b=$('cavisar');b.disabled=true;
  try{const {data,error}=await window.SB.functions.invoke('notificar',{body:{equipas:cdate,forcar:true}});
    note(error?'Não foi possível enviar o aviso ('+error.message+').':'Aviso enviado'+(data&&data.enviados!=null?' para '+data.enviados+' telemóve'+(data.enviados===1?'l':'is'):'')+'. Vê quem recebeu em “📬 Quem recebeu”.');if(!error){$('crec').open=true;loadRec()}}catch(x){note('Não foi possível enviar o aviso.')}
  b.disabled=false});
/* ---------- admin e apontadores: cancelar as equipas publicadas (com a razão); o jogo e as inscrições continuam ---------- */
function cancHora(t){const o=new Date(t),[,m,dd]=iso(o).split('-');return DIA[o.getDay()].slice(0,3).toLowerCase()+', '+(+dd)+' '+MES[m-1].slice(0,3).toLowerCase()+' às '+String(o.getHours()).padStart(2,'0')+':'+String(o.getMinutes()).padStart(2,'0')}
/* cancela as equipas publicadas de d com a razão m; devolve '' se correu bem, senão a mensagem de erro */
async function cancelarEquipas(d,m){const c=conv[d]||{};
  if(!isApo())return 'Só o administrador e os apontadores podem cancelar as equipas.';
  if(!c.equipas)return 'Não há equipas publicadas.';
  if(!m)return 'Escreve a razão: é o que os jogadores vão ver.';
  const id='g'+d.replace(/-/g,''),g=games.find(x=>x.id===id);
  if((g&&(g.r||g.cancelado))||Date.now()>=gameStart(d))return 'O jogo já começou ou terminou.';
  const {equipas:_,...resto}=c,nv={...resto,eqCanc:{motivo:m,por:myPlayer()?myPlayer()+' ('+(isAdm()?'admin':'apontador')+')':'Administrador',uid:me.id,t:Date.now()}};
  if(!await save('conv/'+d,nv))return 'Não foi possível gravar.';
  conv[d]=nv;
  /* o pré-registo do jogo com estas equipas sai também (o admin apaga já; para o apontador apaga o servidor) */
  if(g&&isAdm())try{await db.doc('jogos/'+id).delete()}catch(x){}
  try{window.SB&&window.SB.functions.invoke('notificar',{body:{eqcanc:d}}).catch(()=>{})}catch(x){}
  note('Equipas canceladas. Faz as novas em Equipas e publica de novo.');refresh();return ''}
$('ccb').addEventListener('click',async()=>{
  const d=cdate,m=$('ccm').value.trim().replace(/\s+/g,' '),msg=t=>{$('ccmsg').textContent=t};
  if(!m){$('ccm').focus();return msg('Escreve a razão: é o que os jogadores vão ver.')}
  if(!(conv[d]||{}).equipas)return msg('Não há equipas publicadas.');
  if(!confirm('Cancelar as equipas publicadas para '+fdt(d)+'?\n\nO jogo e as inscrições continuam. Os jogadores vão ver a razão:\n«'+m+'»'))return;
  $('ccb').disabled=true;const e=await cancelarEquipas(d,m);msg(e);if(!e){$('ccm').value='';$('ccanc').open=false}
  $('ccb').disabled=false});
/* alerta na app: uma vez por cancelamento, a quem não cancelou, enquanto não houver equipas novas */
let cancOk=false;
function alertaCancel(){if(!me.id||!myPlayer())return;
  const d=Object.keys(conv).filter(x=>x>=today()&&conv[x]&&conv[x].eqCanc&&!conv[x].equipas&&conv[x].eqCanc.uid!==me.id&&!games.some(g=>g.data===x&&(g.r||g.cancelado))).sort()[0];if(!d)return;
  const ec=conv[d].eqCanc,k=d+'|'+ec.t;let visto='';try{visto=localStorage.getItem('cancVisto')||''}catch(e){}if(visto===k||document.getElementById('cancav'))return;
  if(document.getElementById('novid')||document.querySelector('.sheet:not(.hide)')){clearTimeout(alertaCancel.t);alertaCancel.t=setTimeout(alertaCancel,1500);return}
  const el=document.createElement('div');el.className='sheet';el.id='cancav';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Equipas canceladas');
  el.innerHTML=`<div class="pcard" style="max-width:420px;text-align:center"><div style="font-size:44px;line-height:1">❌</div>
    <p style="margin:10px 0 0;font:700 12px var(--f);letter-spacing:.06em;color:#c0392b">EQUIPAS CANCELADAS</p>
    <h2 style="margin:4px 0 10px;font-size:22px">As equipas ${d===today()?'de hoje':'de '+DIA[dobj(d).getDay()].toLowerCase()+', '+fdtc(d)} foram canceladas</h2>
    <div style="background:rgba(192,57,43,.08);border:1px solid #c0392b;border-radius:12px;padding:12px 14px;margin:0 0 10px;text-align:left"><small class="tag" style="margin:0">Razão</small><p style="margin:2px 0 0;font-size:17px;font-weight:600">${esc(ec.motivo||'—')}</p></div>
    <p class="tag" style="margin:0 0 14px">Canceladas por ${esc(ec.por||'?')} · ${cancHora(ec.t)}<br>O jogo mantém-se. Recebes um aviso quando as novas equipas forem publicadas.</p>
    <button class="btn pri" type="button" data-cancx style="width:100%">Ok, percebido</button></div>`;
  document.body.appendChild(el);
  const fecha=()=>{try{localStorage.setItem('cancVisto',k)}catch(e){}el.remove()};
  el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-cancx]'))fecha()})}
$('cfillsel').addEventListener('change',e=>{const s=e.target.value===SUB;$('cfilln').classList.toggle('hide',!s);$('cfillsk').classList.toggle('hide',!s||!isAdm());if(s&&isAdm()&&!$('cfillsk').options.length)$('cfillsk').innerHTML=subSkOpts(null);if(s)$('cfilln').focus()});
/* substituto que já veio: diz quantas vezes e põe logo o skill que tinha (o admin pode mudar) */
function subHint(inp,sel,hint){const o=subConhecido(inp.value),h=$(hint);
  if(!o){h.classList.add('hide');h.textContent='';return}
  const v=subBase(o.nome,cdate),a=isAdm()?ajSub(o.nome):0,n=o.datas.filter(d=>d<cdate).length;
  h.textContent=o.nome+(n?' já veio '+n+(n>1?' vezes':' vez')+' como substituto (a última a '+fdt(o.datas.filter(d=>d<cdate).pop())+')':' já está registado como substituto')+(isAdm()&&okSk(v)?' · skill '+v+(a?' ('+(a>0?'+':'−')+Math.abs(a).toFixed(1).replace('.',',')+' aprendido)':''):'')+'.';
  h.classList.remove('hide');
  if(isAdm()&&okSk(v)&&$(sel)&&$(sel).value==='')$(sel).value=String(v)}
$('csubn').addEventListener('input',()=>subHint($('csubn'),'csubsk','csubh'));
$('cfilln').addEventListener('input',()=>subHint($('cfilln'),'cfillsk','cfillh'));
/* mesmo nome que um substituto que já veio: fica com a grafia e o nome nas equipas dessa vez */
function subNorm(n){const o=subConhecido(n);if(!o)return{nome:n};let curto=null;for(const d of o.datas){const e=((conv[d]||{}).subs||[]).find(x=>nk(x.nome)===nk(n));if(e&&e.curto)curto=e.curto}return{nome:o.nome,curto}}
$('cfillb').addEventListener('click',async()=>{const n=$('cfillsel').value;if(!n)return note('Escolhe primeiro o jogador ou “Substituto”.');
  const c=conv[cdate]||{};let ok;
  const nm0=$('cfilln').value.trim().replace(/\s+/g,' '),kn0=nm0?subNorm(nm0):{},nm=kn0.nome||nm0;
  if(n===SUB&&nm&&(roster.some(r=>r.nome.toLowerCase()===nm.toLowerCase())||(c.subs||[]).some(x=>x.nome.toLowerCase()===nm.toLowerCase())))return note(nm+' já está na lista de jogadores ou de substitutos.');
  let curto=kn0.curto||null;
  if(n===SUB&&nm&&!curto){const w=nm.split(' '),f=w[0];
    if(roster.some(r=>r.ativo!==false&&r.nome.split(/\s+/)[0].toLowerCase()===f.toLowerCase())){
      const sug=w[1]?f+' '+w[1][0]+'.':f+' (S)';
      curto=prompt('Já há um '+f+' no plantel. Como queres que o substituto apareça nas equipas?',sug);
      if(curto===null)return;curto=curto.trim().replace(/\s+/g,' ')||sug}}
  const sk=$('cfillsk').value;if(n===SUB&&isAdm()&&sk==='')return note('Atribui a skill (0 a 5) ao substituto.');
  if(n===SUB){ok=await save('conv/'+cdate,{...c,subs:[...(c.subs||[]),{nome:nm||SUB,por:myPlayer()||'Administrador',...(curto?{curto}:{})}]});if(ok&&isAdm())ok=await saveSubSk(cdate,nm||SUB,+sk)}
  else{const man={...(c.manual||{})};man[n]={vai:true,t:Date.now(),adm:true};ok=await save('conv/'+cdate,{...c,manual:man})}
  if(ok){$('cfillsel').value='';$('cfilln').value='';$('cfilln').classList.add('hide');$('cfillsk').value='';$('cfillsk').classList.add('hide');$('cfillh').classList.add('hide');pingEspera(cdate)}});
$('csubb').addEventListener('click',async()=>{const n0=$('csubn').value.trim().replace(/\s+/g,' ');if(!n0)return note('Escreve o nome do substituto.');
  const kn0=subNorm(n0),n=kn0.nome;if(((conv[cdate]||{}).subs||[]).some(x=>nk(x.nome)===nk(n)))return note(n+' já está na lista de substitutos.');
  if(isAdm()){const sk=$('csubsk').value;if(sk==='')return note('Atribui a skill (0 a 5) ao substituto.');const c=conv[cdate]||{};if(await save('conv/'+cdate,{...c,subs:[...(c.subs||[]),{nome:n,por:myPlayer()||'Administrador',...(kn0.curto?{curto:kn0.curto}:{})}]})&&await saveSubSk(cdate,n,+sk)){$('csubn').value='';$('csubsk').value='';$('csubh').classList.add('hide')}return}
  if(await propor({tipo:'substituto',alvo:cdate,doc:{nome:n}})){$('csubn').value='';note('Substituto enviado para aprovação do administrador.')}});
$('cyes').addEventListener('change',async e=>{const s=e.target;if(!s.dataset.ss||!isAdm()||s.value==='')return;const x=((conv[cdate]||{}).subs||[])[+s.dataset.ss];if(x)await saveSubSk(cdate,x.nome,+s.value)});
$('cyes').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!isApo())return;
  if(b.dataset.rn){const c=conv[cdate]||{},sb=[...(c.subs||[])],x=sb[+b.dataset.rn];if(!x)return;
    const v=prompt('Como queres que '+x.nome+' apareça nas equipas?',subShort(x.nome,x.curto));if(v===null)return;
    sb[+b.dataset.rn]={...x,curto:v.trim().replace(/\s+/g,' ')||undefined};if(!sb[+b.dataset.rn].curto)delete sb[+b.dataset.rn].curto;
    await save('conv/'+cdate,{...c,subs:sb});return}
  if(b.dataset.rs){const c=conv[cdate]||{},s=[...(c.subs||[])];s.splice(+b.dataset.rs,1);await save('conv/'+cdate,{...c,subs:s})}
  if(!isAdm())return;
  if(b.dataset.sa)await aprovarProp(b.dataset.sa,(document.querySelector(`[data-sk2="${b.dataset.sa}"]`)||{}).value);
  if(b.dataset.sr){const p=propostas[b.dataset.sr];if(p)await save('propostas/'+b.dataset.sr,{...p,estado:'rejeitada',nota:''})}});
/* ---------- "Estou fora": ausência para um intervalo de datas (conta como "Não vou" em todos os jogos desse período) ---------- */
const foraTxt=f=>f.de===f.ate?fdt(f.de):fdt(f.de)+' a '+fdt(f.ate);
const minhaFora=()=>{const v=votos[me.id]||{};return (Array.isArray(v.fora)?v.fora:[]).filter(f=>f&&f.ate>=today()).sort((a,b)=>a.de<b.de?-1:1)};
let foraForm=false,foraSel={de:'',ate:''};
const quintasEntre=(de,ate)=>{const L=[];for(let d=nextThu(de);d<=ate;d=addD(d,7))L.push(d);return L};
const fdtc=d=>{const [,m,dd]=d.split('-');return +dd+' '+MES[m-1].slice(0,3).toLowerCase()};
function renderFora(){const box=$('cfora'),mp=myPlayer();box.classList.toggle('hide',!me.id||!mp);if(!me.id||!mp)return;
  const L=minhaFora(),b=$('cforab');if(document.activeElement&&b.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  if(L.length&&!box.dataset.init){box.dataset.init=1;box.open=true}
  const q1=nextThu(today()),PRE=[['1 jogo',q1,q1],['2 semanas',q1,addD(q1,7)],['1 mês',today(),addD(today(),30)]];
  const prev=foraSel.de&&foraSel.ate&&foraSel.ate>=foraSel.de?quintasEntre(foraSel.de,foraSel.ate):[];
  b.innerHTML=`<p class="tag" style="margin:0 0 10px">Férias, lesão ou trabalho? Ficas como “Não vou” nos jogos desse período e não recebes lembretes.</p>
  ${L.map(f=>{const n=quintasEntre(f.de,f.ate).length;return `<div class="fora-it"><span class="fora-ic">✈️</span><span class="fora-tx"><b>${fdtc(f.de)}${f.de===f.ate?'':' → '+fdtc(f.ate)}</b><span>${n?n+' jogo'+(n>1?'s':'')+' de fora':'Sem jogos neste período'}</span></span><button class="btn no" type="button" data-foradel="${f.de}|${f.ate}">Cancelar</button></div>`}).join('')}
  ${!foraForm?`<button class="btn${L.length?'':' pri'}" type="button" id="foranew" style="width:100%;margin-top:${L.length?'10px':'0'}">＋ Marcar ausência</button>`:`
  <div class="fora-form">
    <div class="chips fora-pre">${PRE.map(([l,de,ate])=>`<button type="button" class="${foraSel.de===de&&foraSel.ate===ate?'on':''}" data-forapre="${de}|${ate}">${l}</button>`).join('')}</div>
    <div class="fora-dt"><label>De<input type="date" id="fde" min="${today()}" value="${foraSel.de}"></label><label>Até<input type="date" id="fate" min="${foraSel.de||today()}" value="${foraSel.ate}"></label></div>
    <p class="tag" id="foraprev" style="margin:8px 0 0">${prev.length?'Ficas fora de '+prev.length+' jogo'+(prev.length>1?'s':'')+': '+prev.map(fdtc).join(', ')+'.':foraSel.de?'Não há jogos nessas datas.':'Escolhe uma opção acima ou as datas.'}</p>
    <p class="err" id="foraerr" style="margin:6px 0 0"></p>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn pri" type="button" id="foraok" style="flex:1">Guardar</button><button class="btn" type="button" id="foracancel" style="flex:1">Cancelar</button></div>
  </div>`}`}
$('cfora').addEventListener('change',e=>{if(e.target.id==='fde'){foraSel.de=e.target.value;if(!foraSel.ate||foraSel.ate<foraSel.de)foraSel.ate=foraSel.de}else if(e.target.id==='fate')foraSel.ate=e.target.value;else return;e.target.blur();renderFora()});
$('cfora').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!me.id||!myPlayer())return;
  const cur=votos[me.id]||{},mp=myPlayer();
  if(b.id==='foranew'){foraForm=true;foraSel={de:'',ate:''};renderFora();return}
  if(b.id==='foracancel'){foraForm=false;foraSel={de:'',ate:''};renderFora();return}
  if(b.dataset.forapre){const [de,ate]=b.dataset.forapre.split('|');foraSel={de,ate};renderFora();return}
  if(b.dataset.foradel){const [de,ate]=b.dataset.foradel.split('|');
    if(!confirm('Cancelar a ausência de '+fdtc(de)+(de===ate?'':' a '+fdtc(ate))+'? Voltas a receber os lembretes desses jogos.'))return;
    const fora=minhaFora().filter(f=>!(f.de===de&&f.ate===ate));
    b.disabled=true;if(await save('votos/'+me.id,{...cur,jogador:mp,v:cur.v||{},fora})){votos[me.id]={...cur,jogador:mp,fora};note('Ausência cancelada.');renderConv()}else b.disabled=false;return}
  if(b.id!=='foraok')return;const de=foraSel.de,ate=foraSel.ate||de,err=t=>{$('foraerr').textContent=t||''};
  if(!de)return err('Escolhe uma opção ou a data de início.');if(ate<de)return err('A data de fim tem de ser depois da de início.');if(ate<today())return err('Essas datas já passaram.');
  if((dobj(ate)-dobj(de))/864e5>120)return err('No máximo 4 meses de cada vez.');
  const L=minhaFora();if(L.length>=5)return err('Já tens 5 ausências marcadas. Retira uma primeiro.');
  /* jogos com a convocatória aberta onde estava confirmado: passa a desistência (avisa admin e lista de espera) */
  const afet=[];for(let d=nextThu(de);d<=ate;d=addD(d,7)){const P=presence(d);if(!convNotOpen(d)&&!convClosed(d)&&P.map[mp]&&P.map[mp].vai)afet.push(d)}
  if(afet.length&&!confirm('Estavas confirmado no jogo de '+afet.map(fdt).join(', ')+'. Ao marcar a ausência sais da convocatória. Continuar?'))return;
  const afetC=afet.filter(d=>presence(d).go.includes(mp));let motF='';if(afetC.length&&(motF=pedeMotivo(mp,true))===null)return;
  b.disabled=true;err();const fora=[...L,{de,ate,t:Date.now()}];
  if(!await save('votos/'+me.id,{...cur,jogador:mp,v:cur.v||{},fora})){b.disabled=false;return}
  votos[me.id]={...cur,jogador:mp,fora};foraForm=false;foraSel={de:'',ate:''};note('Ausência marcada: '+foraTxt({de,ate})+'.');
  for(const d of afet){pingEspera(d);await registaDesist(d,mp,afetC.includes(d)?motF:'')}
  renderConv()});
$('cprev').addEventListener('click',()=>{cAuto=false;cdate=addD(cdate||convDefault(),-7);renderConv()});
$('cnext').addEventListener('click',()=>{cAuto=false;cdate=addD(cdate||convDefault(),7);renderConv()});
/* avisa o servidor para notificar quem sai da lista de espera (e registar quem entra nela) */
function pingEspera(d){try{window.SB&&window.SB.functions.invoke('notificar',{body:{espera:d}}).catch(()=>{})}catch(x){}}
function avisoEspera(d){const P=presence(d),mp=myPlayer(),i=P.wait.indexOf(mp);
  if(i>=0)alert('⚠️ Já há '+MAXJ+' jogadores confirmados.\n\nFicas em lista de espera ('+(i+1)+'.º). Só vais jogar se alguém desistir — se isso acontecer, recebes um aviso de que foste convocado.')}
$('mine').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||!me.id)return;
  if(convNotOpen(cdate)&&(b.dataset.v!==undefined||b.dataset.vx!==undefined)){renderConv();return note('As inscrições para este jogo abrem na segunda-feira às 08:30.')}
  if(b.dataset.vx!==undefined){if(convClosed(cdate)&&!isAdm()){renderConv();return note('A convocatória já fechou (quarta às 23:59).')}
    b.disabled=true;const cur=votos[me.id]||{},v={...(cur.v||{})};delete v[cdate];await save('votos/'+me.id,{...cur,jogador:myPlayer(),v});
    const c=conv[cdate]||{};if(isAdm()&&c.manual&&c.manual[myPlayer()]){const man={...c.manual};delete man[myPlayer()];await save('conv/'+cdate,{...c,manual:man})}
    pingEspera(cdate);note('Resposta retirada.');return}
  if(convClosed(cdate)){if(!isAdm()){renderConv();return note('A convocatória já fechou (quarta às 23:59).')}
    const P0=presence(cdate),eu=myPlayer(),sai=b.dataset.v==='0'&&P0.go.includes(eu);let mot='';if(sai&&(mot=pedeMotivo(eu,true))===null)return;
    const c=conv[cdate]||{},man={...(c.manual||{})};man[eu]={vai:b.dataset.v==='1',t:Date.now(),adm:true};if(await save('conv/'+cdate,{...c,manual:man})){conv[cdate]={...c,manual:man};pingEspera(cdate);if(b.dataset.v==='1')avisoEspera(cdate);if(sai)await registaDesist(cdate,eu,mot)}return}
  const cur=votos[me.id]||{},v={...(cur.v||{})},antes=presence(cdate).map[myPlayer()];v[cdate]={vai:b.dataset.v==='1',t:Date.now()};
  if(antes&&antes.vai===(b.dataset.v==='1'))return;   /* já estava assim */
  const conv0=b.dataset.v==='0'&&antes&&antes.vai&&presence(cdate).go.includes(myPlayer());let mot='';if(conv0&&(mot=pedeMotivo(myPlayer(),true))===null)return;
  b.disabled=true;const ok=await save('votos/'+me.id,{...cur,jogador:myPlayer(),v});b.disabled=false;
  if(ok){votos[me.id]={...cur,jogador:myPlayer(),v};pingEspera(cdate);if(b.dataset.v==='1')avisoEspera(cdate);
    /* mudou de "Vou" para "Não vou": fica o aviso na app e o admin e os apontadores são notificados */
    if(antes&&antes.vai&&b.dataset.v==='0')await registaDesist(cdate,myPlayer(),mot)}
});
$('v-convocatoria').addEventListener('click',async e=>{
  const b=e.target.closest('button[data-m]');if(!b||!isAdm())return;
  if(convNotOpen(cdate)){renderConv();return note('As inscrições para este jogo ainda não abriram.')}
  if(games.some(x=>x.data===cdate&&(x.r||x.cancelado))){renderConv();return note('O jogo já terminou: quem jogou está no registo do jogo, em Jogos.')}
  const n=b.dataset.m,sai=b.dataset.x==='0'&&presence(cdate).go.includes(n);let mot='';if(sai&&(mot=pedeMotivo(n,n===myPlayer()))===null)return;
  const c=conv[cdate]||{},man={...(c.manual||{})};man[n]={vai:b.dataset.x==='1',t:Date.now(),adm:true};
  if(await save('conv/'+cdate,{...c,manual:man})){pingEspera(cdate);if(sai)await registaDesist(cdate,n,mot,n!==myPlayer())}
});
/* ---------- admin: dias sem jogo ---------- */
function renderSemJogo(){if(!isAdm())return;
  const L=games.filter(g=>g.cancelado&&!g.r&&g.data>=today()).sort((a,b)=>a.data<b.data?-1:1);
  $('sjdt').min=today();
  $('sjl').innerHTML=L.map(g=>`<li style="flex-wrap:wrap;gap:8px"><span style="flex:1 1 12em"><b>${DIA[dobj(g.data).getDay()]}, ${fdt(g.data)}</b>${g.motivo?' · '+esc(g.motivo):''}</span><span class="mini" style="flex:none;margin-left:auto"><button class="btn" type="button" data-sje="${g.data}">Editar</button><button class="btn no" type="button" data-sjx="${g.data}">Remover</button></span></li>`).join('')||'<li class="tag">Nenhum dia marcado.</li>'}
$('sjb').addEventListener('click',async()=>{
  const d=$('sjdt').value,m=$('sjm').value.trim().replace(/\s+/g,' '),msg=t=>{$('sjmsg').textContent=t};
  if(!isAdm())return msg('Só o administrador pode marcar dias sem jogo.');
  if(!d)return msg('Escolhe a data.');
  if(dobj(d).getDay()!==4)return msg('Escolhe uma quinta-feira.');
  if(d<today()||(d===today()&&Date.now()>=gameStart(d)))return msg('Essa data já passou. Para jogos passados usa Jogos → Registar jogo.');
  if(!m)return msg('Escreve o motivo: é o que os jogadores vão ver.');
  const id='g'+d.replace(/-/g,''),g=games.find(x=>x.id===id);
  if(g&&g.r)return msg('Esse jogo já tem resultado.');
  if(g&&!g.cancelado&&!confirm('Esse jogo já tem as equipas registadas. Marcar sem jogo substitui esse registo. Continuar?'))return;
  {const P=presence(d);if(!g&&P.go.length&&!confirm(P.go.length+' jogador'+(P.go.length>1?'es já confirmaram':' já confirmou')+' presença para '+fdt(d)+'. Marcar sem jogo fecha a convocatória. Continuar?'))return}
  $('sjb').disabled=true;
  if(await save('jogos/'+id,{data:d,cancelado:true,motivo:m,prev:true})){msg(fdt(d)+': sem jogo.');$('sjdt').value='';$('sjm').value=''}
  $('sjb').disabled=false});
$('sjl').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!isAdm())return;
  if(b.dataset.sje){const g=semJogo(b.dataset.sje);$('sjdt').value=b.dataset.sje;$('sjm').value=g&&g.motivo||'';$('sjm').focus();return}
  if(b.dataset.sjx){const d=b.dataset.sjx;
    if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirmar?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Remover'}},4000);return}
    try{await db.doc('jogos/g'+d.replace(/-/g,'')).delete();$('sjmsg').textContent=fdt(d)+' volta a ter jogo.'}catch(x){note('Não foi possível remover.')}}});
$('ksave').addEventListener('click',async()=>{
  const la=$('kla').value.trim().replace(',','.'),lo=$('klo').value.trim().replace(',','.');
  if((la||lo)&&(isNaN(+la)||isNaN(+lo)))return $('kmsg').textContent='Coordenadas inválidas.';
  if(await save('config/campo',{nome:$('kn').value.trim(),morada:$('km').value.trim(),lat:la,lon:lo}))$('kmsg').textContent='Guardado.';
});

