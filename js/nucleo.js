/* Futeboladas FC — base: utilitários, papéis, versão nova, novidades, skills, substitutos, equipas que aprendem e navegação */
const $=id=>document.getElementById(id);
const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DIA=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
let curView='classificacao',seasonMeta='';
/* nova versão publicada? recarrega sozinho quando a app volta a ficar visível */
async function checkVersion(){try{const r=await fetch('/version.json?'+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=await r.json();
  if(v.b&&BUILD!=='dev'&&v.b!==BUILD){if(document.visibilityState==='visible'&&!document.querySelector('.sheet:not(.hide)')&&!formOpen)location.reload();else window.__novaVersao=true}}catch(x){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){checkVersion();if(typeof privT!=='undefined')privT=0}});
setInterval(checkVersion,5*60*1000);setTimeout(checkVersion,3000);
const SUB='Substituto',OUT='__outro__',MAXJ=14;
/* nome das equipas: Equipa Coletes / Equipa S/ Coletes; jogos antigos sem coletes: «Equipa do <capitão>» (ou do primeiro jogador da lista) */
const eqRef=(g,k)=>{const L=(g&&g[k])||[];return((g&&g.modo)!=='auto'&&L[0]&&L[0]!==SUB&&L[0]!==OUT?L[0]:L.find(n=>n&&n!==SUB&&n!==OUT))||''};
const eqNome=(col,k,g)=>{if(col)return col===k?'Equipa Coletes':'Equipa S/ Coletes';const r=eqRef(g,k);return r?'Equipa do '+shortName(r):(k==='a'?'Primeira equipa':'Segunda equipa')};
/* o jogo já começou (ou já tem resultado / foi cancelado): acabam as ações de antes do jogo */
const jogoComecou=d=>Date.now()>=gameStart(d)||games.some(g=>g.data===d&&(g.r||g.cancelado));
/* dias sem jogo marcados com antecedência pelo admin: ficam em jogos/ como "não houve jogo", com o motivo.
   Até ao dia não aparecem na lista de Jogos; no Início e na Convocatória dessa semana aparece o aviso com o motivo */
const semJogo=d=>games.find(g=>g.data===d&&g.cancelado&&!g.r);
const semJogoFut=g=>!!g.cancelado&&g.data>today();
function proxJogoReal(d){for(let i=0;i<26&&semJogo(d);i++)d=addD(d,7);return d}
const ICONS={classificacao:'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5',jogos:'M4 5h16v14H4zM4 10h16M9 5v14',convocatoria:'M8 4h8v3H8zM6 6h12v14H6zM9 12l2 2 4-4',equipas:'M8 8a2.5 2.5 0 1 0 0-.1M16 8a2.5 2.5 0 1 0 0-.1M3 19c0-3 2.5-5 5-5s5 2 5 5M11 19c0-3 2.5-5 5-5s5 2 5 5',pagamentos:'M3 7h18v10H3zM3 11h18M7 15h3',jogadores:'M12 8a3 3 0 1 0 0-.1M5 20c0-4 3-6 7-6s7 2 7 6'};
const TABS=[['classificacao','Início','all'],['jogos','Jogos','all'],['convocatoria','Convocatória','all'],['equipas','Equipas','apo'],['pagamentos','Quotas','all'],['jogadores','Jogadores','all']];
const PAPEL={admin:'Administrador',tesoureiro:'Tesoureiro',apontador:'Apontador',jogador:'Jogador'};
/* todas as contas são Jogador; Administrador, Tesoureiro e Apontador são extra, atribuídos pelo admin */
const rolesOf=a=>{if(!a)return[];const r=Array.isArray(a.papeis)?a.papeis:a.papel?[a.papel]:[];return r.includes('jogador')?r:['jogador',...r]};
let roles=[],propostas={};
let db=null,U=null,me={id:null,owner:false},role='anon';
let resumoQ=null,resumoGrav=false;let caixa={},roster=[],acessos={},games=[],conv={},votos={},pags={},pedidos={},campo={};
let emode='auto',caps=null,mvpvotos={},MVP={by:{},win:{}},fCol=null,tDate=null,loaded=false,editId=null,month=null,pmonth=null,cdate=null,teams=null,tIdx=0,tOpts=[],sel=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=x=>Math.round(x*100)+'%';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dobj=d=>new Date(d+'T12:00');
const iso=o=>o.getFullYear()+'-'+String(o.getMonth()+1).padStart(2,'0')+'-'+String(o.getDate()).padStart(2,'0');
const addD=(d,n)=>{const o=dobj(d);o.setDate(o.getDate()+n);return iso(o)};
const fdt=d=>{const[y,m,dd]=d.split('-');return +dd+' '+MES[m-1].slice(0,3).toLowerCase()+' '+y};
const mkey=d=>d.slice(0,7),mname=k=>MES[+k.slice(5)-1]+' '+k.slice(0,4);
const names=n=>n.length?n.length<=2?n.join(' e '):n.slice(0,2).join(', ')+' e mais '+(n.length-2):'—';
const note=t=>$('note').textContent=t||'';
const inRoster=n=>roster.some(r=>r.nome===n);
const isAdm=()=>roles.includes('admin'),isTes=()=>isAdm()||roles.includes('tesoureiro'),isApo=()=>isAdm()||roles.includes('apontador');
let whoOpen=false;
function renderWho(){const mp=myPlayer();
  let sw=$('simwrap');if(!sw){sw=document.createElement('div');sw.id='simwrap';document.body.appendChild(sw)}
  sw.innerHTML=realAdm&&simJog?'<button type="button" id="simoff" class="simbar">👁 A ver como jogador · Voltar</button>':'';
  $('who').innerHTML=me.id?`<button type="button" class="whob" id="whob" aria-haspopup="menu" aria-expanded="${whoOpen}" aria-label="A minha conta">${avatar(mp||'?','av who-av')}<span class="whot"><b>${esc(mp||'Sem jogador associado')}</b>${roleLabel()}</span><span class="whoc">▾</span></button>
  <div class="whom${whoOpen?'':' hide'}" role="menu">${mp?`<button type="button" role="menuitem" data-card="${esc(mp)}">O meu cartão e foto</button>`:''}${realAdm?`<button type="button" role="menuitem" id="whosim">${simJog?'Voltar a ver como administrador':'Ver como jogador'}</button>`:''}<button type="button" role="menuitem" class="out" id="whosair">Terminar sessão</button></div>`:''}
document.addEventListener('click',e=>{
  if(e.target.closest('#whob')){whoOpen=!whoOpen;renderWho();return}
  if(e.target.closest('#whosim')||e.target.closest('#simoff')){setSim(!simJog);return}
  if(e.target.closest('#whosair')){whoOpen=false;window.FB&&FB.sair();return}
  if(whoOpen&&!e.target.closest('.whom')||e.target.closest('.whom [data-card]')){whoOpen=false;renderWho()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&whoOpen){whoOpen=false;renderWho()}});
/* ---------- easter egg: 3 toques no emblema do topo → um "roast" ---------- */
const ROASTS=[
  '{n}, tu não precisas de colete: os adversários já te identificam pelo cheiro a derrota.',
  'Tocaste três vezes no emblema, {n}. É mais toques do que dás na bola num jogo inteiro.',
  '{n}, o teu primeiro toque é tão longo que devia pagar portagem.',
  'O GPS do campo ainda te procura, {n}. Desde o último jogo que não te encontra na posição.',
  '{n}, tens a velocidade de um pagamento por MB WAY em dia de feriado.',
  'Rematas com tanta força como pagas as quotas, {n}: devagar e sempre atrasado.',
  '{n}, se a preguiça fosse modalidade olímpica, chegavas em segundo. Por preguiça.',
  'A bola chora quando sabe que vem para os teus pés, {n}.',
  '{n}, o teu passe mais certeiro este ano foi para o tasco depois do jogo.',
  'Já marcaste um golo esta época, {n}? Na própria baliza não conta.',
  '{n}, tu não defendes: acompanhas o avançado até à baliza para lhe dar os parabéns.',
  'O capitão escolheu-te em último e ainda pediu desconto, {n}.',
  '{n}, és o único jogador que fica cansado no aquecimento.',
  'Os teus cruzamentos têm mais efeito nos carros do parque do que na área, {n}.',
  '{n}, o MVP és tu… Mais Vergonhoso Possível.',
  'Se a app tivesse estatística de bolas perdidas, {n}, tinha de pedir mais espaço ao servidor.',
  '{n}, tu fintas tão bem que às vezes enganas-te a ti próprio.',
  'Até o Substituto joga mais do que tu, {n}, e ele nem existe.',
  '{n}, o teu pé esquerdo só serve para não caíres.',
  'Disseste "vou" na convocatória, {n}. Os teus colegas de equipa disseram "porquê?".',
  '{n}, corres tanto atrás da bola que o Strava te sugere caminhadas.',
  'O árbitro não existe, {n}, e mesmo assim consegues reclamar com ele.',
  '{n}, tens mais desculpas do que golos. E nem as desculpas convencem.',
  'Quando tu jogas, {n}, a outra equipa já entra a ganhar.',
  '{n}, és tão bom guarda-redes como és pontual. Ou seja: nada.',
  'O prémio Loser tem o teu nome gravado, {n}. Só falta oficializar.',
  '{n}, nem o campo da convocatória te consegue pôr numa boa posição.',
  'Insistes em tocar no emblema, {n}. Pena não insistires assim nos treinos.',
  '{n}, o teu remate é como a internet do balneário: ninguém sabe para onde vai.',
  'Parabéns, {n}! Descobriste o segredo da app. É a única coisa que descobriste este ano.'];
let egg={n:0,t:0},roastLast=-1,roastTimer=null;
function roast(){const mp=myPlayer();const n=mp?(typeof shortName==='function'?shortName(mp):mp.split(' ')[0]):'Craque';
  let i;do{i=Math.floor(Math.random()*ROASTS.length)}while(i===roastLast&&ROASTS.length>1);roastLast=i;
  document.querySelector('.roast')?.remove();clearTimeout(roastTimer);
  const el=document.createElement('div');el.className='roast';el.setAttribute('role','status');el.textContent=ROASTS[i].replaceAll('{n}',n);document.body.appendChild(el);
  const fim=()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)};el.onclick=fim;roastTimer=setTimeout(fim,6000)}
document.addEventListener('click',e=>{const img=e.target.closest('.brand img');if(!img)return;const now=Date.now();
  egg=now-egg.t<700?{n:egg.n+1,t:now}:{n:1,t:now};
  if(egg.n>=3){egg={n:0,t:0};img.classList.remove('shake');void img.offsetWidth;img.classList.add('shake');roast()}});
/* ---------- novidades da versão: aparece uma vez por versão, ao entrar ---------- */
const NOVIDADES={'1.6':{
  todos:[['❓','<b>Quiz da semana</b> a partir de <b>segunda, 11 jan</b>: uma pergunta sobre o grupo, quatro opções e 2 minutos. Está no Início, ao lado das Missões, com ranking da época. Quem falhar aparece na crónica 😅'],
    ['📸','No fim do jogo há um <b>botão do Instagram</b> no campo da Convocatória: a imagem com as equipas e os vencedores em destaque.'],
    ['✍️','Quem <b>desiste</b> da convocatória tem de dizer <b>porquê</b>. A crónica cita o motivo, por isso escolhe bem a desculpa.'],
    ['🤐','Quem <b>não responde</b> à convocatória até quarta às 23:59 não perde pontos, mas leva com uma frase na crónica.'],
    ['🌧️','O <b>aviso do tempo</b> de quinta ao meio-dia ganhou ironia. A chuva continua a molhar na mesma.'],
    ['🙋','<b>Substitutos com nome</b>: a app lembra-se de quem já veio e do nível de cada um, para as equipas saírem mais certas.'],
    ['🎯','Missões: <b>«Ver quais»</b> mostra o que falta, as impossíveis aparecem como falhadas e no teu cartão vês o histórico mês a mês.'],
    ['❌','Se as <b>equipas forem canceladas</b>, vês o aviso com a razão. O jogo mantém-se e as equipas são refeitas.']],
  gestao:[]},'1.5':{
  todos:[['🔁','<b>Desistiu depois das equipas feitas?</b> Entra logo quem está em lista de espera (ou um substituto) para o lugar dele. Ninguém fica a jogar 6 contra 7.'],
    ['🤡','A <b>crónica goza com quem desiste</b> da convocatória. E o texto já não muda quando sai o MVP, por isso o que lá está fica para a história.'],
    ['🧠','<b>As equipas aprendem</b> com os resultados e com as trocas feitas depois de publicadas. Cada jogo afina um bocadinho o equilíbrio.'],
    ['❓','<b>Quiz da semana</b> a partir de <b>11 jan</b>: uma pergunta sobre o grupo, quatro opções, 2 minutos e ranking da época. Quem falhar aparece na crónica 😅'],
    ['💪','Nas <b>semanas sem jogo</b>, a Convocatória deixa-te uma frase motivacional com o teu nome. Descansa, mas não muito.'],
    ['📊','<b>Média de substitutos</b> por jogo corrigida: agora só conta quem entrou mesmo como Substituto.']],
  gestao:[]},'1.4':{
  todos:[['📅','<b>Dias sem jogo</b>: aviso na segunda, com o motivo e a data do próximo jogo. Acabaram as viagens à Palmeira para dar com o campo vazio.'],
    ['👕','Jogos antigos sem coletes: agora é a <b>Equipa do &lt;capitão&gt;</b>. Adeus «Equipa 1» e «Equipa 2».'],
    ['🗂️','O Início está em separadores: <b>Início</b>, <b>Último jogo</b>, <b>Tabela</b> e <b>Prémios</b>. Mudas de separador a <b>arrastar para o lado</b>.'],
    ['🎯','<b>Missões do mês</b> no Início (e as da época no teu cartão). Cumpre-as e ganha selos.'],
    ['⚔️','<b>Clássico da semana</b>: o duelo com mais história da jornada. No fim, festa para quem ganha e consolo para quem perde.'],
    ['⚖️','<b>Equipas mais equilibradas</b>: e no voto do MVP dizes se estavam mesmo.'],
    ['💶','Quotas: cartão verde quando tens <b>tudo em dia</b>, e os <b>totais da caixa</b> à vista de todos (sem nomes).']],
  gestao:[['📅','Convocatória › Gestão › <b>Dias sem jogo</b>: marca as quintas sem jogo com o motivo. Na segunda às 08:30 todos recebem o aviso em vez da abertura das inscrições.','adm'],
    ['⚖️','<b>Afinar o equilíbrio</b>: vês o que os jogadores acharam das equipas de cada jogo.','apo']]},'1.3':{
  todos:[['📊','MVP: quando a votação fecha vês <b>todos os votos</b> num gráfico, sem se saber quem votou em quem.'],
    ['🏆','Na segunda de manhã <b>todos recebem uma notificação</b> com o MVP da semana.'],
    ['📚','As <b>épocas 2024/25 e 2025/26</b> entraram na app. No teu cartão vês agora a tua <b>carreira</b> completa.'],
    ['🥇','<b>Conquistas</b> no cartão: Membro Gold (50 jogos), Lenda (100), Em chamas, Muralha, Rei do MVP, Pontual e outras.'],
    ['🤝','<b>Duplas e rivais</b>: com quem ganhas mais, a tua dupla azarada, o teu freguês e o teu carrasco.'],
    ['⚔️','<b>Comparar jogadores</b>: no cartão, em Carreira, escolhes outro jogador e vês o frente a frente e os números lado a lado.'],
    ['🏛️','<b>Hall of Fame</b> no fim da Tabela: campeões, pódios e prémios de todas as épocas.'],
    ['✈️','<b>Vou estar fora</b>: na Convocatória marcas as datas de férias ou lesão e ficas como “Não vou” nesses jogos, sem lembretes.'],
    ['📰','<b>Crónica da jornada</b>: depois do resultado, as manchetes do jogo aparecem em Jogos.'],
    ['📤','<b>Partilhar como imagem</b> no WhatsApp: equipas, resultado e tabela.'],
    ['🌦️','No dia do jogo recebes um aviso se a previsão para as 21h for de <b>chuva forte</b>, <b>muito frio</b> (4 °C ou menos) ou <b>calor</b> (mais de 25 °C).']],
  gestao:[]},'1.2':{
  todos:[['📋','Convocatória arrumada em separadores: <b>Jogo</b> (a tua resposta e as equipas) e <b>Lista</b> (quem vai, quem não vai e quem falta responder).'],
    ['🏆','No fim do jogo o campo mostra a <b>equipa vencedora</b> em destaque.'],
    ['🗳️','MVP: <b>só vota quem jogou</b> e os votos ficam secretos até a votação fechar.'],
    ['📊','Na Tabela vês logo <b>a tua posição</b> e quantos pontos te faltam para subir.'],
    ['⚽','Em Jogos há <b>“Os meus jogos”</b>, com o teu histórico de vitórias, empates e derrotas.'],
    ['🔓','A sessão <b>fica sempre iniciada</b>: já não tens de voltar a entrar.'],
    ['💶','Quotas: aviso no dia 1 se ficou algum mês por pagar, e os lembretes passam a ser só nos dias 1, 5 e 10.'],
    ['🤫','Há um segredo escondido no emblema do topo…']],
  gestao:[['🗂️','Quotas em separadores (Quotas · Caixa · Movimentos), caixa por ano com exportação e “Corrigir saldo” com justificação.','tes'],
    ['⚠️','Ao registar um pagamento, aviso se o jogador ainda deve meses anteriores.','tes'],
    ['🛠️','Convocatória com o separador <b>Gestão</b> (vagas, desistências e avisos).','apo'],
    ['🔁','Sorteio de capitães com rotação: saem os que foram capitães menos vezes.','apo'],
    ['🔑','Repor a password de um jogador e ver quem recebeu os avisos das equipas.','adm']]}};
/* NOVID muda sempre que há novidades novas, mesmo sem mudar a versão: quem já viu volta a ver o quadro */
const NOVID='1.6';
/* quadros já vistos: lista novVistas, que as versões antigas da app não apagam (uma cópia antiga em cache escrevia novVista com o
   número dela e o quadro novo voltava a aparecer). Antes de mostrar confirma no servidor que esta é a versão atual. */
const novVistos=()=>{let l=[];try{l=JSON.parse(localStorage.getItem('novVistas')||'[]');const u=localStorage.getItem('novVista');if(Array.isArray(l)&&u&&!l.includes(u))l.push(u)}catch(x){}return Array.isArray(l)?l:[]};
async function mostraNovidades(){const N=NOVIDADES[APPVER];if(!N||!me.id||!roles.length)return;if(novVistos().includes(NOVID))return;
  if(BUILD!=='dev'){try{const r=await fetch('/version.json?'+Date.now(),{cache:'no-store'});const v=r.ok?await r.json():null;if(v&&v.b&&v.b!==BUILD){let t=0;try{t=+sessionStorage.getItem('novRel')||0;sessionStorage.setItem('novRel',Date.now())}catch(x){}if(Date.now()-t>60e3)location.reload();return}}catch(x){}}
  if(document.getElementById('novid'))return;
  const ok=r=>r==='adm'?isAdm():r==='tes'?isTes():r==='apo'?isApo():true;
  const g=N.gestao.filter(x=>ok(x[2])),li=([i,t])=>`<li style="display:flex;gap:12px;align-items:flex-start;padding:8px 0;border-bottom:1px dashed var(--line)"><span style="flex:none;font-size:20px;line-height:1.3">${i}</span><span style="font-size:15px;line-height:1.4">${t}</span></li>`;
  const el=document.createElement('div');el.className='sheet';el.id='novid';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Novidades da versão '+APPVER);
  el.innerHTML=`<div class="pcard" style="max-height:calc(100dvh - 32px);overflow-y:auto"><button class="pc-x" type="button" data-novx aria-label="Fechar">✕</button>
    <p style="margin:0;font:700 12px var(--f);letter-spacing:.06em;color:var(--gold)">FUTEBOLADAS APP · VERSÃO ${APPVER}</p><h2 style="margin:2px 44px 8px 0;font-size:24px">O que há de novo</h2>
    <ul style="list-style:none;margin:0;padding:0">${N.todos.map(li).join('')}</ul>
    ${g.length?`<h3 style="margin:16px 0 0;font-size:15px;color:var(--mute)">Para ti, na gestão</h3><ul style="list-style:none;margin:0;padding:0">${g.map(li).join('')}</ul>`:''}
    <button class="btn pri" type="button" data-novx style="width:100%;margin-top:16px">Fechar</button></div>`;
  document.body.appendChild(el);
  const fecha=()=>{try{const l=novVistos();if(!l.includes(NOVID))l.push(NOVID);localStorage.setItem('novVistas',JSON.stringify(l.slice(-20)));localStorage.setItem('novVista',NOVID)}catch(x){}el.remove()};
  el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-novx]'))fecha()});
  document.addEventListener('keydown',function k(e){if(e.key==='Escape'){fecha();document.removeEventListener('keydown',k)}})}
const roleLabel=()=>roles.length?roles.map(r=>PAPEL[r]).join(' + '):'Sem acesso aprovado';
const SKDEF=3;
/* skills: documento à parte (config/skills) que só o administrador e o apontador conseguem ler */
let skills={jog:{},subs:{}};
const okSk=v=>typeof v==='number'&&v>=0&&v<=5;
const skillOf=n=>{const s=(skills.jog||{})[n];if(okSk(s))return s;const r=(roster.find(r=>r.nome===n)||{}).skill;return okSk(r)?r:SKDEF};
/* substitutos: identificados pelo nome (sem contar maiúsculas). O skill que o admin lhe deu num jogo passa para os seguintes,
   e o ajuste aprendido fica em skills.aj com a chave «Substituto · Nome», como o dos jogadores do plantel */
const SUBP='Substituto · ',nk=x=>String(x||'').trim().replace(/\s+/g,' ').toLowerCase();
function subBase(nome,d){if(!nome||nome===SUB)return null;let v=null,bd='';
  for(const [k,x] of Object.entries(skills.subs||{})){const i=k.indexOf('|'),kd=k.slice(0,i);if(!okSk(x)||nk(k.slice(i+1))!==nk(nome)||(d&&kd>d)||kd<bd)continue;bd=kd;v=x}
  return v}
const subSk=(d,x)=>{const v=(skills.subs||{})[d+'|'+x.nome];return okSk(v)?v:okSk(x.skill)?x.skill:subBase(x.nome,d)};
const ajSub=nome=>{const k=nk(SUBP+nome),e=Object.entries(skills.aj||{}).find(([n])=>nk(n)===k);return e&&typeof e[1]==='number'&&Math.abs(e[1])<=1?e[1]:0};
/* substitutos que já vieram (nome como foi escrito da primeira vez, datas em que jogou), do mais recente para o mais antigo */
function subsConhecidos(){const m=new Map();
  for(const d of Object.keys(conv).sort())for(const x of (conv[d].subs||[])){if(!x||!x.nome||x.nome===SUB||inRoster(x.nome))continue;const k=nk(x.nome),o=m.get(k)||{nome:x.nome,datas:[]};o.datas.push(d);m.set(k,o)}
  return [...m.values()].sort((a,b)=>a.datas[a.datas.length-1]<b.datas[b.datas.length-1]?1:-1)}
const subConhecido=n=>subsConhecidos().find(o=>nk(o.nome)===nk(n));
/* nomes dos substitutos de cada lado de um jogo (pela ordem de g.a/g.b): gravados no jogo (g.sn)
   ou, nos jogos registados antes disso, tirados das equipas publicadas na convocatória */
function subsJogo(g){const c=L=>(L||[]).filter(n=>n===SUB).length,cut=(a,b)=>({a:a.slice(0,c(g.a)),b:b.slice(0,c(g.b))});
  if(!Array.isArray(g.a)||!Array.isArray(g.b))return{a:[],b:[]};
  if(g.sn&&Array.isArray(g.sn.a)&&Array.isArray(g.sn.b))return cut(g.sn.a,g.sn.b);
  const t=(conv[g.data]||{}).equipas;if(!t||t.modo!=='auto'||!Array.isArray(t.a)||!Array.isArray(t.b))return{a:[],b:[]};
  const E=eqEfetivas(g.data)||t,sw=!!(t.coletes&&g.coletes&&t.coletes!==g.coletes),nm=L=>(L||[]).map(String).filter(x=>x.startsWith(SUBP)).map(x=>x.slice(SUBP.length));
  return cut(nm(sw?E.b:E.a),nm(sw?E.a:E.b))}
/* g.a/g.b com «Substituto · Nome» no lugar de «Substituto» quando se sabe quem foi */
function ladosComNomes(g){const S=subsJogo(g),f=(L,q)=>{q=q.slice();return (L||[]).map(n=>n===SUB&&q.length?SUBP+q.shift():n)};return{a:f(g.a,S.a),b:f(g.b,S.b)}}
/* ---------- equipas que aprendem (só admin calcula; o servidor lê skills.aj para o apontador) ----------
   Só jogos com equipas automáticas. Dois sinais, sempre pequenos e acumulados:
   1) troca depois de publicar: a equipa que cedeu o jogador mais forte (pelo skill) foi julgada mais forte → +AJ_T a quem estava nela, −AJ_T à outra;
   2) resultado: cada jogador ganha/perde AJ_R × (resultado − esperado pelo skill).
   Total limitado a ±AJ_MAX e arredondado a 0,1. O skill que o admin põe nunca muda; o ajuste soma-se só ao fazer equipas. */
const AJ_T=.1,AJ_R=.1,AJ_MAX=.5;
function trocasJogo(g){const t=(conv[g.data]||{}).equipas;if(!t||t.modo!=='auto'||!t.an||!t.bn||g.modo!=='auto'||!Array.isArray(g.a))return null;
  const sw=!!(t.coletes&&g.coletes&&t.coletes!==g.coletes),A=sw?t.bn:t.an,B=sw?t.an:t.bn;/* A/B publicados alinhados com g.a/g.b */
  const ab=A.filter(n=>n!==SUB&&g.b.includes(n)),ba=B.filter(n=>n!==SUB&&g.a.includes(n));
  if(!ab.length&&!ba.length)return null;const AL=sw?t.b:t.a,BL=sw?t.a:t.b;return{A,B,ab,ba,AL:Array.isArray(AL)?AL:A,BL:Array.isArray(BL)?BL:B}}
function aprendido(ate){const aj={},info={},trocas=[],can={};
  const G=games.filter(g=>played(g)&&g.modo==='auto'&&Array.isArray(g.a)&&(!ate||g.data<ate)).sort((a,b)=>a.data<b.data?-1:1);
  /* substitutos com nome: a mesma pessoa em jogos diferentes junta-se numa só chave «Substituto · Nome» (grafia da 1.ª vez) */
  const key=n=>{n=String(n);if(!n.startsWith(SUBP))return n;const k=nk(n);return can[k]||(can[k]=n)};
  const add=(n,v,k)=>{if(!n||n===SUB)return;n=key(n);aj[n]=(aj[n]||0)+v;const x=info[n]||(info[n]={t:0,j:0});x[k]++};
  for(const g of G){
    const vs=n=>{if(n===SUB)return null;if(n.startsWith(SUBP)){const v=subSk(g.data,{nome:n.slice(SUBP.length)});return okSk(v)?v:null}return skillOf(n)};
    const sum=L=>{const k=L.map(vs).filter(v=>v!=null),av=k.length?k.reduce((x,y)=>x+y,0)/k.length:SKDEF;return L.reduce((x,n)=>{const v=vs(n);return x+(v==null?av:v)},0)};
    const L=ladosComNomes(g),tr=trocasJogo(g);
    if(tr){const d=tr.ab.reduce((x,n)=>x+skillOf(n),0)-tr.ba.reduce((x,n)=>x+skillOf(n),0);
      /* d>0: a equipa A cedeu mais skill → foi julgada mais forte */
      if(d!==0){const forte=d>0?tr.AL:tr.BL,fraca=d>0?tr.BL:tr.AL;for(const n of forte)add(n,AJ_T,'t');for(const n of fraca)add(n,-AJ_T,'t')}
      trocas.push({data:g.data,g,ab:tr.ab,ba:tr.ba,d})}
    const e=Math.max(.2,Math.min(.8,.5+(sum(L.a)-sum(L.b))*.04)),sa=g.r==='V'?1:g.r==='E'?.5:0;
    for(const n of L.a)add(n,AJ_R*(sa-e),'j');for(const n of L.b)add(n,AJ_R*(e-sa),'j')}
  for(const n in aj){const v=Math.round(Math.max(-AJ_MAX,Math.min(AJ_MAX,aj[n]))*10)/10;if(v)aj[n]=v;else delete aj[n]}
  return{aj,info,trocas}}
const ajOf=n=>{const v=(skills.aj||{})[n];return typeof v==='number'&&Math.abs(v)<=1?v:0};
/* o admin grava o ajuste em config/skills.aj sempre que muda (assim o servidor usa o mesmo nas equipas do apontador) */
/* só depois de chegarem as skills, a convocatória e os jogos (senão gravava um ajuste errado por cima das skills) */
let ajSync='',skOk=false,convOk=false;async function syncAj(){if(!isAdm()||!skOk||!convOk||!skills.jog||!Object.keys(skills.jog).length)return;const {aj}=aprendido(),k=JSON.stringify(Object.entries(aj).sort());
  if(k===JSON.stringify(Object.entries(skills.aj||{}).sort())||k===ajSync)return;ajSync=k;try{await db.doc('config/skills').set({...skills,aj})}catch(x){ajSync=''}}
const saveJogSk=(n,v)=>save('config/skills',{...skills,jog:{...(skills.jog||{}),[n]:v}});
const saveSubSk=(d,n,v)=>save('config/skills',{...skills,subs:{...(skills.subs||{}),[d+'|'+n]:v}});
const myPlayer=()=>me.id&&acessos[me.id]?acessos[me.id].jogador:null;
/* jogo que a Convocatória e as Equipas mostram por omissão: depois do jogo continua a mostrar esse jogo
   (com o resultado) até abrirem as inscrições do seguinte, à segunda às 08:30 */
let cAuto=true;
function convDefault(){const n=nextThu(today()),p=addD(n,-7);
  return Date.now()<convOpenAt(n)&&(games.some(g=>g.data===p)||(conv[p]&&(conv[p].equipas||conv[p].manual)))?p:n}
function nextThu(from){const o=dobj(from);const d=(4-o.getDay()+7)%7;o.setDate(o.getDate()+d);return iso(o)}
const euro=v=>(Math.round(v*100)/100).toLocaleString('pt-PT')+' €';
async function save(path,data){try{await db.doc(path).set(data);return true}catch(e){note('Não foi possível gravar ('+(e.code||e.message)+'). Verifica se tens permissão de edição.');return false}}

/* ---------- navegação ---------- */
if('scrollRestoration' in history)history.scrollRestoration='manual';
$('foot').innerHTML=`<span><b>Futeboladas APP™</b> versão ${APPVER}</span> | <span>Feito por Sérgio Silva</span> | <span>© 2026 Todos os direitos reservados</span><br><a href="https://chat.whatsapp.com/C3UwZLZBEwv7y59yhtY8II" target="_blank" rel="noopener">Grupo do WhatsApp</a>`;
function buildNav(){
  $('nav').innerHTML=TABS.filter(t=>t[2]==='all'||(t[2]==='apo'&&isApo())).map(([k,l])=>`<a href="#${k}" data-k="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[k]}"/></svg>${l}</a>`).join('');
  for(const e of document.querySelectorAll('.adm'))e.classList.toggle('hide',!isAdm());
  if(!isAdm())jtab='p';for(const d of document.querySelectorAll('[data-jt]'))d.classList.toggle('hide',d.dataset.jt!==jtab);for(const r of document.querySelectorAll('#jtabs input'))r.checked=r.value===jtab;
  for(const e of document.querySelectorAll('.apo'))e.classList.toggle('hide',!isApo());
  renderWho();
  view();
}
function view(){
  const all=['classificacao','jogos','novo','convocatoria','equipas','pagamentos','jogadores'];
  let v=(location.hash||'#classificacao').slice(1);
  if(!all.includes(v)||((v==='novo'||v==='equipas')&&!isApo()))v='classificacao';
  for(const s of all)$('v-'+s).classList.toggle('hide',s!==v);
  const VT={classificacao:['Início',''],jogos:['Jogos','Resultados por mês'],novo:['Registar jogo',''],convocatoria:['Convocatória','Quintas às 21h00 · Fut7 Palmeira'],equipas:['Equipas','Automáticas ou sorteio de capitães'],pagamentos:['Quotas','Pagamentos e caixa'],jogadores:['Jogadores','Plantel e acessos']};
  if(curView!==v){scrollTo(0,0);if(v==='convocatoria')delete $('cteams').dataset.k}   /* cada página abre sempre no topo; a apresentação das equipas repete ao entrar */
  curView=v;document.body.classList.toggle('inicio',v==='classificacao'&&typeof itab!=='undefined'&&itab==='inicio');document.body.classList.toggle('noscr',v==='convocatoria'&&typeof ctab!=='undefined'&&ctab==='jogo');$('vt').textContent=VT[v][0];if($('vm').dataset.v!==v){$('vm').dataset.v=v;$('vm').innerHTML=MASCOT[v]||''}$('vs').textContent=v==='classificacao'?seasonMeta:VT[v][1];
  for(const a of $('nav').children)a.classList.toggle('on',a.dataset.k===v||(v==='novo'&&a.dataset.k==='jogos'));
  if(v==='novo'&&!formOpen){startEdit(null);return}
  if(v!=='novo'&&(myLock||formOpen))dropLock();
  if(v==='equipas')renderTeams(true);
}
addEventListener('hashchange',view);

