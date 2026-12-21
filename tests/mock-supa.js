// Mock de supa.js para os testes (tests/app.e2e.js): dados fictícios em memória, sem Supabase. ?u=0 admin, ?u=5 jogador.
const N=['Sérgio Silva','Rui Monteiro','André Costa','Jorge Lima','Litos','Rui Soares','Igor Pinto','Kevin Sousa','Tiago Reis','Bruno Dias','Nuno Faria','Hugo Matos','Pedro Alves','Miguel Rocha','Filipe Cruz','Daniel Gomes','Carlos Neves','Vítor Pires'];
const store=new Map(),k=(c,i)=>c+'/'+i;
const put=(c,i,d)=>store.set(k(c,i),d);
put('config','plantel',{roster:N.map(n=>({nome:n,ativo:true}))});
const acc={};N.forEach((n,i)=>acc['u'+i]={jogador:n,papeis:i===0?['admin']:i===1?['apontador']:['jogador']});
put('config','acessos',{map:acc});
const jog={};N.forEach((n,i)=>jog[n]=1+((i*7)%5));put('config','skills',{jog,subs:{}});
put('config','campo',{nome:'Campo FUT7',morada:'Rua de Entrecampos 91, 4700-700 Braga',lat:41.57,lon:-8.42});
put('config','caixa',{saldo:120});
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const R=['V','E','D'];
let d=new Date(2026,8,10,12);
while(d<new Date(2026,11,12)){const id=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const p=[...N].sort(()=>rnd()-.5).slice(0,14);
  put('jogos','g'+id.replace(/-/g,''),{data:id,a:p.slice(0,7),b:p.slice(7),r:R[Math.floor(rnd()*3)],coletes:'a',modo:'auto',atr:rnd()<.3?[p[3]]:[]});
  d.setDate(d.getDate()+7)}
put('jogos','g20261224',{data:'2026-12-24',cancelado:true,prev:true,motivo:'Consoada'});
// convocatória da semana (17 dez): 12 vão, 2 não vão
N.forEach((n,i)=>{const v={jogador:n,v:{}};if(i<12)v.v['2026-12-17']={vai:true,t:Date.UTC(2026,11,14,10,i)};else if(i<14)v.v['2026-12-17']={vai:false,t:Date.UTC(2026,11,14,11,i)};put('votos','u'+i,v)});
put('conv','2026-12-17',{subs:[{nome:'Zé Manel',t:Date.UTC(2026,11,14,12)}]});
put('pagamentos','2026-11',Object.fromEntries(N.slice(0,10).map(n=>[n,{v:15,t:Date.UTC(2026,10,5)}])));
put('historico','2025-26',{epoca:'2025/26',lista:[]});
const L=new Map();
const snapDoc=p=>{const d=store.get(p);return{exists:d!==undefined,id:p.split('/')[1],data:()=>d}};
const snapCol=c=>({docs:[...store.keys()].filter(x=>x.startsWith(c+'/')).sort().map(x=>({id:x.slice(c.length+1),data:()=>store.get(x)}))});
const fire=p=>{const c=p.split('/')[0];for(const [key,fs] of L)if(key===p||key===c)for(const f of fs)setTimeout(()=>f(key.includes('/')?snapDoc(key):snapCol(key)),0)};
const on=(key,cb,mk)=>{if(!L.has(key))L.set(key,new Set());L.get(key).add(cb);setTimeout(()=>cb(mk()),0);return()=>L.get(key).delete(cb)};
const db={doc(p){return{async set(d){store.set(p,d);fire(p)},async delete(){store.delete(p);fire(p)},onSnapshot(cb){return on(p,cb,()=>snapDoc(p))}}},
  collection(c){return{onSnapshot(cb){return on(c,cb,()=>snapCol(c))}}}};
window.SB={rpc:async()=>({data:null,error:{message:'mock'}}),from:()=>{const q={select:()=>q,eq:()=>q,in:()=>q,order:()=>q,limit:()=>q,maybeSingle:async()=>({data:null}),then:r=>r({data:[],error:null})};return q},storage:{from:()=>({getPublicUrl:()=>({data:{publicUrl:''}}),list:async()=>({data:[]})})},functions:{invoke:async()=>({data:null})}};
window.FB={sair:()=>{},email:()=>'teste@exemplo.pt',vapid:''};
const a=document.getElementById('auth');if(a)a.remove();
window.__fbReady({db,U:{async profiles(){return{}}},me:(()=>{const u=new URLSearchParams(location.search).get('u')||'0';return{id:'u'+u,owner:u==='0'}})()});
