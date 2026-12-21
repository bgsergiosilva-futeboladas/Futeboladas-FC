/* Futeboladas FC — motor: pontos e classificação, prémios, MVP, quotas e equipas equilibradas.
   Sem DOM: corre no browser (funções globais) e no Node (testes em tests/motor.test.js). */
const PTS={V:3,E:1,D:0},INV={V:'D',E:'E',D:'V'};
const played=g=>!g.cancelado&&g.r;
function compute(games,roster,mvpW){
  const names=new Set(roster.map(r=>r.nome));
  const gs=games.filter(played).sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:0);
  const st={};
  for(const r of roster)st[r.nome]={nome:r.nome,ativo:r.ativo!==false,J:0,V:0,E:0,D:0,pj:0,cap:0,capW:0,atr:0,mvp:0,hist:[]};
  let guests=0;
  for(const g of gs){
    for(const [team,res] of [[g.a,g.r],[g.b,INV[g.r]]]){
      team.forEach((n,i)=>{
        /* só conta quem entrou como «Substituto»; ex-jogadores ou nomes apagados do plantel não contam */
        if(!names.has(n)){if(/^Substituto\b/.test(n))guests++;return}
        const s=st[n];s.J++;s[res]++;s.pj+=PTS[res];s.hist.push(res);
        if(i===0){s.cap++;if(res==='V'&&g.modo!=='auto')s.capW++}
      });
    }
    for(const n of g.atr||[])if(st[n])st[n].atr++;
    for(const n of (mvpW&&mvpW[g.id])||[])if(st[n])st[n].mvp++;
  }
  const total=gs.length;
  const list=Object.values(st).filter(s=>s.ativo||s.J>0).map(s=>({...s,pts:s.pj+s.capW+s.mvp-s.atr,pv:s.J?s.V/s.J:0,media:s.J?s.pj/s.J:0,comp:total?s.J/total:0,forma:s.hist.slice(-5).reverse()}));
  list.sort((a,b)=>b.pts-a.pts||(a.J>0&&b.J>0?a.J-b.J:b.J-a.J)||b.pv-a.pv||a.nome.localeCompare(b.nome,'pt'));
  list.forEach((s,i)=>s.pos=i+1);
  return {list,total,guests};
}
/* tabela geral: quem saiu do grupo (inativo) não aparece; as posições são renumeradas */
const soAtivos=S=>{S.list=S.list.filter(s=>s.ativo);S.list.forEach((s,i)=>s.pos=i+1);return S};
function standings(games,roster,mvpW){
  const cur=soAtivos(compute(games,roster,mvpW));
  const dates=[...new Set(games.filter(played).map(g=>g.data))].sort();
  if(dates.length>1){
    const prev=soAtivos(compute(games.filter(g=>g.data<dates[dates.length-1]),roster,mvpW));
    const pp=Object.fromEntries(prev.list.map(s=>[s.nome,s.pos]));
    cur.list.forEach(s=>s.ant=pp[s.nome]??null);
  }
  const L=cur.list.filter(s=>s.J>0),T=cur.total;
  const ext=(arr,f,m)=>{if(!arr.length)return{v:null,n:[]};const v=Math[m](...arr.map(f));return{v,n:arr.filter(s=>f(s)===v).map(s=>s.nome)}};
  cur.stats={maisJogos:ext(L,s=>s.J,'max'),menosJogos:ext(L,s=>s.J,'min'),menosDerr:ext(L,s=>s.D,'min'),maisDerr:ext(L,s=>s.D,'max'),
    maisVit:ext(L,s=>s.V,'max'),maiorPV:ext(L,s=>s.pv,'max'),menorPV:ext(L,s=>s.pv,'min'),maisCap:ext(L,s=>s.cap,'max'),maisMVP:ext(L.filter(s=>s.mvp>0),s=>s.mvp,'max'),subsJogo:T?cur.guests/T:0};
  /* prémios: cada jogador só pode ganhar um; se já ganhou um anterior, o prémio passa ao seguinte da lista */
  const won={},award=(no,cands,keys,val)=>{
    const k=x=>keys.map(f=>f(x)),cmp=(a,b)=>{const A=k(a),B=k(b);for(let i=0;i<A.length;i++)if(A[i]!==B[i])return B[i]-A[i];return 0};
    const srt=[...cands].sort(cmp),skip=[];
    for(let i=0;i<srt.length;){const g=srt.filter(x=>cmp(x,srt[i])===0);i+=g.length;
      const w=g.filter(x=>!won[x.nome]);skip.push(...g.filter(x=>won[x.nome]).map(x=>({nome:x.nome,p:won[x.nome]})));
      if(w.length){w.forEach(x=>won[x.nome]=no);return{v:val(w[0]),n:w.map(x=>x.nome),skip}}}
    return{v:null,n:[],skip}};
  cur.prizes={p1:award(1,L,[s=>s.pts,s=>-s.J,s=>s.pv],s=>s.pts),p2:award(2,L.filter(s=>s.J>=T/2),[s=>s.pv],s=>s.pv),p3:award(3,L,[s=>s.J],s=>s.J),p4:award(4,L,[s=>s.D,s=>s.J],s=>s.D),minJ:T/2};
  return cur;
}
/* MVP: votação aberta depois do jogo até domingo às 23:59; quem tiver mais votos ganha 1 ponto (empate: todos os empatados) */
function mvpCloseAt(data){const[y,m,d]=data.split('-').map(Number);const o=new Date(y,m-1,d,12);const add=(7-o.getDay())%7;return new Date(y,m-1,d+add,23,59,59).getTime()}
/* o jogo começa às 21h; a votação do MVP abre às 22h (fim do jogo), mesmo antes de haver resultado */
const gameStart=data=>{const[y,m,d]=data.split('-').map(Number);return new Date(y,m-1,d,21,0,0).getTime()};
const mvpOpenAt=data=>gameStart(data)+3600e3;
const mvpGame=(g,now)=>!g.cancelado&&now>=mvpOpenAt(g.data);
function mvpResults(games,roster,mvpvotos,now,extra){
  const names=new Set(roster.map(r=>r.nome)),by={},win={};
  for(const g of games.filter(g=>mvpGame(g,now))){
    const base=[...g.a,...g.b];const cand=[...new Set(base.length<10&&extra?[...base,...extra(g)]:base)].filter(n=>names.has(n)),closeAt=mvpCloseAt(g.data),counts={};let total=0;
    for(const v of Object.values(mvpvotos||{})){const x=v.v&&v.v[g.id];if(!x||!cand.includes(x.nome)||v.ok===false||(v.ok!==true&&(!cand.includes(v.jogador)||x.nome===v.jogador))||(x.t&&x.t>closeAt))continue;/* só conta o voto de quem jogou */counts[x.nome]=(counts[x.nome]||0)+1;total++}
    const open=now<=closeAt,max=Math.max(0,...Object.values(counts));
    const winners=!open&&max>0?Object.keys(counts).filter(n=>counts[n]===max):[];
    by[g.id]={open,closeAt,counts,total,winners,cand,max};if(winners.length)win[g.id]=winners;
  }
  return {by,win};
}
/* quotas: Nov 2026 = 15€, depois alterna 20€ / 15€ */
const mkAdd=(k,n)=>{let y=+k.slice(0,4),m=+k.slice(5)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+String(m+1).padStart(2,'0')};
const mkDiff=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5)-+a.slice(5));
const feeDefault=k=>((mkDiff('2026-11',k)%2)+2)%2===0?15:20;
function charged(r,k){if(r.desde&&k<r.desde)return false;if(r.ativo===false&&r.saida&&k>r.saida)return false;if(r.ativo===false&&!r.saida)return false;return true}
/* histórico de duplas: quantas vezes cada par jogou na mesma equipa (jogos recentes pesam mais) */
function pairHistory(games,roster){
  const names=new Set(roster.map(r=>r.nome)),W={};
  const gs=games.filter(played).sort((a,b)=>a.data<b.data?1:-1);
  gs.forEach((g,age)=>{const w=Math.pow(0.85,age);
    for(const t of [g.a,g.b]){const p=t.filter(n=>names.has(n));
      for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const k=[p[i],p[j]].sort().join('|');W[k]=(W[k]||0)+w}}});
  return W;
}
/* equipas equilibradas: todas as divisões 7×7, por esta ordem de prioridade:
   1) overall igual (diferença mínima possível);
   2) melhores (skill 4–5) e mais fracos (0–2) repartidos ao meio;
   3) o 1.º, o 2.º e o último de cada equipa parecidos;
   4) se já há equipas publicadas: mexer no menor número possível de jogadores;
   5) duplas que estiveram juntas há menos tempo ficam separadas (assim os melhores vão rodando: umas vezes juntos, outras contra) */
function balance(pl,W,pub){
  const SUB_='Substituto';W=W||{};const n=pl.length,h=n/2,id=p=>p.label||p.nome,v=pl.map(p=>p.skill);
  const pw=[];for(let i=0;i<n;i++){pw[i]=[];for(let j=0;j<n;j++)pw[i][j]=i===j||pl[i].nome===SUB_||pl[j].nome===SUB_?0:(W[[pl[i].nome,pl[j].nome].sort().join('|')]||0)}
  const T=v.reduce((s,x)=>s+x,0),Q=v.reduce((s,x)=>s+x*x,0),H=v.filter(x=>Math.round(x)>=4).length,Lo=v.filter(x=>Math.round(x)<=2).length;/* escalões e comparações pelo skill arredondado; os ajustes (décimas) só contam no total */
  /* lado onde cada jogador estava nas equipas publicadas (+1 / -1; 0 = novo ou substituto genérico) */
  const was=pub&&pub.a&&pub.b?pl.map(p=>id(p)===SUB_?0:pub.a.includes(id(p))?1:pub.b.includes(id(p))?-1:0):null;
  const out=[];let best=1e9;
  for(let m=1;m<(1<<n);m+=2){
    let c=0;for(let i=0;i<n;i++)if(m>>i&1)c++;if(c!==h)continue;
    let s=0,q=0,hi=0,lo=0;const A=[],B=[];
    for(let i=0;i<n;i++){if(m>>i&1){s+=v[i];q+=v[i]*v[i];if(Math.round(v[i])>=4)hi++;if(Math.round(v[i])<=2)lo++;A.push(Math.round(v[i]))}else B.push(Math.round(v[i]))}
    const d=Math.round(Math.abs(2*s-T)*10)/10;if(d<best)best=d;
    A.sort((x,y)=>y-x);B.sort((x,y)=>y-x);
    const o={m,d,t:Math.abs(2*hi-H)+Math.abs(2*lo-Lo),x:Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1])+Math.abs(A[h-1]-B[h-1]),q:Math.abs(2*q-Q),mv:0,fl:false};
    if(was){let ma=0,mb=0;for(let i=0;i<n;i++){const inA=m>>i&1;if(was[i]===1){inA?mb++:ma++}else if(was[i]===-1){inA?ma++:mb++}}o.mv=Math.min(ma,mb);o.fl=mb<ma}
    out.push(o)}
  const cand=out.filter(o=>o.d<=best+.3);/* com os ajustes aprendidos (décimas) aceita-se até 0,3 de diferença */
  for(const o of cand){let r=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(((o.m>>i)&1)===((o.m>>j)&1))r+=pw[i][j];o.r=r}
  cand.sort((a,b)=>a.t-b.t||a.x-b.x||a.mv-b.mv||a.r-b.r||a.d-b.d||a.q-b.q||a.m-b.m);
  return cand.map(o=>{const a=pl.filter((p,i)=>o.m>>i&1),b=pl.filter((p,i)=>!(o.m>>i&1));return o.fl?{a:b,b:a,d:o.d,r:o.r,mv:o.mv}:{a,b,d:o.d,r:o.r,mv:o.mv}});
}
if(typeof window==='undefined'){module.exports={compute,standings,balance,pairHistory,feeDefault,charged,mkAdd,mvpResults,mvpCloseAt};}
