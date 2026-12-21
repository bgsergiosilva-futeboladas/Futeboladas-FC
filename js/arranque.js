/* Futeboladas FC — pedido de acesso e arranque (lê os dados e desenha tudo) */
/* ---------- pedido de acesso ---------- */
function renderAsk(){
  const box=$('askAccess');
  const need=me.id&&!me.owner&&!acessos[me.id];
  box.classList.toggle('hide',!need&&me.id!==null);
  if(!me.id){box.classList.remove('hide');box.innerHTML='<p style="margin:0">Inicia sessão para responder à convocatória e ver as tuas quotas.</p>';return}
  if(!need)return;
  const p=pedidos[me.id];
  box.innerHTML=p?`<p style="margin:0">Pedido enviado como <b>${esc(p.jogador)}</b>. Aguarda aprovação do administrador.</p>`:
   `<h2 style="margin:0 0 4px">Quem és?</h2><p style="margin:0 0 8px">Escolhe o teu nome para pedir acesso. O administrador aprova e define o teu perfil.</p><div class="row"><select id="askSel" style="max-width:18em">${'<option value="">— escolher —</option>'+roster.filter(r=>r.ativo!==false).map(r=>`<option>${esc(r.nome)}</option>`).join('')}</select><button class="btn pri" id="askBtn" type="button">Pedir acesso</button></div>`;
}
$('askAccess').addEventListener('click',async e=>{if(e.target.id!=='askBtn')return;const v=$('askSel').value;if(!v)return;await save('pedidos/'+me.id,{jogador:v,t:Date.now()})});

/* ---------- arranque ---------- */
let simJog=false;try{simJog=sessionStorage.getItem('simJog')==='1'}catch(x){}
let realAdm=false;
function computeRole(){const a=acessos[me.id];const gone=a&&a.jogador&&roster.some(r=>r.nome===a.jogador&&r.ativo===false);roles=gone?[]:rolesOf(a);if(me.owner&&!roles.includes('admin'))roles=['admin',...roles];
  realAdm=roles.includes('admin');if(realAdm&&simJog)roles=['jogador'];
  document.body.classList.toggle('sim',realAdm&&simJog);
  role=roles.join(',')||(me.id?'pendente':'anon')}
function setSim(on){simJog=on;try{sessionStorage.setItem('simJog',on?'1':'0')}catch(x){}whoOpen=false;refresh();note(on?'Estás a ver a app como um jogador.':'De volta à vista de administrador.')}
let lastRole=null;
/* dados reservados: o jogador recebe só as suas quotas (minhas_quotas) e os votos do MVP
   só depois de a votação fechar (mvp_votos); enquanto está aberta sabe-se só quantos votaram */
let mvpPub={},mvpAbertos={},privT=0,privBusy=false,pagsSnap={},caixaSnap={};
async function syncPrivados(force){if(!window.SB||privBusy||(!force&&Date.now()-privT<60e3))return;privBusy=true;privT=Date.now();
  try{const [mv,mq]=await Promise.all([window.SB.rpc('mvp_votos'),isTes()?Promise.resolve(null):window.SB.rpc('minhas_quotas')]);
    if(mv&&!mv.error){const pub={},ab={};(mv.data||[]).forEach((r,i)=>{if(r.nome){pub['r'+i]={ok:r.ok,jogador:r.jogador,v:{[r.g]:{nome:r.nome,t:r.t}}}}else ab[r.g]=(ab[r.g]||0)+1});mvpPub=pub;mvpAbertos=ab}
    const NY=natalYear();if(NY&&me.id){const nr=await window.SB.rpc('natal_resultados',{ano:NY});if(nr&&!nr.error&&nr.data){const nv=NY+JSON.stringify(nr.data);if(nv!==natResS){natResS=nv;natRes={...nr.data,y:NY};natRerender()}}}
    if(isTes()){pags=pagsSnap;caixa=caixaSnap}else if(mq&&!mq.error&&mq.data){pags=mq.data.pags||{};caixa=mq.data.caixa||{}}
  }catch(x){}privBusy=false;refresh()}
/* equipas já publicadas e alguém saiu (desistiu, ficou fora, o admin tirou-o) ou um substituto foi retirado:
   o lugar passa para o 1.º da lista de espera que entrou, depois para um substituto ainda sem lugar, senão fica "Substituto".
   Todos veem logo as equipas certas; a app do admin grava a correção (convocatória e pré-registo do jogo). */
const dOK={},ajGrav=new Set();
function ajustaPublicadas(){if(!dOK.c||!dOK.v||!roster.length)return;
  for(const [d,c] of Object.entries(conv)){const eq=c&&c.equipas;
    if(!eq||eq.modo!=='auto'||!eq.a||!eq.b||!eq.an||!eq.bn||d<today()||convNotOpen(d)||games.some(g=>g.data===d&&(g.r||g.cancelado)))continue;
    const P=presence(d);if(P.go.length<MAXJ/2)continue;   /* dados incompletos: não mexe */
    const go=new Set(P.go),subL=P.subs.filter(x=>x.nome!==SUB).map(x=>'Substituto · '+x.nome),
      A=[...eq.a],B=[...eq.b],AN=[...eq.an],BN=[...eq.bn],tem=x=>A.includes(x)||B.includes(x),
      fora=(l,n)=>n===SUB?(l!==SUB&&!subL.includes(l)):!go.has(n),
      livres=[...P.go.filter(n=>!tem(n)),...subL.filter(l=>!tem(l))];
    let n=0;
    for(const [L,LN] of [[A,AN],[B,BN]])for(let i=0;i<LN.length;i++)if(fora(L[i],LN[i])){const x=livres.shift();L[i]=x||SUB;LN[i]=x&&!x.startsWith('Substituto · ')?x:SUB;n++}
    if(!n||n>4)continue;
    const nv={...eq,a:A,b:B,an:AN,bn:BN};conv[d]={...c,equipas:nv};
    const g=games.find(x=>x.data===d&&x.modo==='auto'&&!x.r&&!x.cancelado);if(g){g.a=[...AN];g.b=[...BN]}
    const k=d+JSON.stringify(nv);
    if(isAdm()&&!ajGrav.has(k)){ajGrav.add(k);save('conv/'+d,{...c,equipas:nv}).then(ok=>ok&&preRegistar(d,nv))}}}
function refresh(){
  if(!loaded)return;
  computeRole();if(isAdm())syncAj();if(role!==lastRole){lastRole=role;privT=0;buildNav()}
  else renderWho();
  syncPrivados();
  ajustaPublicadas();
  MVP=mvpResults(games,roster,mvpPub,Date.now(),g=>presence(g.data).go);
  for(const [g,n] of Object.entries(mvpAbertos))if(MVP.by[g]&&MVP.by[g].open)MVP.by[g].total=n;
  renderAsk();renderMyCard();renderMVP();renderWrap();renderQuiz();renderTable();renderHof();renderHome();renderMissoes();renderGames();renderPending();renderConv();renderPay();renderRoster();refreshSelects();if(cancOk)alertaCancel();
}
(async()=>{
  buildNav();
  const timer=setTimeout(()=>note('Os dados ainda não chegaram. Verifica a ligação; a página continua a tentar.'),10000);
  clearTimeout(timer);
  const fb=await window.FBready;db=fb.db;U=fb.U;me=fb.me;checkPush();
  const got=new Set(),need=['plantel','jogos'];
  const done=k=>{got.add(k);if(need.every(x=>got.has(x))){if(!loaded){loaded=true;clearTimeout(timer);note(games.length?'':'Ainda não há jogos guardados.');openForm(null);setTimeout(mostraNovidades,1500);setTimeout(festaResultado,2500);setTimeout(()=>{cancOk=true;alertaCancel()},2000)}refresh();if(window.__hideSplash){const h=window.__hideSplash;window.__hideSplash=null;setTimeout(h,30)}}};
  const fail=e=>{clearTimeout(timer);note('Erro a ler dados: '+(e.message||e.code))};
  const docs=(s)=>Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));
  db.doc('config/plantel').onSnapshot(s=>{roster=(s.exists&&s.data().roster)||[];done('plantel')},fail);
  db.doc('config/acessos').onSnapshot(s=>{acessos=(s.exists&&s.data().map)||{};refresh()},fail);
  db.doc('config/quiz').onSnapshot(s=>{quizCfg=(s.exists&&s.data())||{};refresh()},()=>{});
  db.doc('config/resumo').onSnapshot(s=>{resumoQ=s.exists?s.data():null;refresh()},()=>{});
  db.doc('config/campo').onSnapshot(s=>{campo=s.exists?s.data():{nome:'Campo FUT7',morada:'Rua de Entrecampos 91, 4700-700 Braga'};$('kn').value=campo.nome||'';$('km').value=campo.morada||'';$('kla').value=campo.lat||'';$('klo').value=campo.lon||'';refresh()},fail);
  db.collection('jogos').onSnapshot(s=>{games=s.docs.map(d=>({id:d.id,...d.data()}));done('jogos')},fail);
  db.collection('conv').onSnapshot(s=>{conv=docs(s);convOk=true;dOK.c=1;refresh()},fail);
  db.collection('votos').onSnapshot(s=>{votos=docs(s);dOK.v=1;refresh()},fail);
  db.collection('pagamentos').onSnapshot(s=>{pagsSnap=docs(s);if(isTes())pags=pagsSnap;else privT=0;refresh()},fail);
  db.doc('config/caixa').onSnapshot(s=>{caixaSnap=s.exists?s.data():{};if(isTes())caixa=caixaSnap;else privT=0;refresh()},fail);
  db.collection('pedidos').onSnapshot(s=>{pedidos=docs(s);refresh()},fail);
  db.collection('propostas').onSnapshot(s=>{propostas=docs(s);refresh()},fail);
  db.collection('mvpvotos').onSnapshot(s=>{mvpvotos=docs(s);privT=0;refresh()},fail);
  db.collection('fotos').onSnapshot(s=>{fotos=docs(s);refresh()},fail);
  db.collection('historico').onSnapshot(s=>{hist=docs(s);quizHistOk=true;refresh()},()=>{});
  db.doc('config/skills').onSnapshot(s=>{skills=(s.exists&&s.data())||{jog:{},subs:{}};skOk=s.exists;refresh()},fail);
  db.doc('config/convites').onSnapshot(s=>{convites=(s.exists&&s.data())||{lista:[]};refresh()},fail);
  setInterval(()=>{if(loaded)refresh()},60000);
})();
