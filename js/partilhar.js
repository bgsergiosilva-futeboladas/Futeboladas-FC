/* Futeboladas FC — imagens para partilhar (WhatsApp / Instagram) */
/* ---------- imagens para partilhar (WhatsApp / Instagram) ---------- */
const CV={red:'#b3141b',red2:'#7d0f14',gold:'#c9a04a',cream:'#fbf3e6',ink:'#241818',mute:'#8a7a72',win:'#2e8b57',draw:'#c9a04a',loss:'#b3141b'};
const DISP="'Anton', Impact, 'Arial Narrow', sans-serif",BODY="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
async function cvStart(W,H){try{await document.fonts.ready;await document.fonts.load('80px Anton')}catch(x){}
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.textBaseline='alphabetic';return [c,x]}
function cvLogo(){return new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=document.querySelector('.brand img').src})}
function cvFit(x,t,max,size,font,weight=''){let s=size;do{x.font=`${weight} ${s}px ${font}`;s-=2}while(x.measureText(t).width>max&&s>10);return t}
function cvWrap(x,t,X,Y,max,lh){const w=t.split(' ');let l='',y=Y;for(const p of w){const tt=l?l+' '+p:p;if(x.measureText(tt).width>max&&l){x.fillText(l,X,y);l=p;y+=lh}else l=tt}if(l)x.fillText(l,X,y);return y+lh}
function cvRound(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
async function cvHeader(x,W,sub,h=230){const g=x.createLinearGradient(0,0,W,h);g.addColorStop(0,CV.red);g.addColorStop(1,CV.red2);x.fillStyle=g;x.fillRect(0,0,W,h);
  x.fillStyle=CV.gold;x.fillRect(0,h-8,W,8);const lg=await cvLogo();if(lg)x.drawImage(lg,50,(h-140)/2-4,140,140);
  x.fillStyle='#fff';x.font=`64px ${DISP}`;x.fillText('FUTEBOLADAS FC',220,h/2+4);x.fillStyle='#f3d9a4';x.font=`600 32px ${BODY}`;x.fillText(sub,222,h/2+52)}
const htm=s=>String(s).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
/* jogo: equipas (antes) ou resultado + MVP + crónica (depois) — 1080×1350 */
/* escreve texto com quebra de linha até maxY; se não couber, corta com reticências. Devolve o y seguinte */
function cvWrapMax(x,t,X,Y,max,lh,maxY){const w=t.split(' ');let l='',y=Y;
  for(let k=0;k<w.length;k++){const tt=l?l+' '+w[k]:w[k];
    if(x.measureText(tt).width>max&&l){if(y+lh>maxY){let r=l;while(r&&x.measureText(r+'…').width>max)r=r.slice(0,-1);x.fillText(r.trimEnd()+'…',X,y);return {y:y+lh,cut:true}}x.fillText(l,X,y);l=w[k];y+=lh}else l=tt}
  if(l){x.fillText(l,X,y);y+=lh}return {y,cut:false}}
/* jogo: equipas (antes) ou resultado + MVP + crónica (depois) — 1080×1920, ecrã inteiro do telemóvel (stories/estados) */
async function imgJogo(g){const W=1080,H=1920,[c,x]=await cvStart(W,H);x.fillStyle=CV.cream;x.fillRect(0,0,W,H);
  const d=dobj(g.data);await cvHeader(x,W,DIA[d.getDay()].replace(/^./,m=>m.toUpperCase())+', '+fdt(g.data)+' · 21h00');
  const res=g.r,RL={V:'VITÓRIA',E:'EMPATE',D:'DERROTA'},INVR={V:'D',E:'E',D:'V'};
  const lab=k=>eqNome(g.coletes,k,g).toUpperCase();
  x.textAlign='center';x.fillStyle=CV.ink;x.font=`86px ${DISP}`;x.fillText(res?(res==='E'?'EMPATE':'RESULTADO FINAL'):'AS EQUIPAS',W/2,340);
  const BH=res?620:820,step=res?60:96,y0=res?595:560;
  const col=(k,X)=>{const t=g[k],r=res?(k==='a'?res:INVR[res]):null,win=r==='V';
    cvRound(x,X,380,450,BH,30);x.fillStyle=win?'#fff8e6':'#fff';x.fill();x.lineWidth=win?8:3;x.strokeStyle=win?CV.gold:'#e6d8cc';x.stroke();
    x.textAlign='center';x.fillStyle=CV.ink;cvFit(x,lab(k),410,52,DISP);x.fillText(lab(k),X+225,458);
    if(r){cvRound(x,X+125,480,200,56,28);x.fillStyle=r==='V'?CV.win:r==='E'?CV.draw:CV.loss;x.fill();x.fillStyle='#fff';x.font=`700 30px ${BODY}`;x.fillText((win?'🏆 ':'')+RL[r],X+225,518)}
    x.textAlign='left';let y=y0;t.forEach((n,i)=>{x.fillStyle=CV.ink;cvFit(x,shortName(n),330,res?38:44,BODY,'600');x.fillText(shortName(n),X+40,y);
      if(i===0&&g.modo!=='auto'&&n!==SUB){const w=x.measureText(shortName(n)).width;cvRound(x,X+52+w,y-32,40,40,20);x.fillStyle=CV.gold;x.fill();x.fillStyle='#fff';x.font=`800 24px ${BODY}`;x.fillText('C',X+63+w,y-4)}
      y+=step})};
  col('a',60);col('b',570);
  let y=380+BH+70;x.textAlign='left';
  if(res){const mv=MVP.win[g.id]||[],m=MVP.by[g.id];
    if(mv.length&&m&&!m.open){x.textAlign='center';x.fillStyle=CV.gold;x.font=`700 36px ${BODY}`;x.fillText('🏆 MVP: '+mv.map(shortName).join(' e ')+' · '+m.max+' votos',W/2,y);x.textAlign='left';y+=50}
    const C=cronica(g);
    if(C){/* 1.ª passagem só mede; a caixa da crónica fica do tamanho do texto, ao centro do espaço que sobra */
      const draw=(top,bot,dry)=>{const ft=x.fillText;if(dry)x.fillText=()=>{};let yy=top+62;x.fillStyle=CV.red;x.font=`800 24px ${BODY}`;x.fillText('CRÓNICA DA JORNADA',100,yy);yy+=58;
        x.fillStyle=CV.ink;x.font=`700 46px Georgia, 'Times New Roman', serif`;let r=cvWrapMax(x,C.titulo,100,yy,W-200,54,bot-40);yy=r.y+12;
        x.font=`32px Georgia, 'Times New Roman', serif`;x.fillStyle='#3a2c28';
        for(const p of C.P){if(r.cut||yy>bot-50)break;r=cvWrapMax(x,p,100,yy,W-200,44,bot-36);yy=r.y+14}
        if(dry)x.fillText=ft;return yy-top+20};
      const maxBot=H-100,need=Math.min(draw(y,maxBot,true),maxBot-y),top=y+Math.max(0,Math.floor((maxBot-y-need)/2)),bot=top+need;
      cvRound(x,60,top,W-120,bot-top,28);x.fillStyle='#fff';x.fill();x.fillStyle=CV.ink;x.fillRect(60,top,W-120,6);draw(top,bot,false)}}
  else{x.textAlign='center';x.fillStyle=CV.ink;x.font=`600 40px ${BODY}`;x.fillText('Quinta às 21h00 · '+(campo.nome||'FUT7 Palmeira'),W/2,y+10);x.fillStyle=CV.mute;x.font=`500 32px ${BODY}`;x.fillText('Vê na app em que equipa jogas ⚽',W/2,y+70);
    const k=classico(g.a,g.b);if(k){const t1=`⚔️ CLÁSSICO DA SEMANA`,t2=`${shortName(k.p)} vs ${shortName(k.q)}`,t3=`${k.v}–${k.d}${k.e?' ('+k.e+' empate'+(k.e>1?'s':'')+')':''} em ${k.j} jogos frente a frente`;
      cvRound(x,120,y+130,W-240,230,28);x.fillStyle='#fff';x.fill();x.fillStyle=CV.red;x.font=`800 26px ${BODY}`;x.fillText(t1,W/2,y+185);x.fillStyle=CV.ink;x.font=`64px ${DISP}`;cvFit(x,t2,W-300,64,DISP);x.fillText(t2,W/2,y+265);x.fillStyle=CV.mute;x.font=`500 28px ${BODY}`;x.fillText(t3,W/2,y+320)}}
  x.textAlign='center';x.fillStyle=CV.mute;x.font=`500 26px ${BODY}`;x.fillText('Futeboladas FC · '+(campo.nome||'FUT7 Palmeira'),W/2,H-40);return c}
/* tabela — 1080×1920 (ecrã inteiro do telemóvel) */
async function imgTabela(){const S=standings(games,roster,MVP.win),L=S.list.filter(s=>s.J>0),W=1080,H=Math.max(1920,330+L.length*52+120),[c,x]=await cvStart(W,H);
  x.fillStyle=CV.cream;x.fillRect(0,0,W,H);await cvHeader(x,W,'Classificação '+EPOCA+' · '+S.total+' jogos');
  const rh=Math.min(70,Math.floor((H-460)/Math.max(1,L.length)));let y=310;
  x.fillStyle=CV.mute;x.font=`700 24px ${BODY}`;x.textAlign='left';x.fillText('#',60,y);x.fillText('JOGADOR',130,y);x.textAlign='right';[['PTS',760],['J',850],['V',920],['E',980],['D',1030]].forEach(([t,X])=>x.fillText(t,X,y));y+=24;
  L.forEach((s,i)=>{const top=s.pos<=3;if(i%2===0){x.fillStyle='rgba(0,0,0,.035)';x.fillRect(40,y,W-80,rh)}
    const yy=y+rh/2+12;x.textAlign='left';x.fillStyle=top?CV.red:CV.ink;x.font=`${Math.round(rh*.62)}px ${DISP}`;x.fillText(s.pos,60,yy);
    x.fillStyle=CV.ink;cvFit(x,s.nome,540,Math.round(rh*.52),BODY,top?'700':'500');x.fillText(s.nome,130,yy);
    x.textAlign='right';x.fillStyle=top?CV.red:CV.ink;x.font=`800 ${Math.round(rh*.55)}px ${BODY}`;x.fillText(s.pts,760,yy);
    x.font=`500 ${Math.round(rh*.48)}px ${BODY}`;x.fillStyle=CV.ink;[[s.J,850],[s.V,920],[s.E,980],[s.D,1030]].forEach(([t,X])=>x.fillText(t,X,yy));y+=rh});
  x.textAlign='center';x.fillStyle=CV.mute;x.font=`500 26px ${BODY}`;x.fillText('Futeboladas FC · fut7 à quinta',W/2,H-40);return c}
/* campo do fim do jogo (como na Convocatória), equipa vencedora destacada — 1080×1920 (story do Instagram) */
async function imgCampo(t,date){const W=1080,H=1920,[c,x]=await cvStart(W,H);x.fillStyle=CV.cream;x.fillRect(0,0,W,H);
  LU_DATE=date;const d=dobj(date),res=luResult(t,date)||{};
  await cvHeader(x,W,DIA[d.getDay()].replace(/^./,m=>m.toUpperCase())+', '+fdt(date)+' · 21h00');
  const teams=[['a',t.a||[]],['b',t.b||[]]].map(([k,L])=>({k,L,col:t.coletes?t.coletes===k:null,win:res.k?res.k===k:null}));
  teams.sort((p,q)=>(q.col?1:0)-(p.col?1:0));
  const lbl=tm=>eqNome(t.coletes,tm.k,t),wi=res.k?teams.findIndex(tm=>tm.win):-1,wt=wi>=0?teams[wi]:null;
  x.textAlign='center';x.fillStyle=CV.ink;x.font=`86px ${DISP}`;x.fillText('FIM DO JOGO',W/2,340);
  /* campo */
  const X0=50,Y0=385,PW=W-100,PH=1190,P=(px,py)=>[X0+px/100*PW,Y0+py/100*PH],Q=(u,v)=>{const [a,b]=luPt(u,v);return P(a,b)};
  x.save();cvRound(x,X0,Y0,PW,PH,34);x.clip();{const g=x.createLinearGradient(0,Y0,0,Y0+PH);g.addColorStop(0,'#0d1a12');g.addColorStop(1,'#14301e');x.fillStyle=g;x.fillRect(X0,Y0,PW,PH)}
  const poly=(pts,close)=>{x.beginPath();pts.forEach(([u,v],i)=>{const [a,b]=Q(u,v);i?x.lineTo(a,b):x.moveTo(a,b)});if(close)x.closePath()};
  for(let i=0;i<12;i++){const a=i/12,b=(i+1)/12;poly([[0,a],[1,a],[1,b],[0,b]],true);x.fillStyle=i%2?'#2a7d43':'#2f8a4a';x.fill()}
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=3.5;x.lineJoin='round';
  poly([[0,0],[1,0],[1,1],[0,1]],true);x.stroke();poly([[0,.5],[1,.5]]);x.stroke();
  poly(Array.from({length:48},(_,i)=>{const a=i/48*Math.PI*2;return[.5+.16*Math.cos(a),.5+.075*Math.sin(a)]}),true);x.stroke();
  poly([[.26,0],[.26,.12],[.74,.12],[.74,0]]);x.stroke();poly([[.26,1],[.26,.88],[.74,.88],[.74,1]]);x.stroke();
  poly([[.4,0],[.4,.04],[.6,.04],[.6,0]]);x.stroke();poly([[.4,1],[.4,.96],[.6,.96],[.6,1]]);x.stroke();
  /* jogadores (de trás para a frente) */
  const all=[];teams.forEach((tm,ti)=>{const pos=luPos(tm,ti,date);tm.L.forEach((nm,i)=>all.push({tm,nm,i,p:pos[i]}))});
  all.sort((p,q)=>p.p[1]-q.p[1]);
  for(const o of all){const [px,py,sc]=o.p,[cx,cy]=P(px,py),k=sc*2.55,r=12*k,co=o.tm.col,win=o.tm.win===true,lose=o.tm.win===false;
    x.save();if(lose)x.globalAlpha=.72;
    if(win){x.save();x.shadowColor='rgba(255,216,74,.95)';x.shadowBlur=30*k/2.5;x.beginPath();x.arc(cx,cy,r+6*k/2.5*1.6,0,Math.PI*2);x.fillStyle='#ffd84a';x.fill();x.restore()}
    x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=8;x.shadowOffsetY=4;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fillStyle=co?'#f2c200':'#c81d24';x.fill();x.restore();
    x.lineWidth=2.2*k;x.strokeStyle='#fff';x.beginPath();x.arc(cx,cy,r-1.1*k,0,Math.PI*2);x.stroke();
    if(o.i===0){x.fillStyle=co?'#2a2000':'#fff';x.font=`900 ${Math.round(11*k)}px Georgia, serif`;x.textAlign='center';x.fillText('C',cx,cy+4*k)}
    const nm=(win?'🏆 ':'')+shortName(o.nm),fs=Math.round(14*k);x.font=`800 ${fs}px ${BODY}`;const tw=x.measureText(nm).width,bw=tw+14*k,bh=fs+9*k;
    let bx=cx-bw/2;bx=Math.max(X0+8,Math.min(X0+PW-8-bw,bx));const by=cy+r+4*k;
    x.save();x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=8;x.shadowOffsetY=3;cvRound(x,bx,by,bw,bh,5*k);x.fillStyle=co?'#1d1214':'#fff';x.fill();x.restore();
    x.fillStyle=co?'#ffe066':'#1d1214';x.textAlign='left';x.fillText(nm,bx+7*k,by+bh/2+fs*.36);x.restore()}
  if(wt){const top=wi===0,bt='🏆 VENCEDORES';x.font=`40px ${DISP}`;const bw=x.measureText(bt).width+48,bh=64,by=top?Y0+22:Y0+PH-22-bh;
    x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=14;x.shadowOffsetY=5;cvRound(x,X0+22,by,bw,bh,32);const g=x.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,'#ffe27a');g.addColorStop(1,'#c9a04a');x.fillStyle=g;x.fill();x.restore();
    x.fillStyle='#2a1a00';x.textAlign='left';x.fillText(bt,X0+46,by+bh/2+15)}
  x.restore();
  /* faixa do resultado */
  const fy=Y0+PH+30,fh=150,bg=!wt?'#1d1214':wt.col?'#f2c200':'#c81d24',fg=wt&&wt.col?'#2a2000':'#fff';
  cvRound(x,X0,fy,PW,fh,26);x.fillStyle=bg;x.fill();x.textAlign='center';x.fillStyle=fg;
  x.font=`800 28px ${BODY}`;x.globalAlpha=.8;x.fillText('RESULTADO FINAL',W/2,fy+52);x.globalAlpha=1;
  const rt=wt?'🏆 Ganhou a '+lbl(wt):'🤝 Empate entre as duas equipas';cvFit(x,rt,PW-60,62,DISP);x.fillText(rt,W/2,fy+122);
  /* MVP, se já fechou */
  const g=games.find(z=>z.data===date),mv=g?MVP.win[g.id]||[]:[],m=g&&MVP.by[g.id];
  if(mv.length&&m&&!m.open){x.fillStyle=CV.gold;cvFit(x,'🏆 MVP: '+mv.map(shortName).join(' e ')+' · '+m.max+' votos',W-120,38,BODY,'700');x.fillText('🏆 MVP: '+mv.map(shortName).join(' e ')+' · '+m.max+' votos',W/2,fy+fh+62)}
  x.textAlign='center';x.fillStyle=CV.mute;x.font=`500 26px ${BODY}`;x.fillText('Futeboladas FC · '+(campo.nome||'FUT7 Palmeira'),W/2,H-40);return c}
async function partilharImg(c,nome,texto){
  const b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b)return note('Não foi possível criar a imagem.');
  const f=new File([b],nome,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:texto||''})}catch(x){}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);note('Imagem guardada. Partilha-a no WhatsApp.')}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-shg],[data-shtab],[data-shconv],[data-shcampo]');if(!b)return;e.preventDefault();b.disabled=true;
  try{if(b.dataset.shg){const g=games.find(x=>x.id===b.dataset.shg);if(g)await partilharImg(await imgJogo(g),'futeboladas-'+g.data+'.png')}
    else if(b.dataset.shtab!==undefined)await partilharImg(await imgTabela(),'futeboladas-tabela.png')
    else if(b.dataset.shcampo!==undefined){const t=eqEfetivas(cdate);if(t&&t.a)await partilharImg(await imgCampo(t,cdate),'futeboladas-campo-'+cdate+'.png','Fim do jogo nas Futeboladas ⚽ #Futeboladas')}
    else{const t=eqEfetivas(cdate);if(t&&t.a)await partilharImg(await imgJogo({data:cdate,a:t.a,b:t.b,coletes:t.coletes,modo:'auto'}),'futeboladas-equipas-'+cdate+'.png')}}
  finally{b.disabled=false}});
