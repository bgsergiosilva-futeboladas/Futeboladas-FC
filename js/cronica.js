/* Futeboladas FC — crónica da jornada */
/* ---------- crónica da jornada: um pequeno artigo de jornal escrito a partir dos factos do jogo ---------- */
function cronicaFactos(g){if(!g||!played(g))return null;
  const G=careerGames(),i=G.findIndex(x=>x.id===g.id);if(i<0)return null;
  const antes=G.slice(0,i),F={g,serieV:[],fimD:[],serieD:[],fimV:[],marcos:[]};
  F.cap={a:g.modo==='auto'||g.a[0]===SUB?null:g.a[0],b:g.modo==='auto'||g.b[0]===SUB?null:g.b[0]};
  /* sem registo de coletes (jogos antigos): identifica a equipa pelo capitão, ou pelo primeiro jogador da lista */
  const ref=k=>F.cap[k]||g[k].find(n=>n!==SUB)||'';
  const lab=k=>g.coletes?(g.coletes===k?'Equipa Coletes':'Equipa S/ Coletes'):'equipa do '+shortName(ref(k));
  F.lab={a:lab('a'),b:lab('b')};
  if(g.r!=='E'){F.w=g.r==='V'?'a':'b';F.l=F.w==='a'?'b':'a';
    const S=compute(games.filter(x=>played(x)&&x.data<g.data),roster,MVP.win),ppj=n=>{const x=S.list.find(y=>y.nome===n);return x&&x.J>=3?x.pts/x.J:null};
    const med=t=>{const v=t.map(ppj).filter(x=>x!=null);return v.length>=4?v.reduce((a,b)=>a+b,0)/v.length:null};
    const mw=med(g[F.w]),ml=med(g[F.l]);if(mw!=null&&ml!=null&&ml-mw>=0.35)F.surpresa=true}
  const m=MVP.by[g.id];F.mvp=(MVP.win[g.id]||[]).length&&m&&!m.open?{n:MVP.win[g.id],v:m.max}:null;
  for(const n of [...g.a,...g.b]){if(n===SUB||!inRoster(n))continue;const k=sideOf(g,n),r=resOf(g,k);
    const seq=antes.filter(x=>sideOf(x,n)).map(x=>resOf(x,sideOf(x,n)));let pv=0;for(let j=seq.length-1;j>=0&&seq[j]===seq[seq.length-1];j--)pv++;const pt=seq[seq.length-1],J=seq.length+1;
    if([50,100,150,200].includes(J))F.marcos.push([n,J]);
    if(r==='V'&&pt==='V'&&pv+1>=3)F.serieV.push([n,pv+1]);
    if(r!=='D'&&pt==='D'&&pv>=3)F.fimD.push([n,pv]);
    if(r==='D'&&pt==='D'&&pv+1>=4)F.serieD.push([n,pv+1]);
    if(r==='D'&&pt==='V'&&pv>=4)F.fimV.push([n,pv])}
  F.serieV.sort((a,b)=>b[1]-a[1]);
  /* conquistas desbloqueadas neste jogo (comparando a carreira antes e depois dele); "Pontual" fica de fora: só se sabe no fim da época */
  F.conq=[];const Gd=G.slice(0,i+1);
  for(const n of [...g.a,...g.b]){if(n===SUB||!inRoster(n))continue;
    const antesOk=new Set(conquistas(career(n,antes)).filter(x=>x.ok).map(x=>x.t)),depois=career(n,Gd);
    const novas=conquistas(depois).filter(x=>x.ok&&!antesOk.has(x.t)&&x.t!=='Pontual');
    if(novas.length)F.conq.push([n,novas,depois])}
  const before=standings(games.filter(x=>played(x)&&x.data<g.data),roster,MVP.win).list[0],after=standings(games.filter(x=>played(x)&&x.data<=g.data),roster,MVP.win).list[0];
  if(before&&after&&before.nome!==after.nome&&after.pts>0)F.lider=after.nome;
  F.atr=(g.atr||[]).filter(n=>n!==SUB);F.des=(g.des||[]).filter(n=>n!==SUB&&!sideOf(g,n));F.desm=g.desm||{};F.i=i;F.mes=+g.data.slice(5,7);
  F.jornada=games.filter(x=>played(x)&&x.data<=g.data).length;
  if(F.w&&before&&F.jornada>=4&&g[F.l].includes(before.nome))F.liderCaiu=before.nome;
  /* capitão vencedor: vingança (perdeu da última vez que foi capitão) e registo como capitão */
  const cw=F.w?F.cap[F.w]:null;
  if(cw){const pr=[...antes].reverse().find(x=>x.capA===cw||x.capB===cw);const ka=pr&&(pr.capA===cw?'a':'b');if(pr&&resOf(pr,ka)==='D'&&(ka==='a'?pr.capB:pr.capA)===F.cap[F.l])F.vinganca=cw;
    const cc=career(cw,Gd);F.capV=[cw,cc.capW,cc.capJ]}
  /* estreias e regressos depois de 6+ semanas sem jogar */
  F.estreia=[];F.regresso=[];
  for(const n of [...g.a,...g.b]){if(n===SUB||!inRoster(n))continue;const pg=[...antes].reverse().find(x=>sideOf(x,n));
    if(!pg)F.estreia.push(n);else{const d=(dobj(g.data)-dobj(pg.data))/864e5;if(d>=42)F.regresso.push([n,Math.round(d/7)])}}
  return F}
function cronica(g){const F=cronicaFactos(g);if(!F)return null;
  const lista=L=>L.length<=1?L.join(''):L.slice(0,-1).join(', ')+' e '+L[L.length-1];
  /* escolha rotativa: cada jogo avança uma posição em cada lista, por isso dois jogos seguidos nunca usam a mesma frase do mesmo sítio */
  const I=F.i;let u=0;const pick=a=>{a=a.filter(Boolean);const s=u++;return a[(I+s*5+s*s*3)%a.length]};
  const sh=shortName,dd=DIA[dobj(g.data).getDay()],dia=dd==='sábado'||dd==='domingo'?dd:dd+'-feira';
  const D2=dia[0].toUpperCase()+dia.slice(1),dm=`${+g.data.slice(8)} de ${MES[+g.data.slice(5,7)-1].toLowerCase()}`,mes=F.mes;
  const E=k=>F.lab[k]+(g.coletes&&F.cap[k]?` do ${sh(F.cap[k])}`:''),A=k=>'a '+E(k),DA=k=>'da '+E(k),AA=k=>'à '+E(k),NA=k=>'na '+E(k);
  const up=s=>s[0].toUpperCase()+s.slice(1);
  const quando=pick([`${D2}, ${dm}, 21h`,`Mais uma ${dia} à noite no FUT7 Palmeira`,`${D2} à noite, catorze almas e uma bola`,`Noite de ${dia} em Palmeira`,`Jornada ${F.jornada}, ${dm}`,`${D2}, relva sintética e frio nas canelas`.replace(' e frio nas canelas',mes>=11||mes<=3?' e frio nas canelas':' e calor de balneário'),`Em Palmeira, ${dm}`,`${D2}, hora do jantar para uns, hora da bola para nós`]);
  const sazonal=pick(mes===12?['Prenda de Natal antecipada para uns, carvão para outros.','O Pai Natal tomou nota de quem se portou bem.','']:mes===1?['Ano novo, desculpas velhas.','A dieta de janeiro ficou à porta do campo.','']:mes>=6&&mes<=8?['Com este calor, só os fortes aguentaram.','Verão, suor e um cheiro a protetor solar no balneário.','']:['','','']);
  let titulo;const P1=[],P2=[],P3=[];
  if(!F.w){titulo=pick(['Ninguém quis ir para casa triste','Empate: todos contentes, ninguém satisfeito','Muito suor, zero vencedores','Paz no balneário','Tudo empatado e ninguém a pedir prolongamento','Um empate para a fotografia','Divisão de bens em Palmeira','Ninguém ganhou, ninguém perdeu, todos jantaram']);
    P1.push(pick([`${quando}: ${A('a')} e ${A('b')} andaram uma hora a correr para no fim ficar tudo igual.`,`${quando}. ${up(A('a'))} e ${A('b')} acabaram como começaram: empatadas.`,`Empate em Palmeira. ${up(A('a'))} e ${A('b')} dividiram os pontos e as dores musculares.`,`${quando}: nem ${A('a')} nem ${A('b')} conseguiram desatar o nó.`,`Foi preciso uma hora inteira para provar que ${A('a')} e ${A('b')} valem exatamente o mesmo.`]));
    P1.push(pick(['Ao menos a cerveja sabe igual para todos.','Um empate daqueles que ninguém festeja nem lamenta.','O árbitro, se houvesse, agradecia.','Cada um foi para casa convencido de que merecia ganhar.','Para a semana há desempate, dizem eles.','No grupo já há quem jure que a bola entrou.',sazonal]))}
  else{const W=F.w,L=F.l;
    titulo=F.surpresa?pick([`Contra tudo e contra todos: a ${F.lab[W]} ganha`,`Tomba-gigantes! A ${F.lab[W]} faz das suas`,`Ninguém dava nada por eles`,`David 1, Golias 0`,`Os azarões levam a melhor`,`Surpresa em Palmeira`])
      :F.vinganca?pick([`A vingança do ${sh(F.vinganca)}`,`${sh(F.vinganca)} dá a volta por cima`,`Contas ajustadas para o ${sh(F.vinganca)}`,`O ${sh(F.vinganca)} não esqueceu`])
      :F.liderCaiu&&F.lider?pick([`O ${sh(F.liderCaiu)} perde a coroa`,`Líder ao tapete`,`Cai o rei da tabela`])
      :pick([`A ${F.lab[W]} manda ${dd==='sábado'||dd==='domingo'?'no '+dd:'na '+dd}`,`Festa na ${F.lab[W]}`,`A ${F.lab[W]} leva os três pontos`,`Noite de ${dia} é da ${F.lab[W]}`,`A ${F.lab[W]} sai a sorrir`,`Ganhou a ${F.lab[W]} e ninguém se queixa (quase)`,`Vitória da ${F.lab[W]} em Palmeira`,`A ${F.lab[W]} faz a festa`,`Três pontos e muita conversa`]);
    const v=pick([`despachou ${A(L)}`,`passou por cima ${DA(L)}`,`levou a melhor sobre ${A(L)}`,`não deu hipóteses ${AA(L)}`,`bateu ${A(L)}`,`mandou ${A(L)} para casa mais cedo`,`deu uma lição ${AA(L)}`,`venceu ${A(L)} sem pedir licença`,`ganhou ${AA(L)}`]);
    const est=I%3;
    if(est===0)P1.push(`${quando}: ${A(W)} ${v}.`);
    else if(est===1)P1.push(`${up(A(W))} ${v}. ${quando}, ${pick(['nada de novo: alguém tinha de ganhar.','e foi assim que aconteceu.','registe-se para a posteridade.','e já há quem peça a repetição.'])}`);
    else P1.push(`${pick(['Resultado da noite','Contas feitas','Apito final','Ponto da situação'])}: ${A(W)} ${v}. ${quando}.`);
    if(F.surpresa)P1.push(pick(['E atenção, que nas contas dos pontos por jogo eram os menos favoritos.','No papel eram os mais fracos. Felizmente ninguém joga em papel.','Os números diziam o contrário, mas os números nunca calçaram umas chuteiras.','Quem fez as apostas antes do jogo está agora calado.','A estatística foi de férias e eles aproveitaram.']));
    else if(F.liderCaiu&&!F.lider&&I%2)P1.push(pick([`Nem com o líder ${sh(F.liderCaiu)} do lado ${DA(L)} houve salvação.`,`O ${sh(F.liderCaiu)}, líder da tabela, estava ${NA(L)} e não chegou para segurar o barco.`]));
    else P1.push(pick([`Do lado ${DA(L)}, já se ouvia a frase do costume: "para a semana é que é".`,`${up(A(L))} ainda está a tentar perceber o que aconteceu.`,`${up(A(L))} saiu de cabeça baixa e com promessas de vingança.`,`No balneário ${DA(L)} discutiu-se tática, sorte e o estado da relva.`,`${up(A(L))} jura que o campo estava inclinado.`,`${up(A(L))} já marcou reunião de emergência no grupo.`,sazonal,'']));
    if(F.vinganca){const o=sh(F.cap[F.l]);P1.push(pick([`O ${sh(F.vinganca)} tinha perdido o último duelo de capitães com o ${o}. Desta vez riu-se por último.`,`Da última vez, o ${o} levou a melhor sobre o ${sh(F.vinganca)}. Contas ajustadas.`,`O ${sh(F.vinganca)} trazia a última derrota contra o ${o} atravessada. Já está resolvido.`]))}
    if(F.capV&&([10,20,25,30,40,50].includes(F.capV[1])||F.capV[1]>=3&&F.capV[1]===F.capV[2]))P1.push(F.capV[1]===F.capV[2]?`O ${sh(F.capV[0])} vai em ${F.capV[1]} jogos como capitão e ganhou-os todos. Alguém lhe dê a braçadeira para sempre.`:`É a ${F.capV[1]}.ª vitória do ${sh(F.capV[0])} como capitão.`)}
  if(F.mvp){const n=F.mvp.n,v=F.mvp.v+' voto'+(F.mvp.v>1?'s':'');
    if(n.length===1){const m=sh(n[0]);titulo+=pick([`, ${m} de estrela`,`. ${m} em modo craque`,` e ${m} rouba o show`,`, com ${m} ao comando`,``,``]);
      P1.push(pick([`O craque da noite foi o ${n[0]}: ${v} e o MVP no bolso. Vai ser insuportável no grupo durante uma semana.`,`${n[0]} esteve noutro campeonato e os colegas reconheceram: ${v} e MVP.`,`MVP para o ${n[0]}, com ${v}. Diz-se que já está a treinar o discurso de agradecimento.`,`A malta votou e o MVP foi para o ${n[0]} (${v}). A mãe dele já sabe.`,`${n[0]} levou o MVP com ${v}. Os outros votos andam a ser investigados.`,`O MVP é do ${n[0]}, ${v}. Já pediu que lhe chamem "mister".`,`Prémio de melhor em campo: ${n[0]}, com ${v}. Merecido, dizem uns; comprado, dizem outros.`]))}
    else P1.push(pick([`O MVP foi a meias entre ${lista(n)}, com ${v} cada. Partilhar é bonito, mas a taça só há uma.`,`Empate no MVP: ${lista(n)}, ${v} para cada. Vão ter de decidir aos pontapés de penálti.`]))}
  /* estreias, regressos, tabela e séries: a partir daqui a rotação recomeça num ponto fixo, para o texto não mudar quando sai o MVP */
  u=30;
  if(F.estreia.length)P2.push(F.estreia.length>1?`Estreias na casa: ${lista(F.estreia.map(sh))}. Bem-vindos, a quota é paga até dia 8.`:pick([`Estreia para o ${sh(F.estreia[0])}. Bem-vindo ao grupo, a quota é paga até dia 8.`,`Primeiro jogo do ${sh(F.estreia[0])} nas Futeboladas. Sobreviveu, o que já é bom sinal.`,`Cara nova em Palmeira: o ${sh(F.estreia[0])} estreou-se. Que seja o primeiro de muitos.`]));
  for(const [n,s] of F.regresso.slice(0,2))P2.push(pick([`Regresso do ${sh(n)}, que não aparecia há ${s} semanas. A ferrugem notou-se, ou não.`,`O ${sh(n)} voltou ao fim de ${s} semanas. Já tínhamos posto a foto no pacote de leite.`,`${s} semanas depois, o ${sh(n)} lembrou-se do caminho para Palmeira.`]));
  if(F.lider)P2.push(pick([`Na tabela há novo dono da cadeira: o ${F.lider} sobe ao primeiro lugar e já anda de peito feito.`,`Mudança no topo: ${F.lider} é o novo líder. A coroa pesa, mas fica-lhe bem.`,`O ${F.lider} é o novo primeiro da tabela. Prints já a circular no grupo.`,`Há novo líder: ${F.lider}. Quanto tempo aguenta lá em cima? Apostas abertas.`]));
  if(F.serieV.length){const [n,k]=F.serieV[0],o=F.serieV.slice(1);
    P2.push(pick([`O ${sh(n)} está on fire: ${k} vitórias seguidas. Alguém o pare, por favor.`,`${sh(n)} não sabe o que é perder há ${k} jogos e já se nota na maneira como entra no campo.`,`${k} vitórias seguidas para o ${sh(n)}. Comprem-lhe um bilhete do Euromilhões.`,`O ${sh(n)} soma ${k} vitórias seguidas. Os capitães já se atropelam para o escolher.`,`${k} seguidas para o ${sh(n)}. A este ritmo pede aumento.`])+(o.length?` Também em boa onda: ${lista(o.map(([n,k])=>sh(n)+' ('+k+')'))}.`:''))}
  for(const [n,k] of F.fimV)P2.push(pick([`Acabou a festa do ${sh(n)}: a série de ${k} vitórias foi à vida.`,`O ${sh(n)} vinha com ${k} vitórias seguidas e esta noite voltou à terra.`,`${k} vitórias seguidas e depois isto. O ${sh(n)} afinal é humano.`]));
  for(const [n,k] of F.fimD)P2.push(pick([`Aleluia para o ${sh(n)}! Acabou o pesadelo de ${k} derrotas seguidas.`,`O ${sh(n)} já pode voltar a sorrir: ${k} derrotas depois, lá voltou a não perder.`,`Fim da maldição para o ${sh(n)}, que vinha de ${k} derrotas. Já pode desbloquear o telemóvel no grupo.`]));
  for(const [n,k] of F.serieD.filter(([,k])=>[4,6,8,10,12,15,20].includes(k)))P2.push(pick([`O ${sh(n)} vai em ${k} derrotas seguidas. Força, campeão, a maré há de virar.`,`${k} derrotas seguidas para o ${sh(n)}. Há quem fale em trocar de chuteiras.`,`O ${sh(n)} soma ${k} derrotas seguidas, mas continua a aparecer. Isso é que é amor à camisola.`]));
  /* marcos de jogos com um retrato bem-disposto do jogador */
  const retrato=(n,c)=>{const pv=c.V/c.J,dr=duplasRivais(c),f=[];
    f.push(`${c.V} vitórias em ${c.J} jogos (${pct(pv)}), ${pv>=.55?pick(['números de quem não veio só para fazer exercício','o que nesta casa já é dizer muito']):pv<.4?pick(['e a vitória ainda lhe deve umas quantas visitas','prova viva de que o importante é participar']):pick(['equilibrado como um 0-0 em janeiro','nem carne nem peixe, mas sempre presente','a meio caminho entre a glória e o balneário calado'])}`);
    if(dr.dupla&&dr.carrasco&&dr.dupla[0]===dr.carrasco[0])f.push(`o ${sh(dr.dupla[0])} é ao mesmo tempo a dupla de eleição e o carrasco de serviço (amigos, amigos, bola à parte)`);
    else{if(dr.dupla)f.push(`a alma gémea em campo é o ${sh(dr.dupla[0])}`);if(dr.carrasco)f.push(`o carrasco de estimação é o ${sh(dr.carrasco[0])}`)}
    if(c.mvp)f.push(`já foi MVP ${c.mvp} ${c.mvp>1?'vezes, por isso não estranhem se pedir para marcar os livres':'vez e ainda fala disso'}`);
    if(c.atr>=3)f.push(`${c.atr} atrasos, mas o trânsito de Braga tem as costas largas`);else if(c.atr===0)f.push('nunca chegou atrasado, um exemplo para o balneário');
    return lista(f)};
  for(const [n,J] of F.marcos){const c=(F.conq.find(x=>x[0]===n)||[])[2]||career(n);
    P3.push(`🎉 E há bolo! O ${n} chegou aos ${J} jogos${J===50?' e entra no clube dos Membros Gold':J===100?' e já é oficialmente uma Lenda do grupo':''}. O currículo em resumo: ${retrato(n,c)}.`)}
  /* outras conquistas individuais desbloqueadas neste jogo */
  const outras=F.conq.map(([n,L])=>[n,L.filter(x=>!['Membro Gold','Lenda'].includes(x.t))]).filter(([,L])=>L.length);
  if(outras.length){const by={};for(const [n,L] of outras)for(const x of L)(by[x.t]=by[x.t]||{x,n:[]}).n.push(sh(n));
    const fr=Object.values(by).map(({x,n})=>`«${x.t}» (${x.d[0].toLowerCase()+x.d.slice(1)}) para ${n.length>4?n.length+' jogadores de uma vez':lista(n)}`);
    P3.push(pick(['Medalhas novas no peito: ','Para a vitrine: ','Conquistas desbloqueadas: '])+lista(fr)+'.')}
  /* quem disse que vinha e desistiu: uma boca de balneário, sem maldade (ponto fixo da rotação: não muda com o MVP nem com as conquistas) */
  u=60;
  const des=F.des.map(sh),mo=n=>{const m=String(F.desm[n]||'').trim().replace(/[.!…\s]+$/,'');return m?'«'+m+'»':''},comM=F.des.filter(n=>mo(n));
  if(comM.length===1&&des.length===1){const n=sh(comM[0]),m=mo(comM[0]);P3.push(pick([`O ${n} desistiu. Justificação oficial: ${m}. O júri ainda está a deliberar se aceita.`,`Desistência da semana: o ${n}, com o motivo ${m}. Já há quem peça atestado médico.`,`O ${n} estava convocado e saiu com esta: ${m}. Fica registado, para memória futura e para gozo eterno.`,`${m}: foi esta a desculpa do ${n} para faltar. O grupo deu nota 3 em 10 à criatividade.`,`O ${n} não veio porque ${m}. Acreditamos todos, claro. Claro.`,`Motivo apresentado pelo ${n} para desistir: ${m}. Em Palmeira ainda se ouvem as gargalhadas.`]))}
  else if(comM.length>=1&&des.length<=4){const L=F.des.map(n=>mo(n)?`o ${sh(n)} (${mo(n)})`:`o ${sh(n)} (sem desculpa, pelo menos é honesto)`);
    P3.push(pick([`Desculpas da semana: ${lista(L)}. Uma comissão independente vai avaliar a originalidade.`,`Os desistentes e as suas razões: ${lista(L)}. Quem acreditar em todas paga a próxima rodada.`,`Para memória futura ficam os desistentes ${lista(L)}. A criatividade está em alta, a presença nem por isso.`]))}
  else if(des.length===1){const n=des[0];P3.push(pick([`Uma palavra para o ${n}, que disse que vinha e depois desistiu. A desculpa oficial ainda está a ser redigida.`,`O ${n} carregou no «Vou» e depois no «Não vou». Fontes próximas falam numa lesão grave no dedo do telemóvel.`,`Desistência da semana: o ${n}. O sofá agradece a companhia.`,`O ${n} estava confirmado e mudou de ideias. Consta que a sogra marcou jantar à última hora.`,`O ${n} confirmou, desconfirmou e ficou em casa. Ninguém perguntou por ele, mas fica registado.`,`O ${n} desistiu a meio da semana. Diz que foi trabalho; o grupo diz que foi medo.`]))}
  else if(des.length>1&&des.length<=4)P3.push(pick([`Menção honrosa para os desistentes da semana: ${lista(des)}. Disseram que vinham, mas o sofá foi mais convincente.`,`${lista(des)} disseram «Vou» e depois evaporaram-se. Já foi aberto um inquérito no grupo.`,`Os desistentes de serviço: ${lista(des)}. Prometeram vir com a mesma convicção com que se promete ir ao ginásio em janeiro.`,`Lista dos que fugiram à chamada: ${lista(des)}. Consta que houve um surto de constipações repentinas.`]));
  else if(des.length>4)P3.push(pick([`${des.length} desistências esta semana. Se isto fosse a tropa, havia castigo para todos.`,`${des.length} jogadores disseram que vinham e depois arranjaram melhor programa. A convocatória agradece o exercício de paciência.`]));
  /* quiz da semana anterior (já fechado no domingo): quem acertou e quem falhou */
  const qz=cronicaQuiz(g);if(qz){const {q,ok,no,tempo}=qz,certa=quizLbl(q.ok),nos=no.filter(n=>!tempo.includes(n));
    let t=pick([`No quiz da semana passada a pergunta era «${q.txt}» A resposta certa: ${certa}.`,`Quiz da semana passada: «${q.txt}» Resposta: ${certa}.`,`A pergunta do quiz da semana passada foi «${q.txt}» E a resposta era ${certa}.`])+' ';
    if(!ok.length)t+=pick([`Ninguém acertou. ${lista(no)} tentaram, mas a memória já não é o que era.`,`Zero acertos. O grupo conhece-se tão bem como se conhece o regulamento do fora de jogo.`,`Ninguém acertou. Para a próxima, há quem prometa ler a tabela antes de dormir.`]);
    else if(ok.length===1)t+=pick([`Só o ${ok[0]} acertou e já pediu para ser tratado por professor.`,`O ${ok[0]} foi o único a acertar. Ou estudou, ou espreitou.`,`Acertou o ${ok[0]}, sozinho. Diz que sabe mais do grupo do que o próprio grupo.`]);
    else if(ok.length<=5)t+=pick([`Acertaram ${lista(ok)}. Sabem tudo do grupo, menos onde fica a baliza.`,`${lista(ok)} acertaram. Há quem decore estatísticas em vez de trabalhar.`,`Nota máxima para ${lista(ok)}. Os outros já pediram revisão da prova.`]);
    else t+=pick([`${ok.length} acertaram. Era fácil, dizem eles agora.`,`${ok.length} acertaram. Afinal há quem preste atenção às quintas.`]);
    if(nos.length&&ok.length){t+=' ';t+=nos.length===1?pick([`Quem falhou foi o ${nos[0]}. Jura que tocou na opção errada sem querer.`,`O ${nos[0]} falhou e já culpa o ecrã do telemóvel.`,`O ${nos[0]} errou com uma convicção que impressiona.`]):nos.length<=5?pick([`Do outro lado, ${lista(nos)} falharam. Fica a dúvida se conhecem o grupo onde jogam.`,`${lista(nos)} erraram. Para a semana há mais, e o cábula não ajuda.`,`${lista(nos)} falharam em bloco. Pelo menos são consistentes.`]):pick([`${nos.length} falharam. A memória coletiva está pela hora da morte.`,`${nos.length} erraram. Era de escolha múltipla, convém lembrar.`])}
    if(tempo.length)t+=' '+(tempo.length===1?pick([`O ${tempo[0]} deixou acabar o tempo. Ainda deve estar a pensar.`,`O ${tempo[0]} carregou em «Começar» e foi buscar um café. Os dois minutos não esperaram.`]):pick([`${lista(tempo)} deixaram acabar o tempo. Os dois minutos passaram a voar.`,`${lista(tempo)} ficaram a olhar para o relógio até ele chegar a zero.`]));
    P3.push(t)}
  /* quem não respondeu à convocatória a tempo: só gozo, sem perder pontos */
  {const M=semResposta(g.data).map(sh);u=90;
   if(M.length===1){const n=M[0];P3.push(pick([`O ${n} nem se deu ao trabalho de responder à convocatória. Dois botões, «Vou» e «Não vou», e mesmo assim foi difícil.`,`Convocatória sem resposta do ${n}. Consta que o telemóvel dele só abre o grupo do WhatsApp para mandar memes.`,`O ${n} deixou a convocatória a ler. Nem um «Não vou» por educação.`,`Ninguém sabe do ${n}: não respondeu à convocatória. Já foi pedido o alerta às autoridades.`,`O ${n} ignorou a convocatória com a frieza de um guarda-redes num penálti. Fica registado.`]))}
   else if(M.length>1&&M.length<=5)P3.push(pick([`Não responderam à convocatória: ${lista(M)}. O botão «Vou» não morde, rapazes.`,`${lista(M)} deixaram a convocatória sem resposta. Diz que a rede em casa deles só apanha à quinta.`,`Prémio «visto às 23h59» para ${lista(M)}, que nem responderam à convocatória.`,`A convocatória ficou à espera de ${lista(M)}. Ainda está.`]));
   else if(M.length>5)P3.push(pick([`${M.length} jogadores nem responderam à convocatória. Se isto fosse a tropa, era fim de semana no quartel para todos.`,`${M.length} sem resposta à convocatória. O administrador já pondera mandar convites em papel.`]))}
  if(F.atr.length)P3.push(F.atr.length>1?pick([`E a lista dos atrasados: ${lista(F.atr.map(sh))}. Menos um ponto para cada um e um despertador de Natal já encomendado.`,`Atrasados da noite: ${lista(F.atr.map(sh))}. Um ponto a menos e muita conversa para justificar.`]):pick([`Nota de rodapé para o ${sh(F.atr[0])}, que chegou atrasado e perde um ponto.`,`O ${sh(F.atr[0])} chegou atrasado: menos um ponto e muita explicação para dar no grupo.`,`O ${sh(F.atr[0])} chegou tarde e deixou um ponto à porta. A culpa foi do GPS, claro.`,`Um ponto a menos para o ${sh(F.atr[0])}, que chegou atrasado. Fica a dica: o jogo é às 21h, não às 21h e tal.`]));
  const fx=t=>t.replace(/\.\.(?!\.)/g,'.').replace(/\.:/g,':');return {titulo:fx(titulo),P:[P1,P2,P3].filter(x=>x.length).map(x=>fx(x.filter(Boolean).join(' '))).filter(Boolean)}}
/* quiz da semana anterior ao jogo (fechou no domingo, por isso já não muda) */
function cronicaQuiz(g){const wk=addD(quizWk(g.data),-7);if(wk<QUIZ_INI||quizOff(wk))return null;const q=quizQ(wk);if(!q)return null;
  const ok=[],no=[],tempo=[];for(const v of Object.values(votos)){const a=v&&v.quiz&&v.quiz[wk];if(!a||!v.jogador||!inRoster(v.jogador))continue;const n=shortName(v.jogador);
    if(quizOk(wk,a))ok.push(n);else{no.push(n);if(!quizRespondeu(a)||quizTarde(a))tempo.push(n)}}
  return ok.length||no.length?{q,ok,no,tempo}:null}
function cronicaHTML(g){const C=cronica(g);if(!C)return'';
  return `<article class="cron"><span class="cron-k">Crónica da jornada</span><h4>${esc(C.titulo)}</h4>${C.P.map((p,i)=>`<p${i?'':' class="lead"'}>${esc(p)}</p>`).join('')}</article>`}
