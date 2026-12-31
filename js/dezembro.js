/* Futeboladas FC — dezembro: Wrapped, Natal (Amigo secreto e Gala) e o filme da época */
/* ---------- Wrapped: o ano de cada jogador (ano civil), em dezembro e até 6 de janeiro, imagem de story 1080×1920 ---------- */
/* Wrapped: dezembro e até 6 de janeiro (sai com as Prendas e a Gala; a 11 jan entra o quiz) */
const wrapYear=()=>{const d=new Date(),m=d.getMonth();return m===11?d.getFullYear():m===0&&d.getDate()<=6?d.getFullYear()-1:null};
/* títulos do Wrapped: candidatos de cada jogador (força, título, frase) */
function wrapCands(nome,Y,G,tot){const c=career(nome,G);if(!c.J)return[];
  const rankJ=1+Object.values(tot).filter(v=>v>c.J).length,pv=c.V/c.J,atr=G.reduce((s,g)=>s+(g.atr.includes(nome)?1:0),0),capW=c.capW,E=c.E;
  let hh=0;for(const ch of nome+Y+'t')hh=(hh*31+ch.charCodeAt(0))>>>0;let uu=0;const pick=L=>L[(hh+(uu++)*11)%L.length];
  const T=[];
  if(c.J>=8&&pv>=.6)T.push([pv*10,'O Talismã',pick(['Quando jogas, a tua equipa sorri.','Ter-te na equipa é meio caminho andado.','Os capitães lutam por ti no sorteio.'])]);
  if(c.bestW>=5)T.push([c.bestW,'O Imparável',pick([`${c.bestW} vitórias seguidas. Alguém tinha de te parar e ninguém conseguiu.`,'Série de vitórias digna de capa de jornal.'])]);
  if(c.mvp>=2)T.push([c.mvp*3,'A Estrela',pick(['Os colegas votaram em ti mais vezes do que admitem.','Já tens discurso de MVP decorado.'])]);
  if(rankJ<=3&&c.J>=10)T.push([9-rankJ,'O Incansável',pick(['Faltaste menos do que o próprio campo.','Chuva, frio ou jogo na televisão: estavas lá.','Se houvesse cartão de cliente, já tinhas o gold.'])]);
  if(c.bestU>=6)T.push([c.bestU*.8,'A Muralha',pick(['Passar por ti foi missão impossível.','Perder com o teu nome na ficha foi uma raridade.'])]);
  if(capW>=3)T.push([capW*1.5,'O Mister',pick(['Escolhes equipas como quem escolhe vinho: com critério.','Nasceste para ser capitão.'])]);
  if(atr===0&&c.J>=10)T.push([4,'O Relógio Suíço',pick(['Zero atrasos. O GPS do grupo és tu.','Pontual como a fatura da luz.'])]);
  if(E>=3)T.push([E*1.2,'O Diplomata',pick(['Mestre na arte do empate: ninguém sai triste.','Dividir é contigo.'])]);
  if(atr>=3)T.push([atr,'O Atrasado Oficial',pick(['O trânsito de Braga já te conhece pelo nome.','Chegas sempre na hora... de outro fuso horário.'])]);
  if(c.J>=8&&pv<.35)T.push([3,'O Resiliente',pick(['Perdeste muito, mas voltaste sempre. Respeito.','A vitória fugiu, tu nunca.'])]);
  if(c.J<=5)T.push([2,'O Turista',pick(['Apareceste pouco, mas quando vieste, vieste.','Edição limitada: poucos jogos, muito estilo.'])]);
  return T}
/* cada título só sai a um jogador: distribui pelos mais fortes primeiro; quem sobra recebe um título "de carácter" diferente dos outros */
const WRAP_T={};
function wrapTitulo(nome,Y){const G=careerGames().filter(g=>g.data.startsWith(Y+'-')),key=Y+'|'+G.length+'|'+G.map(g=>g.r).join('');
  if(!WRAP_T[key]){const tot={};for(const g of G)for(const n of [...g.a,...g.b])if(n!==SUB)tot[n]=(tot[n]||0)+1;
    const pares=[];for(const n of Object.keys(tot))for(const [sc,t,sub] of wrapCands(n,Y,G,tot))pares.push([sc,n,t,sub]);
    pares.sort((a,b)=>b[0]-a[0]||a[1].localeCompare(b[1],'pt'));const dado={},usado=new Set();
    for(const [,n,t,sub] of pares)if(!dado[n]&&!usado.has(t)){dado[n]=[t,sub];usado.add(t)}
    const POOL=[['O Guerreiro','Sempre lá, quinta após quinta.'],['O Operário','Trabalho sujo feito sem pedir aplausos.'],['O Gladiador','Entra em campo como se fosse a final da Champions.'],['O Maestro','Quando a bola passa por ti, há música.'],['O Lutador','Cada bola dividida tem o teu nome.'],['O Polivalente','Defesa, meio-campo ou baliza: onde for preciso.'],['O Fiel','Faça chuva ou faça sol, a quinta é sagrada.'],['O Pulmão','Correste por dois, às vezes por três.'],['O Artista','Fintas a mais? Nunca são demais.'],['O Motor','Sem ti a equipa não arranca.'],['O Estratega','Pensas o jogo dois passes à frente.'],['O Coração','Dás tudo, mesmo quando o placard não ajuda.'],['O Bombeiro','Apagas fogos na defesa como ninguém.'],['O Furacão','Quando arrancas, ninguém te apanha.'],['O Cerebral','Pouco barulho, muita cabeça.'],['O Ponta-de-lança','Cheiras a baliza a quilómetros.']];
    const resto=Object.keys(tot).filter(n=>!dado[n]).sort((a,b)=>a.localeCompare(b,'pt'));let hp=0;for(const ch of String(Y))hp=hp*31+ch.charCodeAt(0);
    const livres=POOL.filter(([t])=>!usado.has(t));resto.forEach((n,k)=>{dado[n]=livres[(k+hp)%livres.length]||POOL[0]});
    WRAP_T[key]=dado}
  return WRAP_T[key][nome]||['O Guerreiro','Sempre lá, quinta após quinta.']}
function wrapData(nome,Y){const G=careerGames().filter(g=>g.data.startsWith(Y+'-'));
  const c=career(nome,G);if(!c.J)return null;
  const tot={};for(const g of G)for(const n of [...g.a,...g.b])if(n!==SUB)tot[n]=(tot[n]||0)+1;
  const rankJ=1+Object.values(tot).filter(v=>v>c.J).length;
  const mes={};for(const g of G){const k=sideOf(g,nome);if(k&&resOf(g,k)==='V')mes[g.data.slice(5,7)]=(mes[g.data.slice(5,7)]||0)+1}
  const bm=Object.entries(mes).sort((a,b)=>b[1]-a[1])[0];
  const parceiro=Object.entries(c.mates).filter(([n])=>inRoster(n)).sort((a,b)=>b[1].v-a[1].v||b[1].j-a[1].j)[0];
  const carrasco=Object.entries(c.opp).filter(([n,x])=>inRoster(n)&&x.d>0).sort((a,b)=>b[1].d-a[1].d||a[1].j-b[1].j)[0];
  const pv=c.V/c.J,atr=G.reduce((s,g)=>s+(g.atr.includes(nome)?1:0),0);
  /* variação por jogador e ano: cada um recebe frases diferentes */
  let hh=0;for(const ch of nome+Y)hh=(hh*31+ch.charCodeAt(0))>>>0;let uu=0;const pick=L=>L[(hh+(uu++)*11)%L.length];
  const capW=c.capW,E=c.E;
  const titulo=wrapTitulo(nome,Y);
  const frases={
    jogos:rankJ===1?pick(['Ninguém jogou mais. Respeito.','Rei da presença: ninguém jogou mais.']):rankJ<=3?`Pódio da assiduidade: ${rankJ}.º lugar`:pick([`O ${rankJ}.º com mais jogos`,`${rankJ}.º no ranking da presença`,`Lugar ${rankJ} entre os mais presentes`]),
    parceiroT:pick(['Parceiro do ano','A tua alma gémea em campo','Dupla de ouro']),
    parceiro:pick(['Química de dupla sertaneja.','Se fosse casamento, já iam nas bodas.','Juntos são mais perigosos do que um penálti aos 90.','Dupla de respeito, pergunta ao resto do plantel.']),
    carrascoT:pick(['O teu carrasco','O pesadelo do ano','O teu calcanhar de Aquiles']),
    carrasco:pick(['Talvez esteja na altura de lhe pagar um jantar.','Admite: já sonhaste com ele.','Para 2027: calhar sempre na equipa dele.','Há rivalidades que fazem história. Esta é uma.']),
    mesT:pick(['Mês mais forte','O teu mês de ouro','Quando estiveste on fire']),
    mes:pick(['Estavas noutro nível.','Até os passes falhados saíam bem.','Alguém devia ter gravado.','O mês em que pediste para jogar mais vezes.'])};
  return {Y,nome,c,rankJ,nJog:Object.keys(tot).length,total:G.length,bm,parceiro,carrasco,atr,titulo,frases}}
async function imgWrapped(w){const W=1080,H=1920,[c,x]=await cvStart(W,H);
  const g=x.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,CV.red);g.addColorStop(.6,CV.red2);g.addColorStop(1,'#2a0608');x.fillStyle=g;x.fillRect(0,0,W,H);
  /* linhas do campo, discretas */
  x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=6;x.beginPath();x.arc(W/2,H/2,250,0,7);x.stroke();x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.strokeRect(W/2-300,H-254,600,260);
  const lg=await cvLogo();if(lg)x.drawImage(lg,80,90,120,120);
  x.fillStyle='#f3d9a4';x.font=`600 34px ${BODY}`;x.fillText('FUTEBOLADAS FC',225,140);x.fillStyle='#fff';x.font=`700 34px ${BODY}`;x.fillText('O meu '+w.Y,225,186);
  x.fillStyle=CV.gold;x.font=`78px ${DISP}`;cvFit(x,w.nome.toUpperCase(),W-160,78,DISP);x.fillText(w.nome.toUpperCase(),80,330);
  x.fillStyle='#fff';x.font=`300px ${DISP}`;x.fillText(w.c.J,70,640);const jw=x.measureText(String(w.c.J)).width;
  x.font=`64px ${DISP}`;x.fillText('JOGOS',90+jw,560);x.font=`500 32px ${BODY}`;x.fillStyle='#f3d9a4';cvFit(x,w.frases.jogos,W-130-jw,32,BODY,'500');x.fillText(w.frases.jogos,92+jw,612);
  const box=(X,Y,v,l,col)=>{cvRound(x,X,Y,290,190,28);x.fillStyle='rgba(255,255,255,.1)';x.fill();x.fillStyle=col||'#fff';x.font=`96px ${DISP}`;x.textAlign='center';x.fillText(v,X+145,Y+118);x.fillStyle='#f3d9a4';x.font=`600 28px ${BODY}`;x.fillText(l,X+145,Y+164);x.textAlign='left'};
  box(80,700,w.c.V,'vitórias','#9be3b6');box(395,700,w.c.E,'empates');box(710,700,w.c.D,'derrotas','#ffb3b3');
  box(80,920,pct(w.c.V/w.c.J),'de vitórias',CV.gold);box(395,920,w.c.bestW,'vitórias seguidas');w.c.mvp?box(710,920,w.c.mvp,w.c.mvp===1?'vez MVP':'vezes MVP',CV.gold):box(710,920,w.c.capW,'vitórias capitão');
  let y=1200;const linha=(ic,t,v,sub)=>{x.font=`48px ${BODY}`;x.fillStyle='#fff';x.fillText(ic,80,y);x.fillStyle='#f3d9a4';x.font=`600 28px ${BODY}`;x.fillText(t,160,y-24);x.fillStyle='#fff';cvFit(x,v,W-260,40,BODY,'700');x.fillText(v,160,y+20);x.fillStyle='rgba(255,255,255,.7)';x.font=`italic 500 26px ${BODY}`;cvFit(x,sub,W-260,26,BODY,'italic 500');x.fillText(sub,160,y+58);y+=140};
  if(w.parceiro)linha('🤝',w.frases.parceiroT,w.parceiro[0]+' · '+w.parceiro[1].v+' vitórias juntos',w.frases.parceiro);
  if(w.carrasco)linha('😤',w.frases.carrascoT,w.carrasco[0]+' · '+w.carrasco[1].d+' derrotas contra',w.frases.carrasco);
  if(w.bm)linha('⭐',w.frases.mesT,MES[+w.bm[0]-1]+' · '+w.bm[1]+' vitória'+(w.bm[1]>1?'s':''),w.frases.mes);
  cvRound(x,80,1640,W-160,180,32);x.fillStyle=CV.gold;x.fill();x.fillStyle='#2a1a00';x.font=`70px ${DISP}`;x.fillText(w.titulo[0].toUpperCase(),120,1730);cvFit(x,w.titulo[1],W-240,30,BODY,'600');x.fillText(w.titulo[1],122,1782);
  x.fillStyle='rgba(255,255,255,.6)';x.font=`500 26px ${BODY}`;x.textAlign='center';x.fillText(w.total+' jogos em '+w.Y+' · '+w.nJog+' jogadores · #FuteboladasWrapped',W/2,1878);return c}
function renderWrap(){const box=$('wrapA'),Y=wrapYear(),mp=myPlayer(),w=Y&&mp?wrapData(mp,Y):null,nat=natalCardHTML(),hd=natalSub();
  const tag=hd||'O teu ano nas Futeboladas',tit=w?`${esc(mp.split(' ')[0])}, ${w.c.J} jogos em ${Y}`:'Natal nas Futeboladas';
  box.innerHTML=w||nat?`<div class="card wrapc${nat?' natc':''}" style="margin-bottom:14px"><div><span class="tag" style="margin:0;color:#f3d9a4">${tag}</span><p style="margin:2px 0 0;font:400 30px/1.05 Anton,Impact,sans-serif;color:#fff">${tit}</p></div>${nat?`<div class="natb${w&&nat.includes('data-filme')?' natb4':''}" role="group" aria-label="Dezembro nas Futeboladas">${w?`<button class="btn" type="button" id="wrapgo">🎁 ${nat.includes('data-filme')?'Ano':'O meu ano'}</button>`:''}${nat}</div>`:`<button class="btn" type="button" id="wrapgo">🎁 Ver o meu ${Y}</button>`}</div>`:''}
document.addEventListener('click',async e=>{const b=e.target.closest('#wrapgo');if(!b)return;const Y=wrapYear(),w=wrapData(myPlayer(),Y);if(!w)return;b.disabled=true;
  const cv=await imgWrapped(w);b.disabled=false;
  const el=document.createElement('div');el.className='sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','O meu '+Y);
  el.innerHTML=`<div class="pcard" style="max-height:calc(100dvh - 32px);overflow-y:auto;text-align:center;padding:16px"><button class="pc-x" type="button" data-wx aria-label="Fechar">✕</button><img src="${cv.toDataURL('image/png')}" alt="O meu ${Y} nas Futeboladas: ${w.c.J} jogos, ${w.c.V} vitórias" style="width:100%;max-width:320px;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.35)"><button class="btn shb ig" aria-label="Partilhar no Instagram" title="Partilhar no Instagram" type="button" data-wsh style="margin-top:14px"><svg class="shi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.5V3.5M7.5 7.5 12 3l4.5 4.5M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7.5A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><p class="tag" style="margin:8px 0 0">Escolhe Instagram e depois “Story”. No computador, a imagem é guardada.</p></div>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';
  el.addEventListener('click',async ev=>{if(ev.target===el||ev.target.closest('[data-wx]')){el.remove();document.body.style.overflow='';return}
    if(ev.target.closest('[data-wsh]'))await partilharImg(cv,'futeboladas-wrapped-'+Y+'.png','Futeboladas Wrapped '+Y+' ⚽ #FuteboladasWrapped')})});
/* ---------- Natal nas Futeboladas (só em dezembro, como o Wrapped): Amigo secreto (revelado a 24 dez, 21h00) e Gala (31 dez, 21h00).
   As escolhas ficam no documento privado de cada um (mvpvotos/<conta>, chave natal.<ano>); os resultados chegam por natal_resultados() */
const NAT_P=[['luvas','🧤','Luvas de guarda-redes','Para ver se, finalmente, agarras alguma.'],['gps','🧭','GPS','Para chegares ao campo antes do apito inicial.'],['despertador','⏰','Despertador','Quinta às 21h00. Não às 21h07.'],['mira','🎯','Mira telescópica','Para os remates irem à baliza e não ao parque de estacionamento.'],['pulmao','🫁','Pulmão suplente','Para a segunda parte não ser a passo.'],['manual','📘','Manual «Passar a bola»','Capítulo 1: há colegas à tua volta.'],['gelo','🧊','Saco de gelo','Para as queixas de sexta de manhã.'],['pernas','🦵','Pernas novas','As de 2026 já pediam revisão.'],['var','📺','VAR portátil','Para acabar de vez com o “foi falta!”.'],['oculos','🕶️','Óculos','Para veres o colega que estava sozinho.'],['trevo','🍀','Trevo de quatro folhas','Talento já tens. Faltava a sorte.'],['microfone','🎤','Microfone','Já que dás tantas instruções em campo.'],['coletes','🦺','Coletes lavados','Um luxo que nem todos conhecem.'],['botas','👟','Botas com piloto automático','Elas sabem o caminho para a baliza.'],['cachecol','🧣','Cachecol e gorro','Para não haver desculpas nas quintas de frio.'],['taca','🏆','Taça de plástico','Para ires treinando a celebração. Nunca se sabe.']];
const NAT_C=[['bancada','🚀','Remate para a bancada','O remate que ainda anda em órbita.'],['mergulho','🎭','Óscar do mergulho','Caiu com estilo e pediu falta.'],['mister','🗣️','Treinador de bancada','Dá mais instruções do que toques na bola.'],['finta','🌀','Finta sem destino','Fintou três e perdeu a bola no quarto.'],['muralha','🧱','Muralha de Palmeira','Por ali não passava ninguém.'],['desculpa','🤕','Desculpa do ano','A bola, o piso, as botas… nunca é culpa dele.'],['golo','⚽','Golo do ano','Ainda hoje se fala dele no grupo.'],['fairplay','😇','Fair-play do ano','Joga duro, mas sempre a sorrir.']];
const NAT_CARVAO=['carvao','🪨','Carvão','Portaste-te tão bem que ninguém se lembrou de ti. Ou tão mal. Serve para aquecer antes do jogo.'];
const natPr=id=>NAT_P.find(p=>p[0]===id);
/* ano da brincadeira: dezembro desse ano; até 6 de janeiro ainda se veem os resultados */
const natalYear=()=>{const d=new Date(),m=d.getMonth();return m===11?d.getFullYear():m===0&&d.getDate()<=6?d.getFullYear()-1:null};
/* Lisboa em dezembro está em UTC+0 */
const natT=Y=>({tp:Date.UTC(Y,11,24,21),tg:Date.UTC(Y,11,31,21)});
let natRes=null,natResS='',natDraft=null,natGDraft=null;
const natMine=Y=>(((mvpvotos[me.id]||{}).natal||{})[Y])||{};
const natCands=()=>roster.filter(r=>r.ativo!==false&&r.nome!==myPlayer()).map(r=>r.nome).sort((a,b)=>a.localeCompare(b,'pt'));
const natSeen=k=>{try{return localStorage.getItem('natVisto'+k)==='1'}catch(x){return false}};
const natSetSeen=k=>{try{localStorage.setItem('natVisto'+k,'1')}catch(x){}};
function natDias(t){const d=Math.ceil((t-Date.now())/864e5);return d<=1?(t-Date.now()<36e5*12?'hoje às 21h00':'amanhã às 21h00'):'daqui a '+d+' dias'}
function natalCardHTML(){const Y=natalYear(),mp=myPlayer();if(!Y||!mp)return'';const {tp,tg}=natT(Y),now=Date.now(),m=natMine(Y);
  const dP=now<tp?!(m.prendas||[]).length:!natSeen('p'+Y),dG=now<tg?!Object.keys(m.gala||{}).length:!natSeen('g'+Y);
  return `<button class="btn" type="button" data-natal="p">🎅 Prendas${dP?'<i class="natdot" aria-label="por ver"></i>':''}</button><button class="btn" type="button" data-natal="g">🏆 Gala${dG?'<i class="natdot" aria-label="por ver"></i>':''}</button>${now>=tg?`<button class="btn" type="button" data-filme>🎬 Filme${natSeen('f'+Y)?'':'<i class="natdot" aria-label="por ver"></i>'}</button>`:''}`}
function natalSub(){const Y=natalYear();if(!Y||!myPlayer())return'';const {tp,tg}=natT(Y),now=Date.now();
  return now<tp?'🎄 Prendas abrem a 24 dez, 21h00':now<tg?'🎄 Prendas abertas · Gala a 31 dez':'🎄 Prendas e Gala já reveladas'}
/* ---- folhas (sheet) ---- */
function natSheet(html,label){const el=document.createElement('div');el.className='sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
  el.innerHTML=`<div class="pcard natp"><button class="pc-x" type="button" data-wx aria-label="Fechar">✕</button><div class="natbody">${html}</div></div>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';
  el.addEventListener('click',ev=>{if(ev.target===el||ev.target.closest('[data-wx]')){el.remove();document.body.style.overflow='';renderWrap()}});return el}
const natShareBtn=k=>`<button class="btn shb ig" aria-label="Partilhar" title="Partilhar" type="button" data-natsh="${k}"><svg class="shi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.5V3.5M7.5 7.5 12 3l4.5 4.5M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7.5A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
const natOpts=(L,sel,ph)=>`<option value="">${ph}</option>`+L.map(([v,t])=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(t)}</option>`).join('');
function natPrendasHTML(){const Y=natalYear(),{tp}=natT(Y),now=Date.now(),mp=myPlayer(),R=natRes&&natRes.y===Y?natRes:null;
  if(now<tp){if(!natDraft)natDraft=[0,1,2].map(i=>({...((natMine(Y).prendas||[])[i]||{para:'',p:''})}));
    const C=natCands().map(n=>[n,n]),P=NAT_P.map(([id,e,n])=>[id,e+' '+n]),n=R?R.nPrendas:null;
    return `<div class="nat-hd">🎅</div><h2>Amigo secreto</h2><p class="nat-tx">Oferece até 3 prendas a quem quiseres. Fica tudo em segredo até <b>24 de dezembro às 21h00</b>, a hora a que estaríamos em campo. Aí cada um abre as suas e descobre quem as ofereceu.</p>
    <p class="nat-cd">Abertura ${natDias(tp)}${n!=null?` · <b>${n}</b> ${n===1?'jogador já embrulhou':'jogadores já embrulharam'} prendas`:''}</p>
    ${natDraft.map((d,i)=>{const pr=natPr(d.p);return `<div class="nat-slot"><span class="nat-n">${pr?pr[1]:'🎁'}</span><div><select data-npara="${i}" aria-label="Prenda ${i+1}: para quem?">${natOpts(C,d.para,'Para quem?')}</select><select data-nprenda="${i}" aria-label="Prenda ${i+1}: que prenda?">${natOpts(P,d.p,'Que prenda?')}</select>${pr?`<small>«${esc(pr[3])}»</small>`:''}</div></div>`}).join('')}
    <button class="btn pri nat-go" type="button" data-natsave="p">🎁 Embrulhar prendas</button><p class="tag nat-ft">Podes mudar até à abertura. Ninguém vê as tuas escolhas antes disso.</p>`}
  if(!R||!R.prendas)return `<div class="nat-hd">🎅</div><h2>A abrir as prendas…</h2><p class="nat-tx">Um momento, o Pai Natal está a estacionar o trenó.</p>`;
  natSetSeen('p'+Y);
  const minhas=R.prendas.filter(x=>x.para===mp),cnt={},cntP={};for(const x of R.prendas){cnt[x.para]=(cnt[x.para]||0)+1;cntP[x.p]=(cntP[x.p]||0)+1}
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt')),topP=Object.entries(cntP).sort((a,b)=>b[1]-a[1])[0];
  const gift=(pr,de)=>`<div class="nat-gift"><span class="e">${pr[1]}</span><div><b>${esc(pr[2])}</b><i>«${esc(pr[3])}»</i>${de?`<small>Oferta de ${esc(shortName(de))}</small>`:''}</div></div>`;
  const mx=top.length?top[0][1]:0,mimados=top.filter(t=>t[1]===mx).map(t=>shortName(t[0]));
  return `<div class="nat-hd">🎄</div><h2>O Pai Natal passou por Palmeira</h2><p class="nat-tx">${minhas.length?`Recebeste <b>${minhas.length} prenda${minhas.length>1?'s':''}</b>. Abre com cuidado.`:'Este ano o saco veio vazio para ti…'}</p>
  ${minhas.length?minhas.map(x=>gift(natPr(x.p)||NAT_CARVAO,x.de)).join(''):gift(NAT_CARVAO,'')}
  <div class="nat-sh">${natShareBtn('p')}</div>
  ${R.prendas.length?`<h3 class="nat-h3">A árvore do grupo</h3><div class="nat-tiles"><div><span>Mais mimado${mimados.length>1?'s':''}</span><b>${esc(mimados.join(' e '))}</b><small>${mx} prenda${mx>1?'s':''}</small></div><div><span>Prenda do ano</span><b>${natPr(topP[0])[1]} ${esc(natPr(topP[0])[2])}</b><small>oferecida ${topP[1]} ${topP[1]>1?'vezes':'vez'}</small></div></div>
  <details class="nat-all"><summary>Todas as prendas (${R.prendas.length})</summary>${R.prendas.map(x=>{const pr=natPr(x.p)||NAT_CARVAO;return `<div><span>${pr[1]}</span><span><b>${esc(shortName(x.para))}</b> recebeu ${esc(pr[2])}</span><small>de ${esc(shortName(x.de))}</small></div>`}).join('')}</details>`:''}`}
function natGalaRes(R){const by={};for(const x of R.gala||[])(by[x.cat]=by[x.cat]||[]).push(x);
  return NAT_C.map(c=>{const L=(by[c[0]]||[]).sort((a,b)=>b.v-a.v||a.nome.localeCompare(b.nome,'pt')),mx=L.length?L[0].v:0;return {c,win:L.filter(x=>x.v===mx).map(x=>x.nome),v:mx,rest:L.filter(x=>x.v<mx).slice(0,2)}})}
function natGalaHTML(){const Y=natalYear(),{tg}=natT(Y),now=Date.now(),mp=myPlayer(),R=natRes&&natRes.y===Y?natRes:null;
  if(now<tg){if(!natGDraft)natGDraft={...(natMine(Y).gala||{})};const C=natCands().map(n=>[n,n]),n=R?R.nGala:null;
    return `<div class="nat-hd">🏆</div><h2>Gala Futeboladas ${Y}</h2><p class="nat-tx">Vota em quem merece cada prémio (não vale votar em ti). Os vencedores sobem ao palco a <b>31 de dezembro às 21h00</b>. O voto é secreto: só se sabem os totais.</p>
    <p class="nat-cd">Gala ${natDias(tg)}${n!=null?` · <b>${n}</b> ${n===1?'jogador já votou':'jogadores já votaram'}`:''}</p>
    ${NAT_C.map(([id,e,nome,d])=>`<div class="nat-slot"><span class="nat-n">${e}</span><div><b>${esc(nome)}</b><small>${esc(d)}</small><select data-ngala="${id}" aria-label="${esc(nome)}">${natOpts(C,natGDraft[id]||'','Escolher…')}</select></div></div>`).join('')}
    <button class="btn pri nat-go" type="button" data-natsave="g">🗳️ Guardar votos</button><p class="tag nat-ft">Não precisas de votar em todas. Podes mudar até à Gala.</p>`}
  if(!R||!R.gala)return `<div class="nat-hd">🏆</div><h2>A preparar o palco…</h2><p class="nat-tx">Um momento, estão a ligar os holofotes.</p>`;
  natSetSeen('g'+Y);const G=natGalaRes(R),meus=G.filter(g=>g.win.includes(mp));
  return `<div class="nat-hd">🏆</div><h2>Gala Futeboladas ${Y}</h2><p class="nat-tx">${meus.length?`Parabéns! Levaste <b>${meus.map(g=>esc(g.c[2])).join('</b> e <b>')}</b>. Discurso preparado?`:'E os vencedores são…'}</p>
  ${G.map(g=>`<div class="nat-slot nat-win${g.win.includes(mp)?' me':''}"><span class="nat-n">${g.c[1]}</span><div><small class="k">${esc(g.c[2])}</small><b>${g.win.length?esc(g.win.map(shortName).join(' e ')):'Sem votos'}</b>${g.win.length?`<small>${g.v} voto${g.v>1?'s':''}${g.rest.length?' · depois: '+g.rest.map(x=>esc(shortName(x.nome))+' ('+x.v+')').join(', '):''}</small>`:''}</div></div>`).join('')}
  <div class="nat-sh">${natShareBtn('g')}</div>
  <button class="btn pri nat-go" type="button" data-filme>🎬 Ver o filme da época</button>${me.owner?`<button class="btn nat-go" type="button" data-filmegera>🎞️ Gerar os vídeos para partilhar</button><p class="tag nat-ft">Só o admin vê isto. Faz uma vez, num computador (Chrome ou Edge), depois da Gala: cria os 5 vídeos com os resultados e guarda-os no servidor.</p>`:''}`}
function natOpen(k){const el=natSheet(k==='p'?natPrendasHTML():natGalaHTML(),k==='p'?'Amigo secreto':'Gala');el.dataset.nat=k;syncPrivados(true)}
function natRerender(){const el=document.querySelector('.sheet[data-nat]');if(!el)return;const b=el.querySelector('.natbody'),st=el.querySelector('.pcard').scrollTop;b.innerHTML=el.dataset.nat==='p'?natPrendasHTML():natGalaHTML();el.querySelector('.pcard').scrollTop=st}
/* ---------- «O filme da época» (Prendas + Gala): 5 filmes; cada jogador vê sempre o mesmo, sorteado pela conta.
   Ver: desenhado ao vivo (reel.js). Partilhar: MP4 já feito (H.264/AAC) que o admin gera uma vez, num computador, depois da Gala,
   e fica no Supabase Storage (bucket «filmes», <ano>/<n>.mp4; ver supabase/filmes.sql). ---------- */
const FILME_CR={bancada:'A bola ainda não aterrou. Suspeita-se que esteja em Espanha.',mergulho:'Cai com estilo e levanta-se com a falta marcada.',mister:'Dá mais instruções do que toques na bola.',finta:'Fintou três. Perdeu a bola no quarto.',muralha:'Por ali não passava ninguém. Às vezes nem os colegas.',desculpa:'A bola, o piso, as botas, a lua. Nunca é culpa sua.',golo:'Ainda hoje se fala dele no grupo. Sobretudo quem o marcou.',fairplay:'Joga duro, mas sempre a sorrir.'};
const filmeHash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
/* qual dos 5 filmes: cada jogador tem um sorteado pela conta (fixo ao reentrar). Só o admin escolhe qual quer ver e partilhar
   (fica guardado neste aparelho, filmeAdm.<ano>); não muda o dos jogadores */
const filmeAdm=Y=>{let e=0;try{e=+localStorage.getItem('filmeAdm.'+Y)||0}catch(x){}return me.owner&&e>=1&&e<=5?e:0};
const filmeQual=Y=>filmeAdm(Y)||1+filmeHash((me.id||myPlayer()||'')+':'+Y)%5;
function filmeRng(seed){let s=seed>>>0||1;return()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296}
function filmeMistura(L,r){const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const filmeEnche=(L,n)=>{if(!L.length)return L;const o=[];for(let i=0;o.length<n;i++)o.push(L[i%L.length]);return o};
function filmeImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
/* grupo=true: versão igual para todos (a dos MP4 partilhados); senão começa pelas prendas do próprio */
async function filmeDados(Y,grupo){const R=natRes,mp=grupo?null:myPlayer(),rnd=filmeRng(filmeHash(grupo?'grupo'+Y:'d'+(me.id||mp)+Y));
  const pr=x=>{const p=natPr(x.p)||NAT_CARVAO;return {de:shortName(x.de),para:shortName(x.para),e:p[1],n:p[2],m:p[3]}};
  const L=(R.prendas||[]),minhas=mp?L.filter(x=>x.para===mp):[],outras=filmeMistura(L.filter(x=>x.para!==mp),rnd);
  let gifts=[...minhas.slice(0,2),...outras].slice(0,6).map(pr);
  if(!gifts.length)gifts=[{de:'Pai Natal',para:'todos',e:NAT_CARVAO[1],n:NAT_CARVAO[2],m:NAT_CARVAO[3]}];
  gifts=filmeEnche(gifts,6);
  const gala=natGalaRes(R).map(g=>({k:g.c[0],e:g.c[1],c:g.c[2],w:g.win.length?g.win.map(shortName).join(' e '):'Sem votos',v:g.v,o:g.rest.map(x=>[shortName(x.nome),x.v]),cr:FILME_CR[g.c[0]]||g.c[3]}));
  const vot=filmeMistura(gala.filter(g=>g.v>0),rnd),base=vot.length?vot:gala;
  const G=careerGames().filter(g=>g.data.startsWith(Y+'-')),nomes=new Set(),mv={};
  for(const g of G){for(const n of [...g.a,...g.b])if(n&&n!==SUB&&n!==OUT&&!/^Substituto/.test(n))nomes.add(n);for(const n of g.mvp||[])mv[n]=(mv[n]||0)+1}
  let col=0,scol=0,emp=0;for(const g of G){if(g.r==='E'){emp++;continue}const cg=g.id?(games.find(x=>x.id===g.id)||{}).coletes:null;if(cg!=='a'&&cg!=='b')continue;const ganhou=g.r==='V'?'a':'b';if(ganhou===cg)col++;else scol++}
  const top=Object.entries(mv).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt'))[0];
  return {Y,gifts,gala,reveals5:filmeEnche(base,5).slice(0,5),reveals2:filmeEnche(base,2).slice(0,2),
    stats:{quintas:G.length,jog:nomes.size,col,scol,emp,mvp:top?shortName(top[0]):'',mvpN:top?top[1]:0},
    logo:await filmeImg(document.querySelector('.brand img').src),campo:await filmeImg('assets/campo.jpg')}}
let filmeJS=null;
const filmeLoad=()=>filmeJS||(filmeJS=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='reel.js?v='+(typeof BUILD!=='undefined'?BUILD:'');s.onload=ok;s.onerror=()=>{filmeJS=null;ko()};document.head.appendChild(s)}));
const filmeCaminho=(Y,v)=>Y+'/'+v+'.mp4';
async function filmeBaixa(Y,v){const r=await window.SB.storage.from('filmes').download(filmeCaminho(Y,v));if(r.error||!r.data||!r.data.size)throw r.error||new Error('vazio');return r.data}
function filmeEcra(label,botoes){const el=document.createElement('div');el.id='filme';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
  el.innerHTML=`<canvas width="1080" height="1920"></canvas><button class="fx" type="button" aria-label="Fechar">✕</button><p class="fmsg" role="status" hidden></p><div class="fb">${botoes}</div>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';return el}
async function filmeOpen(){const Y=natalYear();if(!Y||!natRes||!natRes.gala){note('O filme sai a 31 de dezembro, depois da Gala.');return}
  natSetSeen('f'+Y);if(document.getElementById('filme'))return;
  const el=filmeEcra('O filme da época',`<button type="button" data-f="rep">↻ Repetir</button><button type="button" class="pri" data-f="sh">📤 Partilhar vídeo</button>`);
  const cv=el.querySelector('canvas'),au=new Audio(),v=filmeQual(Y);
  if(me.owner){const k=document.createElement('div');k.className='fesc';k.innerHTML=`<span>Filme</span>${[1,2,3,4,5].map(n=>`<button type="button" data-fesc="${n}" class="${n===v?'on':''}" aria-pressed="${n===v}" aria-label="Filme ${n}">${n}</button>`).join('')}`;el.appendChild(k);
    k.onclick=e=>{const b=e.target.closest('[data-fesc]');if(!b||+b.dataset.fesc===v)return;try{localStorage.setItem('filmeAdm.'+Y,b.dataset.fesc)}catch(x){}fecha();filmeOpen()}}au.preload='auto';au.src='assets/reel/'+v+'.aac';
  au.play().then(()=>{au.pause();au.currentTime=0}).catch(()=>{}); /* desbloqueia o som no iPhone enquanto ainda há toque */
  let film,stop=null,t0=0,fechado=false,mp4=null,erro=false,espera=false;
  /* o MP4 descarrega já em fundo: a partilha tem de abrir logo no toque, senão o iPhone recusa */
  const prep=filmeBaixa(Y,v).then(b=>{mp4=b;if(espera&&!fechado){espera=false;bSh.disabled=false;bSh.textContent='📤 Enviar vídeo'}}).catch(()=>{erro=true;if(espera&&!fechado){espera=false;bSh.disabled=false;bSh.textContent='📤 Partilhar vídeo';filmeSemVideo()}});
  const fecha=()=>{fechado=true;if(stop)stop();au.pause();el.remove();document.body.style.overflow='';renderWrap()};
  el.querySelector('.fx').onclick=fecha;
  const clock=()=>au.paused||!au.duration?(performance.now()-t0)/1000:au.currentTime;
  const toca=()=>{if(stop)stop();au.currentTime=0;t0=performance.now();au.play().catch(()=>{});stop=Reel.run(film,cv,clock,()=>au.pause())};
  const bRep=el.querySelector('[data-f=rep]'),bSh=el.querySelector('[data-f=sh]');
  try{await filmeLoad();film=await Reel.build(v,await filmeDados(Y))}catch(x){note('Não foi possível abrir o filme.');fecha();return}
  if(fechado)return;toca();
  bRep.onclick=()=>toca();
  bSh.onclick=()=>{if(mp4)return filmePartilha(mp4,Y);if(erro)return filmeSemVideo();espera=true;bSh.disabled=true;bSh.textContent='A preparar o vídeo…'};
  void prep}
const filmeMsg=t=>{const m=document.querySelector('#filme .fmsg');if(!m)return note(t);m.textContent=t;m.hidden=!t};
const filmeSemVideo=()=>filmeMsg('O vídeo para partilhar ainda não está pronto. O administrador gera-o depois da Gala. Tenta mais logo.');
async function filmePartilha(blob,Y){const f=new File([blob],'futeboladas-filme-'+Y+'.mp4',{type:'video/mp4'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:'O filme da época das Futeboladas 🎬 #FuteboladasNatal'})}catch(x){}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);filmeMsg('Vídeo guardado. Partilha-o no Instagram ou no WhatsApp.')}
/* ---- admin: gera os 5 MP4 (H.264 + AAC) no browser e guarda-os no servidor. Precisa de Chrome/Edge (ou Safari 17+) num computador ---- */
function filmeAdts(buf){const u=new Uint8Array(buf),fr=[];let i=0;
  while(i+7<=u.length&&u[i]===0xFF&&(u[i+1]&0xF0)===0xF0){const hl=(u[i+1]&1)?7:9,len=((u[i+3]&3)<<11)|(u[i+4]<<3)|(u[i+5]>>5);if(len<hl)break;fr.push(u.slice(i+hl,i+len));i+=len}
  const prof=(u[2]>>6)+1,sfi=(u[2]>>2)&15,ch=((u[2]&1)<<2)|(u[3]>>6);
  return {fr,sr:[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000][sfi],ch,asc:new Uint8Array([(prof<<3)|(sfi>>1),((sfi&1)<<7)|(ch<<3)])}}
/* codec H.264 que este browser consegue gravar num MP4. Não basta dizer que suporta: grava 1 imagem de teste e confirma que
   o codificador entrega a configuração (decoderConfig com description), que o mp4-muxer precisa. O Firefox não a entrega. */
async function filmeCodecOk(codec){try{let cfg=null,err=null;const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;cv.getContext('2d').fillRect(0,0,8,8);
  const enc=new VideoEncoder({output:(c,m)=>{if(m&&m.decoderConfig)cfg=m.decoderConfig},error:e=>err=e});
  enc.configure({codec,width:1080,height:1920,bitrate:4e6,framerate:30,avc:{format:'avc'}});
  const f=new VideoFrame(cv,{timestamp:0,duration:33333});enc.encode(f,{keyFrame:true});f.close();await enc.flush();enc.close();
  return !err&&!!cfg&&!!cfg.description}catch(x){return false}}
async function filmeCodec(){if(!window.VideoEncoder||!window.VideoFrame)return null;for(const c of ['avc1.640028','avc1.4d0028','avc1.42002a'])try{if((await VideoEncoder.isConfigSupported({codec:c,width:1080,height:1920,bitrate:4e6,framerate:30})).supported&&await filmeCodecOk(c))return c}catch(x){}return null}
async function filmeGerar(){const Y=natalYear();if(!Y||!me.owner||!natRes||!natRes.gala)return;if(document.getElementById('filme'))return;
  const codec=await filmeCodec();if(!codec){note('Este browser não consegue gerar os vídeos. Usa o Chrome ou o Edge num computador.');return}
  const el=filmeEcra('Gerar vídeos',`<button type="button" class="pri" disabled data-f="st">A preparar…</button>`),cv=el.querySelector('canvas'),x=cv.getContext('2d'),st=el.querySelector('[data-f=st]');
  let fechado=false;el.querySelector('.fx').onclick=()=>{fechado=true;el.remove();document.body.style.overflow='';renderWrap()};
  try{await filmeLoad();const {Muxer,ArrayBufferTarget}=await import(new URL('assets/vendor/mp4-muxer.mjs',document.baseURI).href);const D=await filmeDados(Y,true),FPS=30;
    for(let v=1;v<=5&&!fechado;v++){const film=await Reel.build(v,D),N=Math.round(film.T*FPS);
      const A=filmeAdts(await (await fetch('assets/reel/'+v+'.aac')).arrayBuffer());
      const target=new ArrayBufferTarget(),mux=new Muxer({target,video:{codec:'avc',width:1080,height:1920,frameRate:FPS},audio:{codec:'aac',numberOfChannels:A.ch,sampleRate:A.sr},fastStart:'in-memory'});
      let falha=null;const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>falha=e});
      enc.configure({codec,width:1080,height:1920,bitrate:4e6,framerate:FPS,avc:{format:'avc'}});
      for(let i=0;i<N;i++){if(fechado||falha)break;x.setTransform(2,0,0,2,0,0);film.frame(x,i/FPS);
        const f=new VideoFrame(cv,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:i%(FPS*2)===0});f.close();
        if(i%15===0){st.textContent=`A gerar o vídeo ${v} de 5 · ${Math.round(i/N*100)}%`;await new Promise(r=>requestAnimationFrame(r))}
        while(enc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,5))}
      if(fechado)return;await enc.flush();if(falha)throw falha;
      const d=1e6*1024/A.sr;A.fr.forEach((c,k)=>{if(k*d<film.T*1e6)mux.addAudioChunkRaw(c,'key',k*d,d,k?undefined:{decoderConfig:{codec:'mp4a.40.2',sampleRate:A.sr,numberOfChannels:A.ch,description:A.asc}})});
      mux.finalize();st.textContent=`A enviar o vídeo ${v} de 5…`;
      const r=await window.SB.storage.from('filmes').upload(filmeCaminho(Y,v),new Blob([target.buffer],{type:'video/mp4'}),{upsert:true,contentType:'video/mp4',cacheControl:'300'});
      if(r.error)throw r.error}
    if(!fechado){st.textContent='✓ Os 5 vídeos estão prontos';filmeMsg('Vídeos gerados e guardados. Já todos podem partilhar o filme.')}}
  catch(e){console.warn(e);if(!fechado){st.textContent='Falhou';filmeMsg('Não foi possível gerar os vídeos: '+(e&&e.message||e))}}}
document.addEventListener('click',e=>{if(e.target.closest('[data-filmegera]')){document.querySelector('.sheet[data-nat]')?.remove();document.body.style.overflow='';filmeGerar();return}
  if(e.target.closest('[data-filme]')){document.querySelector('.sheet[data-nat]')?.remove();document.body.style.overflow='';filmeOpen()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-natal]');if(!b)return;natDraft=null;natGDraft=null;natOpen(b.dataset.natal)});
document.addEventListener('change',e=>{const s=e.target;if(!s.closest||!s.closest('.sheet[data-nat]'))return;
  if(s.dataset.npara!=null)natDraft[+s.dataset.npara].para=s.value;else if(s.dataset.nprenda!=null)natDraft[+s.dataset.nprenda].p=s.value;else if(s.dataset.ngala)natGDraft[s.dataset.ngala]=s.value;else return;
  if(s.dataset.nprenda!=null)natRerender()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-natsave]');if(!b)return;const Y=natalYear(),mp=myPlayer();if(!Y||!mp||!me.id)return;const {tp,tg}=natT(Y),k=b.dataset.natsave;
  if(Date.now()>=(k==='p'?tp:tg))return note(k==='p'?'As prendas já foram abertas.':'A Gala já aconteceu.');
  const cur=mvpvotos[me.id]||{},nat={...(cur.natal||{})},y={...(nat[Y]||{})};
  if(k==='p'){const ok=natDraft.filter(d=>d.para&&d.p),meio=natDraft.filter(d=>!!d.para!==!!d.p);if(meio.length)return note('Falta escolher a prenda ou a pessoa numa das linhas.');y.prendas=ok.map(d=>({para:d.para,p:d.p}))}
  else{const g={};for(const [c,n] of Object.entries(natGDraft))if(n&&n!==mp)g[c]=n;y.gala=g}
  nat[Y]=y;b.disabled=true;
  if(await save('mvpvotos/'+me.id,{...cur,jogador:mp,v:cur.v||{},natal:nat})){note(k==='p'?(y.prendas.length?'Prendas embrulhadas! 🎁 Abrem a 24 dez às 21h00.':'Prendas retiradas.'):'Votos guardados! 🏆 A Gala é a 31 dez às 21h00.');b.textContent='✓ Guardado';privT=0;syncPrivados(true);setTimeout(()=>{b.disabled=false;natRerender()},1200)}else b.disabled=false});
/* ---- imagens para partilhar (1080×1920, story) ---- */
function natNeve(x,W,H){let s=7;const r=()=>(s=(s*9301+49297)%233280)/233280;x.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<90;i++){x.beginPath();x.arc(r()*W,r()*H,2+r()*7,0,7);x.fill()}}
async function natFundo(x,W,H,tit,sub){const g=x.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,'#14523a');g.addColorStop(.55,'#0b3626');g.addColorStop(1,'#061d14');x.fillStyle=g;x.fillRect(0,0,W,H);natNeve(x,W,H);
  x.fillStyle=CV.red;x.fillRect(0,0,W,16);x.fillRect(0,H-16,W,16);
  const lg=await cvLogo();if(lg)x.drawImage(lg,80,90,120,120);x.fillStyle='#f3d9a4';x.font=`600 34px ${BODY}`;x.fillText('FUTEBOLADAS FC',225,140);x.fillStyle='#fff';x.font=`700 34px ${BODY}`;x.fillText(sub,225,186);
  x.fillStyle=CV.gold;cvFit(x,tit,W-160,92,DISP);x.fillText(tit,80,340)}
async function imgNatPrendas(Y,nome,L){const W=1080,H=1920,[c,x]=await cvStart(W,H);await natFundo(x,W,H,'O PAI NATAL PASSOU','Natal '+Y);
  x.fillStyle='#fff';const st='E DEIXOU PRENDAS A '+shortName(nome).toUpperCase();cvFit(x,st,W-160,64,DISP);x.fillText(st,80,430);
  const show=L.length?L.slice(0,5):[{p:'carvao',de:''}];let y=500;
  for(const g of show){const pr=natPr(g.p)||NAT_CARVAO;cvRound(x,80,y,W-160,230,32);x.fillStyle='rgba(255,255,255,.1)';x.fill();x.font=`110px ${BODY}`;x.textAlign='center';x.fillStyle='#fff';x.fillText(pr[1],185,y+150);x.textAlign='left';
    x.font=`italic 500 30px ${BODY}`;let nl=1,l='';for(const w of ('«'+pr[3]+'»').split(' ')){const t=l?l+' '+w:w;if(x.measureText(t).width>W-420&&l){nl++;l=w}else l=t}
    const top=y+(230-(46+12+nl*38+(g.de?42:0)))/2;
    x.fillStyle='#fff';cvFit(x,pr[2],W-420,46,BODY,'700');x.fillText(pr[2],290,top+40);
    x.fillStyle='rgba(255,255,255,.8)';x.font=`italic 500 30px ${BODY}`;const yy=cvWrap(x,'«'+pr[3]+'»',290,top+88,W-420,38);
    if(g.de){x.fillStyle=CV.gold;x.font=`700 30px ${BODY}`;x.fillText('Oferta de '+shortName(g.de),290,yy+4)}y+=255}
  if(L.length>5){x.fillStyle='#f3d9a4';x.font=`700 36px ${BODY}`;x.fillText('… e mais '+(L.length-5)+' prenda'+(L.length-5>1?'s':''),80,y+30)}
  x.fillStyle='rgba(255,255,255,.65)';x.font=`500 26px ${BODY}`;x.textAlign='center';x.fillText('Amigo secreto das Futeboladas · #FuteboladasNatal',W/2,1870);return c}
async function imgNatGala(Y,G){const W=1080,H=1920,[c,x]=await cvStart(W,H);await natFundo(x,W,H,'GALA FUTEBOLADAS '+Y,'Os prémios a brincar');
  let y=420;for(const g of G){cvRound(x,80,y,W-160,152,28);x.fillStyle='rgba(255,255,255,.1)';x.fill();
    x.font=`72px ${BODY}`;x.textAlign='center';x.fillStyle='#fff';x.fillText(g.c[1],160,y+102);x.textAlign='left';
    x.fillStyle='#f3d9a4';x.font=`600 28px ${BODY}`;x.fillText(g.c[2].toUpperCase(),240,y+52);
    const w=g.win.length?g.win.map(shortName).join(' e '):'Sem votos';x.fillStyle='#fff';cvFit(x,w,W-480,54,DISP);x.fillText(w,240,y+118);
    if(g.v){x.fillStyle=CV.gold;x.font=`700 30px ${BODY}`;x.textAlign='right';x.fillText(g.v+' voto'+(g.v>1?'s':''),W-110,y+118);x.textAlign='left'}y+=170}
  x.fillStyle='rgba(255,255,255,.65)';x.font=`500 26px ${BODY}`;x.textAlign='center';x.fillText('Gala Futeboladas · #FuteboladasNatal',W/2,1870);return c}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-natsh]');if(!b)return;const Y=natalYear(),R=natRes;if(!Y||!R)return;b.disabled=true;
  try{if(b.dataset.natsh==='p'){const mp=myPlayer();await partilharImg(await imgNatPrendas(Y,mp,(R.prendas||[]).filter(x=>x.para===mp)),'futeboladas-natal-'+Y+'.png','As minhas prendas das Futeboladas 🎅 #FuteboladasNatal')}
    else await partilharImg(await imgNatGala(Y,natGalaRes(R)),'futeboladas-gala-'+Y+'.png','Gala Futeboladas '+Y+' 🏆 #FuteboladasNatal')}finally{b.disabled=false}});
var pctab='epoca';
document.addEventListener('change',e=>{if(e.target.name!=='pctab')return;pctab=e.target.value;for(const d of document.querySelectorAll('#pcbody [data-pt]'))d.classList.toggle('hide',d.dataset.pt!==pctab)});
