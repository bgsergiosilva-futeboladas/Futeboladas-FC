/* Futeboladas FC — cartão do jogador: carreira, duplas e conquistas */
/* ---------- player card ---------- */
let fotos={};
/* só vale a foto do próprio jogador (conta associada a esse nome) ou a posta pelo admin (j-…) */
const fotoOk=(id,f)=>id.startsWith('j-')||(acessos[id]&&acessos[id].jogador===f.jogador);
const fotoOf=n=>{let best=null;for(const [id,f] of Object.entries(fotos))if(f.jogador===n&&f.img&&fotoOk(id,f)&&(!best||f.t>best.t))best=f;return best&&best.img};
const ini=n=>n.split(' ').filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const avatar=(n,cls='av')=>{const f=fotoOf(n);return f?`<img class="${cls}" src="${f}" alt="">`:`<span class="${cls} ph">${esc(ini(n))}</span>`};
const slug=n=>n.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9]+/g,'-');
function playerStats(nome){
  const S=standings(games,roster,MVP.win),me_=S.list.find(s=>s.nome===nome)||(x=>x&&{...x,pos:'–'})(compute(games,roster,MVP.win).list.find(s=>s.nome===nome))||{J:0,V:0,E:0,D:0,pts:0,mvp:0,cap:0,capW:0,atr:0,pv:0,comp:0,forma:[],pos:'–'};
  const gs=games.filter(played).sort((a,b)=>a.data<b.data?-1:1),seq=[],mates={},months={};
  for(const g of gs){const side=g.a.includes(nome)?'a':g.b.includes(nome)?'b':null;if(!side)continue;
    const res=side==='a'?g.r:INV[g.r];seq.push(res);
    const mk=mkey(g.data);months[mk]=(months[mk]||0)+PTS[res]+((g[side][0]===nome&&res==='V'&&g.modo!=='auto')?1:0)+(((MVP.win[g.id]||[]).includes(nome))?1:0)-((g.atr||[]).includes(nome)?1:0);
    for(const m of g[side])if(m!==nome&&inRoster(m)){const x=mates[m]=mates[m]||{j:0,v:0};x.j++;if(res==='V')x.v++}}
  let bestW=0,curW=0,bestU=0,curU=0;for(const r of seq){curW=r==='V'?curW+1:0;curU=r!=='D'?curU+1:0;bestW=Math.max(bestW,curW);bestU=Math.max(bestU,curU)}
  let cur={t:null,n:0};for(let i=seq.length-1;i>=0;i--){if(cur.t===null)cur.t=seq[i];if(seq[i]!==cur.t)break;cur.n++}
  const ml=Object.entries(mates);
  const dupla=ml.filter(([,x])=>x.v>=2).sort((a,b)=>b[1].v-a[1].v||b[1].v/b[1].j-a[1].v/a[1].j)[0];
  const maisJ=ml.sort((a,b)=>b[1].j-a[1].j)[0];
  return {...me_,bestW,bestU,cur,dupla,maisJ,months,first:gs.find(g=>g.a.includes(nome)||g.b.includes(nome))};
}
/* ---------- carreira: épocas anteriores (importadas do Excel, col "historico") + época atual ---------- */
let hist={};
const EPOCA='2026/27';
function careerGames(){const L=[];
  for(const [id,h] of Object.entries(hist))for(const j of (h&&h.jogos)||[])if(j&&j.r&&Array.isArray(j.a)&&Array.isArray(j.b))
    L.push({data:j.data,a:j.a,b:j.b,r:j.r,capA:j.capA||null,capB:j.capB||null,atr:[],mvp:[],ep:h.epoca||id,hist:true});
  for(const g of games)if(played(g))L.push({data:g.data,a:g.a,b:g.b,r:g.r,capA:g.modo==='auto'?null:g.a[0],capB:g.modo==='auto'?null:g.b[0],atr:g.atr||[],mvp:MVP.win[g.id]||[],ep:EPOCA,id:g.id});
  return L.sort((x,y)=>x.data<y.data?-1:x.data>y.data?1:0)}
const sideOf=(g,n)=>g.a.includes(n)?'a':g.b.includes(n)?'b':null;
const resOf=(g,k)=>k==='a'?g.r:INV[g.r];
/* atrasos por época: das épocas anteriores vêm os totais do Excel; a atual conta-se nos jogos */
function atrasosEpoca(n){const o={};for(const [id,h] of Object.entries(hist))o[h.epoca||id]=((h.atrasos||{})[n])||0;
  o[EPOCA]=games.filter(played).reduce((s,g)=>s+((g.atr||[]).includes(n)?1:0),0);return o}
function career(nome,G){G=G||careerGames();
  const c={J:0,V:0,E:0,D:0,mvp:0,capJ:0,capW:0,seq:[],eps:{},mates:{},opp:{},first:null,last:null};
  for(const g of G){const k=sideOf(g,nome);if(!k)continue;const r=resOf(g,k),o=k==='a'?'b':'a';
    c.J++;c[r]++;c.seq.push(r);c.eps[g.ep]=(c.eps[g.ep]||0)+1;if(!c.first)c.first=g;c.last=g;
    if(g.mvp.includes(nome))c.mvp++;
    const cap=k==='a'?g.capA:g.capB;if(cap===nome){c.capJ++;if(r==='V')c.capW++}
    for(const m of g[k])if(m!==nome&&m!==SUB){const x=c.mates[m]=c.mates[m]||{j:0,v:0,d:0};x.j++;if(r==='V')x.v++;if(r==='D')x.d++}
    for(const m of g[o])if(m!==SUB){const x=c.opp[m]=c.opp[m]||{j:0,v:0,d:0};x.j++;if(r==='V')x.v++;if(r==='D')x.d++}}
  let w=0,u=0;c.bestW=0;c.bestU=0;for(const r of c.seq){w=r==='V'?w+1:0;u=r!=='D'?u+1:0;c.bestW=Math.max(c.bestW,w);c.bestU=Math.max(c.bestU,u)}
  c.atrEp=atrasosEpoca(nome);c.atr=Object.values(c.atrEp).reduce((s,x)=>s+x,0);
  return c}
/* duplas e rivais: só com quem ainda está no plantel ativo e com jogos suficientes para contar */
function duplasRivais(c){const act=n=>roster.some(r=>r.nome===n&&r.ativo!==false),pv=x=>x.v/x.j;
  const M=Object.entries(c.mates).filter(([n,x])=>act(n)&&x.j>=6),O=Object.entries(c.opp).filter(([n,x])=>act(n)&&x.j>=5);
  const best=(L,f)=>L.slice().sort((a,b)=>f(b[1])-f(a[1])||b[1].j-a[1].j)[0];
  const dupla=best(M,pv),azar=best(M,x=>-pv(x)),fregues=best(O,pv),carrasco=best(O,x=>x.d/x.j);
  return {dupla,azar:azar&&azar!==dupla?azar:null,fregues,carrasco:carrasco&&carrasco!==fregues&&carrasco[1].d>carrasco[1].v?carrasco:null}}
/* conquistas: [ícone, nome, descrição, valor atual, objetivo] */
function conquistas(c){const ep=Object.keys(c.eps).length;
  const pont=Object.entries(c.atrEp).filter(([e,a])=>a===0&&(c.eps[e]||0)>=15).length;
  return [['🥇','Membro Gold','50 jogos nas Futeboladas',c.J,50],['💎','Lenda','100 jogos nas Futeboladas',c.J,100],
    ['🗓️','Veterano','Jogou em 3 épocas',ep,3],['💪','Vencedor nato','50 vitórias',c.V,50],
    ['🔥','Em chamas','5 vitórias seguidas',c.bestW,5],['🧱','Muralha','8 jogos seguidos sem perder',c.bestU,8],
    ['🎖️','Capitão vencedor','10 vitórias como capitão',c.capW,10],['🏆','MVP','Eleito MVP de um jogo',c.mvp,1],['👑','Rei do MVP','Eleito MVP 5 vezes',c.mvp,5],
    ['⏱️','Pontual','Uma época com 15+ jogos sem atrasos',pont,1]].map(([i,t,d,v,o])=>({i,t,d,v:Math.min(v,o),o,ok:v>=o}))}
const isGold=n=>career(n).J>=50;
