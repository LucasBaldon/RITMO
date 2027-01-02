function cardioPlano(o, n, t, b) {
  const perna = /perna|inferior|leg|quad|poster/i.test(blocos[b][0]);
  const metas = [10, 25, 8, 25],
    frac = [0.15, 0.28, 0.12, 0.3];
  // A progressão é limitada pela fração do objetivo e cresce no máximo
  // um minuto por passo. O orçamento da musculação nunca diminui.
  const base=metas[o]+(n-1)*3;
  const previsto=Math.min(base+Math.floor(Math.max(0,t-60)/6),Math.floor(t*frac[o]));
  const inicio=Math.min(base+5,Math.floor(90*frac[o]));
  const piso=t<=90?0:inicio+Math.floor((30-inicio)*(t-90)/30);
  const minutos=Math.max(previsto,piso);

  return {
    minutos,
    tipo: perna ? "Bicicleta ergométrica leve" : "Caminhada rápida ou bicicleta ergométrica",
    intensidade: o === 2 || perna ? "Leve (conversa fácil)" : "Moderada (consegue conversar)",
    met: o === 2 || perna ? 3.5 : 4.5,
    ordem:
      o === 3
        ? "Após a ativação e a mobilidade, se a prioridade for resistência aeróbica. Faça o ensaio técnico antes da musculação"
        : "Depois da musculação",
    motivo: [
      "Preservar energia para o trabalho muscular.",
      "Complementar a atividade aeróbica sem substituir a musculação.",
      "Priorizar a qualidade das séries de força.",
      "Priorizar a resistência aeróbica; reduza o ritmo se houver fadiga.",
    ][o],
  };
}
// Regra ilustrativa de 5 a 10 min. Usar o orçamento após o cardio evita
// dois aumentos simultâneos quando o limite cresce apenas um minuto.
function minutosIniciais(t,n,o,cardio) {
  const base=5+(n===1?1:0)+(o===2?1:0);
  return t-cardio>=80?10:Math.min(10,base+Math.max(0,Math.floor((t-cardio-20)/18)));
}
let caminhadas=new Set();
function sobraCaminhada(s){
  if([0,2].includes(s.contexto[0])&&val("minCardio")!=="auto")return 0;
  return s.cardioInfo.minutos>0&&permiteComplemento() ? Math.max(0,Math.min(900,s.contexto[2]*60-s.tempo-Math.round(60*s.cardioInfo.minutos),2700-Math.round(60*s.cardioInfo.minutos))):0;
}
function aplicarCaminhada(s){
  const livre=sobraCaminhada(s);
  s.extra=caminhadas.has(s.codigo)?livre:0;
  s.cardio=s.cardioInfo.minutos+s.extra/60;
}
function detalheCardio(s){
  return relogio(60*s.cardioInfo.minutos)+(s.extra?" + "+relogio(s.extra)+" de caminhada leve ao final":"");
}
function controleCaminhada(s){
 const sobra=sobraCaminhada(s);
 if(sobra<180 && !s.extra)return;
 const box=document.createElement("div");
 box.className="painel";
 box.innerHTML='<strong>Caminhada leve opcional</strong><p></p><button type="button" id="andar"></button><small style="display:block;margin-top:9px"></small>';
 document.querySelector(".tempoPlano").after(box);
 const btn=$("andar");
 box.querySelector("p").textContent=(s.extra? "Incluída na sessão de ":"Tempo disponível de ")+s.contexto[2]+" min"+" · "+relogio(sobra)+" ao final, em terreno plano. Escolha só se estiver confortável com esse tempo adicional.";
 btn.textContent=s.extra?"Retirar caminhada":"Adicionar "+relogio(sobra);
 btn.setAttribute("aria-pressed",String(!!s.extra));
 const atualizar=()=>{
   btn.disabled=$("cardioCheck").checked;
   box.lastChild.textContent=btn.disabled?"Desmarque o cardio para alterar a caminhada.":"O gasto e o cardápio serão recalculados. A caminhada conta junto com o cardio.";
 };
 $("cardioCheck").addEventListener("change",atualizar);atualizar();
 btn.onclick=()=>{
   if($("cardioCheck").checked)return;
   if(s.extra)caminhadas.delete(s.codigo);else caminhadas.add(s.codigo);
   aplicarCaminhada(s);atualizarGasto(s,perfil.peso);mostrar();salvarLocal();
   if($("andar"))$("andar").focus({preventScroll:true});
 };
}

function energiaDaSessao(s,peso) {
  const fator=3.5*peso/200;
  const inicio=s.aquecimento/60;
  const leve=2.8*inicio*fator;
  const resistido=(s.tempo/60-inicio)*s.metForca*fator;
  const aerobico=(s.cardioInfo.minutos*s.cardioInfo.met+(s.extra||0)/60*2.8)*fator;
  return {leve,resistido,aerobico,total:leve+resistido+aerobico};
}
function atualizarGasto(s,peso){
  const e=energiaDaSessao(s,peso);
  s.kcal=Math.round(e.total);
  s.kcalInicio=Math.round(e.leve);
}
function roteiroInicial(s) {
  const [o,n,,modo]=s.contexto;
  const minutos=s.aquecimento/60;
  if(restrito()||temFiltro()||apoioPontual())return [
    [minutos-3,"Ativação","Comece sentado, com apoio, movimentos confortáveis de tornozelos e respiração natural."],
    [1,"Controle",+val("idade")>=60?"Equilíbrio sentado com apoio, transferindo levemente o peso de um lado ao outro se liberado.":"Faça movimentos lentos, sem carga e sem dor."],
    [2,"Ensaio","Pratique a versão mais fácil do primeiro exercício, sem carga e com supervisão."]
  ];
  const focos=new Set(s.itens.map(x=>x[4]));
  const pernas=["Quadríceps","Posteriores","Glúteos","Panturrilhas"].some(x=>focos.has(x));
  const bracos=["Peito","Costas","Ombros","Bíceps","Tríceps"].some(x=>focos.has(x));
  const movimento=pernas&&bracos?"Alterne círculos pequenos com os ombros e agachamentos curtos sem peso.":
    pernas?"Alterne elevações dos calcanhares com flexões suaves dos joelhos. Use um apoio se precisar.":
    "Faça círculos pequenos com os ombros. Aproxime e solte as escápulas e flexione os cotovelos sem carga.";
  const especifico=o===2?Math.max(2,Math.floor(minutos*.4)):o===3?1:2;
  const mobilidade=minutos>=9?3:2;
  const inicio=minutos-especifico-mobilidade;
  const primeiro=D.ex[s.itens[0][0]][0];
  const variante=modo==="cal"?"Use uma versão fácil, com apoio ou menor amplitude.":modo==="maq"?"Ajuste o aparelho e use resistência bem leve.":"Ensaie sem carga ou com uma carga bem leve.";
  const aer=o===3?"Comece devagar na caminhada ou na bicicleta que vai usar no cardio.":"Caminhe devagar ou marche no lugar, mantendo uma conversa confortável.";
  const chamada=["Pratique o movimento com controle, sem chegar à fadiga.","Aumente o ritmo aos poucos, ainda com esforço leve.","Faça poucas repetições por vez e pause para conferir a postura.","Acelere um pouco nos últimos passos, sem perder o fôlego."][o];
  const perfilTexto=n===1?"Comece com movimentos pequenos e faça pausas quando precisar.":n===2?"Aumente a amplitude aos poucos, sem forçar.":"Use o início para conferir o controle do movimento e a amplitude confortável.";
  const especifica="Primeiro exercício · "+primeiro+". "+variante+" Faça algumas repetições confortáveis, com pausas. "+(o===3?"Se fizer o cardio primeiro, reserve esta etapa para antes da musculação.":"");
  return [
    [inicio,"Ativação leve",aer+" "+(o===3||o===1?chamada+" ":"")+perfilTexto],
    [mobilidade,"Mobilidade do dia",movimento],
    [especifico,"Ensaio técnico",especifica+(o===0||o===2?chamada:"")]
  ];
}
function blocoInicial(s) {
  const passos=roteiroInicial(s);
  return '<details class="inicioRitmo" open><summary>Aquecimento sugerido <span>'+relogio(s.aquecimento)+' · ≈ '+s.kcalInicio+' kcal</span></summary>'+
    '<ol>'+passos.map(([m,k,txt])=>'<li><b>'+m+' min</b><div><strong>'+k+'</strong><p>'+txt+'</p></div></li>').join("")+
    '</ol><small>Tempo e calorias já incluídos na sessão. As pausas fazem parte de cada etapa. Se sentir dor ou tontura, interrompa.</small></details>';
}
// A mesma regra de carga e tempo atende ao planejamento e às trocas.
// Agrupe variantes pelo movimento final, inclusive quando o aparelho muda.
function familia(code){
 if(code==='mesa_flexora'||code.includes('flexão de joelhos deslizando')||code==='posterior')return 'flexao-joelho';
 const padroes=[/panturrilha|calcanhar$|^ponta$/, /barra fixa/, /remada/, /puxada/, /agachamento (com halteres|goblet|sem carga)/,
 /supino[_ ]inclinado|flexão com pés/, /supino|flexão de braços/, /desenvolvimento|pike/,
 /crucifixo[_ ]inverso|elevação em T/, /lateral/, /abdominal|abdomen/, /ponte de glúteos|pélvica|pelvica/,
 /rosca[_ ]martelo/, /rosca/, /triceps_polia/, /frances/, /peck_deck|crucifixo com/];
 const i=padroes.findIndex(p=>p.test(code));
 return i<0?code:i;
}
function coerente(nome,code,g){
 if(nome.includes('Puxar'))return g!==0&&g!==7&&(g!==1||familia(code)===8);
 if(nome.includes('Empurrar'))return familia(code)!==8;
 return !nome.includes('Ombros e costas')||g!==0;
}
function composto(code){
 return /supino|desenvolvimento|puxada|remada|agachamento|leg_press|stiff|pelvica|pélvica|ponte de glúteos|barra fixa|flexão (de braços|com pés|fechada|pike)|^cadeira$|^parede$/.test(code);
}
function prescricao(code,indice,nivel,objetivoId){
  const objetivo=D.obj[objetivoId];
  const comp=composto(code);
  const pausa=(comp?objetivo.pausa_comp:objetivo.pausa_iso)+(nivel===1?15:nivel===3?10:0);
  const iso=code.includes("isométrica");
  const reps=iso?"15–20 s":restrito()?"10–15":(+val("idade")>=60&&[0,2].includes(objetivoId)||positivo()&&objetivoId===2)?"8–12":code.startsWith("cal:")&&objetivoId===2?"10–15":nivel===1&&objetivoId===2?"8–12":
    comp?objetivo.reps_comp:objetivo.reps_iso;
  const tempo=!iso&&/unilateral|b[uú]lgaro/.test(code)?80:40;
  return {comp,pausa,reps,tempo};
}

function avisoFiltros(s){
  if(!s)return "";
  const faltam=s.alvos.filter(g=>!s.itens.some(x=>x[4]===nomesGrupo[g])).map(g=>nomesGrupo[g]);
  if(!s.excluidos.length)return faltam.length?" Sem exercício direto para "+faltam.join(", ")+" nesta sessão. O tempo, a modalidade ou as trocas limitaram a seleção. Confira o volume da semana.":"";
  return " Movimentos excluídos pelos filtros ou adaptações deste dia — "+s.excluidos.join(", ")+". "+
    (faltam.length?"Sem exercício direto para "+faltam.join(", ")+". Consulte um profissional para adaptar a divisão. ":"")+
    "A sessão pode ser mais curta.";
}
function planejarSessao(bloco, nivel, objetivoId, minutosDisponiveis, modo) {
  const [nome, ...lista] = blocos[bloco],
    objetivo = D.obj[objetivoId],
    total = minutosDisponiveis * 60;
  const vistos = new Set(),
    focos = new Set(),
    principais = [],
    extras = [];
  const corpo = bloco.startsWith("todo");
  const alvos = [...new Set(lista.map((i) => grupoBase[i]))];
  const senior=+val("idade")>=60;
  const faixaApoio=senior&&[0,2].includes(objetivoId)?"8–12":"10–12";
  const excluidos=[...new Set(lista.filter(i=>bloquearMovimento(i,modo)).map(i=>D.ex[codigoFinal(i,modo)][0]))];
  // O filtro de joelho não deve remover variações de um dia só de superiores.
  const filtrarVolume=temFiltro()&&alvos.some(g=>variacoes[g].some(i=>{
    const limites=limitesMovimento.get(codigoFinal(i,modo));
    return ['joelho','ombro','lombar'].some(regiao=>$(regiao).checked&&limites.has(regiao));
  }));
  const usados=new Set();
  function incluir(i,m=modo) {
    const code=codigoFinal(i,m);
    if(vistos.has(familia(code))||!coerente(nome,code,grupoBase[i])||bloquearMovimento(i,m))return;
    vistos.add(familia(code));
    let g = grupoBase[i];
    if (m === "cal" && i === 15) g = 5;
    if(filtrarVolume&&usados.has(g))return;
    usados.add(g);
    const ex={code,g,q:1,...prescricao(code,i,nivel,objetivoId)};
    if (!focos.has(g)) {
      principais.push(ex);
      focos.add(g);
    } else extras.push(ex);
  }
  // Em calistenia, a ponte não substitui a flexão de joelhos.
  if(assistido()){
    for(const [code,,g] of adaptarLista(lista)){
      if(!coerente(nome,code,g)||!alvos.includes(g))continue;
      principais.push({code,g,pausa:75,reps:faixaApoio,tempo:40,q:1,comp:false});
    }
    if(!principais.length){
      const [code,,g]=permitidos().find(([k,,g])=>coerente(nome,k,g))||permitidos()[0];
      principais.push({code,g,pausa:75,reps:faixaApoio,tempo:40,q:1,comp:false});
    }
  }else{
  // Reservar a barra supinada para bíceps e a remada para costas.
  if(modo==="cal"&&alvos.includes(6)&&alvos.includes(2))incluir(8);
  if(modo==="cal"&&alvos.includes(6))incluir(17);
  if(senior&&["misto","maq"].includes(modo)){
    for(const i of lista)incluir(i===10?11:i===8?9:i,"maq");
  }
  for (const i of lista) {
    if(modo==="cal"&&alvos.includes(6)&&[6,7].includes(i))continue;
    if (modo === "cal" && i === 15) incluir(14);
    incluir(i);
  }
  for (const g of alvos) for (const i of variacoes[g]) incluir(i);
  // A ordem não depende do tempo escolhido. Cada plano maior conserva
  // o prefixo de exercícios e séries que já coube no plano menor.
  if(modo==="misto"&&!senior){
    for(const m of ["livre","maq","cal"])for(const g of alvos)for(const i of variacoes[g]){
      if(m==="cal"&&i===15)continue;
      incluir(i,m);
    }
  }
  }
  if(!assistido()&&(temFiltro()||apoioPontual()||senior)){
    const opcoes=permitidos().filter(([k,,g])=>coerente(nome,k,g));
    const adicionar=([code,,g])=>{
      principais.push({code,g,pausa:75,reps:faixaApoio,tempo:40,q:1,comp:false});
      focos.add(g);
    };
    for(const g of alvos){
      if(focos.has(g)||extras.some(e=>e.g===g))continue;
      const opcao=opcoes.find(x=>x[2]===g);
      if(opcao)adicionar(opcao);
    }
    if(!principais.length&&extras.length)principais.push(extras.shift());
    if(!principais.length)opcoes.slice(0,1).forEach(adicionar);
  }
  const cardioInfo=cardioPlano(objetivoId,nivel,minutosDisponiveis,bloco);
  const opcional=[0,2].includes(objetivoId),preferencia=val('minCardio');
  const manual=opcional&&preferencia!=='auto';
  if(opcional){
    const maximo=Math.floor(minutosDisponiveis*3/8);
    const desejado=manual?Number(preferencia):Math.min(15,cardioInfo.minutos);
    cardioInfo.minutos=Math.min(desejado,maximo);
    if(manual){
      cardioInfo.motivo+=' Preferência de '+desejado+' min, dentro do tempo disponível.';
      if(!permiteComplemento())cardioInfo.minutos=Math.min(cardioInfo.minutos,15,cardioPlano(objetivoId,nivel,minutosDisponiveis,bloco).minutos);
    }
  }
  const cardioOriginal=cardioInfo.minutos;
  if(restrito()||temFiltro()||apoioPontual()||positivo()){
    cardioInfo.minutos=$("joelho").checked&&$("ombro").checked ? 0 : Math.min(15,cardioInfo.minutos);
    cardioInfo.tipo=$("joelho").checked ? ($("ombro").checked?"Somente modalidade sem impacto definida com o profissional":"Ergômetro de braços sentado, sem impacto") : "Bicicleta reclinada sem impacto, com assento e capacidade adequados";
    cardioInfo.intensidade="Leve, com conversa fácil";cardioInfo.met=3.5;
    cardioInfo.ordem="Depois da musculação, se tolerado";
    cardioInfo.motivo="Respeite os limites individuais. Não é preciso preencher todo o tempo.";
  }
  const aquecimento=60*minutosIniciais(minutosDisponiveis,nivel,objetivoId,cardioInfo.minutos);
  let tempo=aquecimento+principais.reduce((a,x)=>a+60+x.tempo,0);
  let cardio=Math.min(cardioInfo.minutos,Math.max(0,Math.floor((total-tempo)/60)));
  // Minutos de cardio retirados por uma restrição não viram séries extras.
  const reservar=temFiltro()||positivo()||apoioPontual();
  const disponivel=total-(reservar?Math.max(cardio,cardioOriginal):cardio)*60;
  const exercicios=principais.slice(), volumes=Array(10).fill(0);
  for(const e of exercicios)volumes[e.g]++;
  const auxiliar=g=>(g===6&&alvos.includes(2))||(g===7&&(alvos.includes(0)||alvos.includes(1)));
  const prioridade=g=>objetivoId===0&&+val('dias')===3&&!restrito()&&!positivo()&&!temFiltro()&&!senior&&!apoioPontual()&&
    ((bloco==='push'&&g===0)||(bloco==='pull'&&g===2)||(bloco==='legs'&&[3,4].includes(g)));
  // Em PPL curto de hipertrofia, priorizar os grandes grupos, preservando tempo para os acessórios.
  for(const e of [...exercicios,...extras]){
    if(alvos.some(prioridade)&&!valLeve()&&!guiado(e.code)){
      e.pausa=Math.min(e.pausa,e.comp?105:75);
    }
  }
  const peso=g=>prioridade(g)?4.8:auxiliar(g) ? (bloco.startsWith("abcd")?1:0.65):[0,2,3,4].includes(g)?1.3:1;
  const tetoGrupo=g=>prioridade(g)?10:auxiliar(g)?nivel+(bloco.startsWith("abcd")?3:2):7+nivel;
  const limite=Math.min([0,corpo?10:9,11,12][nivel],Math.max(principais.length,alvos.length+2+nivel));
  const maxSeries=restrito()?Math.min(16,principais.length*2):[0,27,32,36][nivel];
  let series=exercicios.length;
  while(series<maxSeries){
    let best=null;
    function avaliar(e,nova){
      if(guiado(e.code)&&e.q>=2)return;
      if(restrito()&&(nova||e.q>=2))return;
      if(volumes[e.g]>=tetoGrupo(e.g))return;
      if(!nova&&e.q>=(prioridade(e.g)?4:Math.min(nivel+2,(e.comp?objetivo.series_comp:objetivo.series_iso)+nivel)))return;
      const nota=(nova&&!volumes[e.g]&&corpo?-1:0)+volumes[e.g]/peso(e.g)+(nova?(volumes[e.g]?0.55:1.5):e.q*.22);
      if(tempo+e.tempo+(nova?60:e.pausa)>disponivel)return;
      if(!best||nota<best.nota)best={e,nova,nota,custo:e.tempo+(nova?60:e.pausa)};
    }
    for(const e of exercicios)avaliar(e,false);
    if(exercicios.length<limite)for(const e of extras)avaliar(e,true);
    if(!best||tempo+best.custo>disponivel)break;
    tempo+=best.custo;
    volumes[best.e.g]++;series++;
    if(best.nova){exercicios.push(best.e);extras.splice(extras.indexOf(best.e),1)}
    else best.e.q++;
  }
  // Até 15–30 s extras por intervalo, em passos de 5 s, sem exceder o orçamento.
  if(valLeve()){
    for(const e of exercicios){
      const reduzir=Math.floor(e.q/2);
      tempo-=reduzir*(e.tempo+e.pausa);volumes[e.g]-=reduzir;e.q-=reduzir;
    }
  }
  const margem=[30,15,30,15][objetivoId];
  pausas: for(let passo=0;passo<margem;passo+=5){
    for(const e of exercicios){
      const custoExtra=(e.q-1)*5;
      if(!custoExtra)continue; if(tempo+custoExtra>disponivel)break pausas;
      e.pausa+=5;tempo+=custoExtra;
    }
  }
  // Só usa a folga depois de alocar séries e intervalos.
  // Os limites são progressivos e nunca ultrapassam 45 min.
  const tetoOriginal = minutosDisponiveis<=90||temFiltro()||apoioPontual()||positivo()||restrito()||valLeve() ? cardio : Math.max(cardio,Math.floor(cardio+(45-cardio)*(minutosDisponiveis-90)/30));
  // Distribua apenas a folga em sessões longas, sem aumentar séries ou carga.
  const margemCardio=permiteComplemento()?Math.min(10,Math.max(0,Math.floor((minutosDisponiveis-60)/3))):0;
  const tetoAerobico=opcional?cardio:Math.max(tetoOriginal,Math.min(30,cardio+margemCardio));
  if(!opcional&&tetoAerobico>tetoOriginal&&total-tempo>cardio*60)cardioInfo.motivo+=" Parte do tempo livre foi reservada ao cardio.";
  cardio=Math.max(0,Math.min(tetoAerobico,(total-tempo)/60));
  cardioInfo.minutos=cardio;
  if(!opcional&&minutosDisponiveis>90&&!restrito()&&!temFiltro()&&!apoioPontual()&&!positivo()&&!valLeve())cardioInfo.motivo+=" O bloco aeróbico leva em conta o tempo disponível após o aquecimento, as séries e as pausas. Ajuste o ritmo à sua disposição.";
  exercicios.sort((a,b)=>Number(composto(b.code))-Number(composto(a.code)));
  const itens = exercicios.map((e) => [e.code, e.q, e.reps, e.pausa, nomesGrupo[e.g], e.tempo]);
  const distribuicao = volumes
    .map((v, i) => (v ? nomesGrupo[i] + " × " + v : ""))
    .filter(Boolean)
    .join(" · ");
  return {
    bloco,alvos,excluidos,filtrarVolume,
    nome:temFiltro()?(itens.some(x=>alvos.some(g=>nomesGrupo[g]===x[4]))?"Adaptado · "+nome:"Alternativa · "+itens[0][4]):nome,
    metForca:itens.every(x=>guiado(x[0]))?2.8:D.obj[objetivoId].met,
    tempo,
    aquecimento,
    cardio,
    cardioInfo,
    itens,
    distribuicao,
    contexto: [objetivoId, nivel, minutosDisponiveis, modo],
  };
}
let ultimoPlano;
function montar(divisao, diasNaSemana, nivel, objetivoId, minutos, modalidade) {
  const chave = [divisao, diasNaSemana, nivel, objetivoId, minutos, modalidade,val("minCardio"), ...movimentos(),restrito(),assistido(),apoioPontual(),positivo(),val("idade")].join("/");
  if (ultimoPlano && ultimoPlano.chave === chave) return ultimoPlano.valor;
  const dias = rotinas[divisao] ? rotinas[divisao][2].slice(0, diasNaSemana) : modelosLetra[divisao];
  const valor = dias.map((b) => planejarSessao(b, nivel, objetivoId, minutos, modalidade));
  ultimoPlano = { chave, valor };
  return valor;
}
function relogio(seg){
  seg=Math.round(seg);
  const min=Math.floor(seg/60),s=seg%60;
  return (min||!s?min+" min":"")+(s?(min?" ":"")+s+" s":"");
}
function partesTempo(s){
  return [["Aquecimento",s.aquecimento],["Execução",s.itens.reduce((a,x)=>a+x[1]*x[5],0)],
    ["Pausas",s.itens.reduce((a,x)=>a+(x[1]-1)*x[3],0)],["Preparação",60*s.itens.length],["Cardio",60*s.cardio]];
}
function notaTempo(s){
  const limite=s.contexto[2]*60, livre=limite-s.tempo-s.cardio*60;
  if(livre<=0)return "A sessão ocupa todo o tempo escolhido.";
  if(livre<=limite*.1)return "Margem de "+relogio(livre)+" para variações de ritmo.";
  return "Sobram "+relogio(livre)+". O plano respeita o volume previsto para este nível e os movimentos disponíveis para o grupo do dia. Não é preciso completar o tempo. Para distribuir o trabalho por mais grupos, confira as divisões em Editar perfil.";
}
function painelTempo(s){
  const partes=partesTempo(s),limite=s.contexto[2]*60,usado=s.tempo+s.cardio*60;
  const cores=["#7391e5","#20977e","#a780dc","#ce9854","#dd7980"];
  return '<section class="tempoPlano" aria-label="Distribuição do tempo"><div class="tempoTopo"><strong>Tempo estimado</strong><span>'+relogio(usado)+' de '+s.contexto[2]+' min</span></div><div class="tempoBarra" aria-hidden="true">'+
  partes.map((p,i)=>'<i style="background:'+cores[i]+';width:'+100*p[1]/limite+'%"></i>').join("")+
  '</div><dl>'+partes.map(([k,v],i)=>'<div><dt><i style="background:'+cores[i]+'"></i>'+k+'</dt><dd>'+relogio(v)+'</dd></div>').join("")+
  '</dl><p>'+notaTempo(s)+'</p>'+'</section>';
}
function dur(s) {
  const totalSegundos = Math.round(s.tempo + 60 * s.cardio);
  const minutos = Math.floor(totalSegundos / 60),
    segundos = totalSegundos % 60;
  const tempoTexto = minutos + " min" + (segundos ? " " + segundos + " s" : "");
  return (
    s.itens.length +
    (s.itens.length===1?" exercício · ":" exercícios · ") +
    s.itens.reduce((a, x) => a + x[1], 0) +
    (s.itens.length===1&&s.itens[0][1]===1?" série · ≈ ":" séries · ≈ ") +
    tempoTexto +
    (s.cardio ? " · Cardio incluído · " + relogio(60*s.cardio) : " · Sem cardio") +
    " · ≈ " + s.kcal + " kcal"
  );
}
function motivo(s, i) {
  const [k, q, r, p, foco, seg] = s.itens[i],
    total = s.itens.reduce((v, x) => v + (x[4] === foco ? x[1] : 0), 0);
  const [obj, n, t, modo] = s.contexto;
  const alvo = D.obj[obj],
    nivel = ["", "menos de 1 ano", "1 a 3 anos", "mais de 3 anos"][n];
  const focoTreino = restrito()?"praticar a técnica com esforço leve a moderado e supervisão":[
    "combinar tensão muscular e volume para hipertrofia",
    "manter o trabalho de força durante o plano de controle de peso",
    "priorizar a produção de força com menos repetições nos movimentos principais",
    "sustentar o esforço ao longo de séries mais longas",
  ][obj];
  const segundos = q * seg + (q - 1) * p + 60;
  const escolha = guiado(k)?motivos[k]+" Versão adaptada com apoio.":
    s.base[i][0] !== k
      ? motivos[k] + " Você escolheu esta alternativa para manter o foco em " + foco.toLowerCase() + "."
      : motivos[k] +
        " Esta opção atende à preferência por " +
        { cal: "calistenia", maq: "máquinas e polias", livre: "pesos livres", misto: "treino misto" }[
          modo
        ] +
        ".";
  const pesoGrupo =
    (foco === "Bíceps" && s.itens.some((x) => x[4] === "Costas")) ||
    (foco === "Tríceps" && s.itens.some((x) => ["Peito", "Ombros"].includes(x[4])));
  const regra = valLeve()?"Volume reduzido para recuperação. ":restrito()?"Volume conservador para praticar o movimento. ":pesoGrupo
    ? "O plano reduz as séries diretas porque este grupo também participa dos movimentos principais. "
    : q === 1
      ? "Uma série mantém este movimento no treino sem retirar espaço dos outros focos. "
      : total > q
        ? "O volume deste grupo foi dividido entre movimentos diferentes. "
        : "Este movimento concentra as séries diretas desse grupo. ";
  const series = q+(total===1?" de 1 série de ":" das "+total+" séries de ")+
    foco.toLowerCase() +
    ". " +
    regra +
    "Com " +
    nivel +
    " de experiência e limite de " +
    t +
    " min, este exercício ocupa cerca de " +
    Math.round(segundos / 60) +
    " min, incluindo preparação e pausas.";
  const reps = r.endsWith(" s")
    ? r +
      " de sustentação. A estimativa inclui tempo para entrar e sair da posição. Como o movimento é isométrico, o plano mede o tempo na posição em vez de contar repetições."
    : k.startsWith("cal:")&&obj===2&&!restrito()&&+val("idade")<60&&!positivo()?r+" repetições controladas. Se estiver fácil, aumente gradualmente a dificuldade da variação, sem perder a técnica.":
    +val("idade")>=60&&[0,2].includes(obj)?r+" repetições por série. Priorize controle e progressão gradual, sem buscar a carga máxima.":r +
      " repetições por série. A faixa foi escolhida para " +
      focoTreino +
      ". " +
      (r === alvo.reps_comp
        ? "É a faixa dos movimentos principais deste objetivo."
        : "É a faixa dos exercícios complementares deste objetivo.");
  const pausa =
    q === 1
      ? "Há uma única série. O intervalo de " +
        p +
        " s só se aplica entre séries do mesmo exercício e não foi somado aqui."
      : p +
        " s entre séries. " +
        (p >= 120
          ? "A pausa mais longa dá tempo para recuperar a força antes da próxima série."
          : p >= 90
            ? "A pausa intermediária equilibra recuperação e tempo disponível para os outros movimentos."
            : "A pausa curta mantém o ritmo da sessão. Se a técnica piorar, descanse mais.") +
        " O plano inclui " +
        (q - 1) +
        (q === 2 ? " pausa." : " pausas.");
  return [
    ["Escolha", escolha],
    ["Séries", series],
    [r.endsWith(" s") ? "Duração" : "Repetições", reps],
    ["Descanso", pausa],
  ];
}
function custo(x) {
  return x[1] * x[5] + (x[1] - 1) * x[3];
}
function opcoesTroca(s, i, permitirOutroGrupo=false) {
  const [obj, n, t, modo] = s.contexto,
    orig = s.itens[i],
    foco = orig[4];
  const vagas = t * 60 - s.tempo - s.cardioInfo.minutos * 60 + custo(orig),
    lista = new Map();
  if(assistido()){
    const permitirMudanca=permitirOutroGrupo&&!temFiltro();
    return permitidos().filter(([k,,g])=>coerente(s.nome,k,g)&&(nomesGrupo[g]===foco||permitirMudanca)&&!s.itens.some(x=>x[0]===k)).map(([k,,g])=>({
      x:[k,orig[1],orig[2],orig[3],nomesGrupo[g],orig[5]],categoria:"Com apoio · "+nomesGrupo[g],tempo:s.tempo
    }));
  }
  for (const m of [...new Set([modo, "misto", "cal", "livre", "maq"])]) {
    chaves.forEach((_, j) => {
      if (nomesGrupo[grupoBase[j]] !== foco || (m === "cal" && j === 15)) return;
      const k=codigoFinal(j,m);
      if(!coerente(s.nome,k,grupoBase[j])||s.itens.some(([c],idx)=>idx!==i&&c&&familia(c)===familia(k)))return;
      if(s.itens.some(([c],idx)=>c&&(idx<i&&!composto(c)&&composto(k)||idx>i&&composto(c)&&!composto(k))))return;
      if (bloquearMovimento(j,m)||!D.ex[k] || lista.has(k) || s.itens.some((x) => x[0] === k)) return;
      const {reps:r,pausa,tempo:seg}=prescricao(k,j,n,obj);
      const x = k===s.base[i][0] ? s.base[i].slice() : [k, s.base[i][1], r, pausa, foco, seg];
      while (x[1] > 1 && custo(x) > vagas) x[1]--;
      if(k!==s.base[i][0] && x[1]>1)x[3]+=Math.min([30,15,30,15][obj],Math.max(0,Math.floor((vagas-custo(x))/(5*(x[1]-1)))*5));
      if (custo(x) > vagas) return;
      const categoria = {
        cal: "Calistenia",
        maq: "Máquinas e polias",
        livre: "Pesos livres",
        misto: "Misto",
      }[m];
      lista.set(k, { x, categoria, tempo: s.tempo - custo(orig) + custo(x) });
    });
  }
  return [...lista.values()];
}
function atualizarSessao(s) {
  s.metForca=s.itens.every(x=>guiado(x[0]))?2.8:D.obj[s.contexto[0]].met;
  s.tempo = s.aquecimento + s.itens.reduce((v, x) => v + 60 + custo(x), 0);
  s.distribuicao = nomesGrupo
    .map((g) => [g, s.itens.reduce((a, x) => a + (x[4] === g ? x[1] : 0), 0)])
    .filter((x) => x[1])
    .map((x) => x.join(" × "))
    .join(" · ");
  atualizarGasto(s,perfil?perfil.peso:70);
}
function prepararTrocas(s) {
  s.base = s.itens;
  s.itens = s.base.slice();
  s.codigo = JSON.stringify([s.dia, s.nome, s.contexto, s.base.map((x) => x[0])]);
  const saved = trocas[s.codigo];
  if(!Array.isArray(saved)||saved.length!==s.base.length)return;
  // A Build 11 guardava [id, séries, pausa]. Nunca importar a prescrição antiga.
  const ids=saved.map((v,i)=>Array.isArray(v)?v[0]:v===null?s.base[i][0]:v);
  if(new Set(ids).size!==ids.length)return;
  // Liberar posições trocadas em conjunto, inclusive se outro item usar seu ID.
  const itens=s.base.map((x,i)=>ids[i]===x[0]?x:["",...x.slice(1)]);
  let tempo=s.tempo;
  for(const [i,id] of ids.entries()){
    const original=s.base[i];
    if(id===original[0])continue;
    itens[i]=original;
    const opcoes=opcoesTroca({...s,tempo,itens},i,typeof saved[i]==='string');
    const troca=opcoes.find(v=>v.x[0]===id);
    if(!troca)continue;
    itens[i]=troca.x;
    tempo=troca.tempo;
  }
  if(new Set(itens.map(x=>familia(x[0]))).size!==itens.length||
    itens.some(([k],i)=>i&&composto(k)&&!composto(itens[i-1][0])))return;
  s.itens=itens;
  atualizarSessao(s);
}

