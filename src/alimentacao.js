function numero(x, n = 0) {
  return x.toLocaleString("pt-BR", { minimumFractionDigits: n, maximumFractionDigits: n });
}
function metric(title, value, note) {
  return (
    '<div class="metric"><small>' +
    title +
    "</small><b>" +
    value +
    "</b><small>" +
    note +
    "</small></div>"
  );
}
let descanso=false, consulta=null;
$("diaMacro").onchange=()=>{
  descanso=val("diaMacro")==="off";
  consulta=descanso?null:Number(val("diaMacro"));
  alimentacao();
};
function estimarDia(basal, sessao, repouso=descanso) {
  // IDs antigos mantidos para importar perfis já salvos.
  const fator={"1.4":1.20,"1.55":1.35,"1.75":1.50,"2.1":1.70}[val("atividade")];
  const rotina = basal * fator;
  const minutos = repouso ? 0 : sessao.tempo / 60 + sessao.cardio;
  const adicional = repouso ? 0 : Math.max(0, sessao.kcal - (rotina * minutos) / 1440);
  return { rotina, adicional, dia: rotina + adicional };
}
// Parte comestível por 100 g. Nome, P, C total, G, kcal, fibras, fonte.
// A energia publicada já considera o método da fonte. Não somar a fibra outra vez.
const tabela = {
  arroz: ["Arroz tipo 1 cozido", 2.5, 28.1, 0.2, 128.0, 1.6, "TACO 3"],
  frango: ["Peito de frango sem pele grelhado", 32.0, 0.0, 2.5, 159.0, 0, "TACO 410"],
  mandioca: ["Mandioca cozida", 0.6, 30.1, 0.3, 125.0, 1.6, "TACO 129"],
  feijao: ["Feijão carioca cozido", 4.8, 13.6, 0.5, 76.0, 8.5, "TACO 561"],
  brocolis: ["Brócolis cozido", 2.1, 4.4, 0.5, 25.0, 3.4, "TACO 100"],
  cenoura: ["Cenoura crua", 1.3, 7.7, 0.2, 34.0, 3.2, "TACO 110"],
  banana: ["Banana-prata", 1.3, 26.0, 0.1, 98.0, 2, "TACO 182"],
  aveia: ["Aveia em flocos crua", 13.9, 66.6, 8.5, 394.0, 9.1, "TACO 7"],
  iogurte: ["Iogurte natural", 4.1, 1.9, 3.0, 51.0, 0, "TACO 448"],
  pao: ["Pão de forma integral", 9.4, 49.9, 3.7, 253.0, 6.9, "TACO 52"],
  ovo: ["Ovo inteiro cozido", 13.3, 0.6, 9.5, 146.0, 0, "TACO 488"],
  amendoim: ["Amendoim torrado e salgado", 22.5, 18.7, 54.0, 606.0, 7.8, "TACO 558"],
  azeite: ["Azeite de oliva extravirgem", 0.0, 0.0, 100.0, 884.0, 0, "TACO 260"],
  carne: ["Patinho sem gordura grelhado", 35.9, 0.0, 7.3, 219.0, 0, "TACO 377"],
  tofu: ["Tofu", 6.6, 2.1, 4.0, 64.0, 0.8, "TACO 584"],
  batata: ["Batata-doce cozida", 0.6, 18.4, 0.1, 77.0, 2.2, "TACO 88"],
  milho: ["Cuscuz de milho cozido com sal", 2.2, 25.3, 0.7, 113.0, 2.1, "TACO 533"],
  abacate: ["Abacate", 1.2, 6.0, 8.4, 96.0, 6.3, "TACO 163"],
  castanha: ["Castanha de caju torrada e salgada", 18.5, 29.1, 46.3, 570.0, 3.7, "TACO 588"],
  leite: ["Leite de vaca desnatado", 3.12, 5.14, 0.4, 37.0, 0, "TBCA-BRC0036G"],
  macarrao: ["Macarrão de trigo enriquecido cozido sem sal", 5.8, 30.86, 0.93, 158.0, 1.8, "USDA-20121"],
  peixe: ["Tilápia grelhada", 26.15, 0.0, 2.65, 128.0, 0, "USDA-15262"],
  uva: ["Uva-passa sem sementes", 3.07, 79.18, 0.46, 299.0, 3.7, "USDA-09298"],
  firme: ['Tofu firme com sulfato de cálcio',17.27,2.78,8.72,144,2.3,'USDA 172475'],
  lentilha: ['Lentilha cozida',6.3,16.3,0.5,93,7.9,'TACO 577'],
  // Modelo culinário de 100 g secos para 300 g hidratados e escorridos.
  soja: ['Proteína de soja hidratada',51.5/3,33.9/3,1.22/3,327/3,17.5/3,'USDA FNDDS 1100465 · rendimento 3×'],
  whey: ['Whey de baunilha',21/0.3,5.1/0.3,1.9/0.3,122/0.3,0,'Integralmédica 100% Pure · baunilha, 30 g']
};
function somaMenu(itens) {
  return [1,2,3,4,5].map(i=>itens.reduce((s,[id,g])=>s+tabela[id][i]*g/100,0));
}
// Metas derivadas dos macros e refeições medidas pela tabela têm bases diferentes.
const energiaMenu = m => m[3] ?? (4*(m[0]+m[1])+9*m[2]);
// Limites culinários por refeição (g). Não são doses individuais.
const tetos={firme:150,lentilha:140,azeite:15,arroz:220,macarrao:220,mandioca:200,batata:220,frango:180,carne:160,peixe:180,soja:180,tofu:180,feijao:150,brocolis:120,cenoura:100,banana:150,aveia:65,iogurte:200,pao:90,ovo:100,amendoim:30,whey:35,leite:250,milho:180,abacate:130,castanha:30,uva:40};
function opcoesMenu(){
  const evitar=new Set(restricoes());
  if(evitar.has("amendoim"))evitar.add("castanha");
  if(evitar.has("soja"))["tofu","firme","pao","whey"].forEach(k=>evitar.add(k));
  if(evitar.has('gluten'))['pao','aveia','macarrao'].forEach(x=>evitar.add(x));
  if(val('dietaTipo')!=='livre')['frango','carne','peixe'].forEach(x=>evitar.add(x));
  if(val('dietaTipo')==='vegana')['leite','ovo','whey'].forEach(x=>evitar.add(x));
  if(evitar.has('leite'))['iogurte','whey'].forEach(x=>evitar.add(x));
  function escolher(id,opcoes){
    const anterior=val(id);
    $(id).textContent="";
    for(const k of opcoes)if(!evitar.has(k))$(id).add(new Option(tabela[k][0],k));
    if([...$(id).options].some(x=>x.value===anterior))$(id).value=anterior;
    return val(id);
  }
  const base=escolher('basePrato',['arroz','macarrao','mandioca','batata']);
  const proteina=escolher('fonte',['frango','carne','peixe','firme','soja','tofu']);
  return {base,proteina,evitar};
}
function montarMenu(meta,extra,energia=energiaMenu(meta)){
  const menu=montarBase(meta,extra,energia);
  if(menu.total[4]>energia*.021){
    let melhor=menu;
    for(const trocar of [false,true]){
      const pratos=menu.pratos.map(([nome,itens])=>[nome,itens.map(([k,g])=>[trocar&&k==='lentilha'&&!itens.some(([id])=>id==='arroz')?'arroz':k,g])]);
      const total=ajustarPorcoes(pratos,menu.pos,[...meta,energia],trocar ? .42 : .72);
      if(total[4]<melhor.total[4]&&dentroDoPlano(total,meta,energia))melhor={pratos,pos:menu.pos,total};
      if(melhor.total[4]<=energia*.021)break;
    }
    return melhor;
  }
  return menu;
}
function montarBase(meta, extra, energia) {
  const {base,proteina,evitar}=opcoesMenu();
  if(!proteina)return {pos:[],pratos:[],total:[0,0,0,0,0],indisponivel:true};

  const alvo=extra===null?0:Math.min(energia*.24,Math.max(energia*.10,extra));
  const permitido=k=>!evitar.has(k);
  const proteinaLeve=permitido('ovo')?'ovo':'tofu';
  const cafe=permitido('aveia')?'aveia':'milho';
  const lanche=permitido('pao')?'pao':'mandioca';
  const gordura=permitido('amendoim')?'amendoim':permitido('castanha')?'castanha':'abacate';
  const pos=[];
  if(alvo){
    const receita=posLiquido
      ?[['banana',110],['leite',160],['whey',22],[permitido('aveia')?'aveia':'uva',24],['abacate',40]]
      :[[base,140],[proteina,90]];
    // Sem derivados, a bebida ganha uma fonte vegetal em lugar de parte da fruta.
    if(posLiquido && !permitido('whey') && (['tofu','soja','firme'].includes(proteina))){
      receita[2]=['tofu',120];
      receita[3][1]=12;
    }
    const itens=receita.filter(([k])=>permitido(k));
    const escala=alvo/energiaMenu(somaMenu(itens));
    for(const [k,g] of itens)pos.push([k,Math.min(tetos[k],Math.max(1,Math.round(g*escala)))]);
    const massa=pos.reduce((s,[,g])=>s+g,0);
    if(massa>650)for(const item of pos)item[1]=Math.floor(item[1]*650/massa);
  }
  const pratos=[
    ['Café da manhã',[[cafe,55],['iogurte',140],['banana',90],[proteinaLeve,50],['abacate',50]]],
    ['Almoço',[[base,145],[proteina,105],['feijao',95],['brocolis',85],['azeite',8]]],
    ['Lanche',[[lanche,65],[gordura,18],[proteinaLeve,50],['banana',85]]],
    ['Jantar',[[base,125],[proteina,95],['feijao',95],['cenoura',75],['azeite',8]]]
  ];
  const vegetal=['soja','tofu','firme'].includes(proteina);
  if(energia>2600||vegetal)
    pratos.splice(1,0,['Lanche da manhã',[['milho',90],[vegetal?'firme':proteina,70],['azeite',6],['cenoura',65]]]);
  if(energia>=3200)
    pratos.push(['Ceia',[['arroz',120],[vegetal?'firme':proteina,75],['azeite',6],['castanha',18],['cenoura',60]]]);
  for(const prato of pratos)prato[1]=prato[1].filter(([id])=>permitido(id));
  if(energia>=3200){
    pratos[0][1].push(['uva',20]);
    pratos[2][1].push(['mandioca'===base?'batata':'mandioca',85]);
  }
  const alvoDia=[...meta,energia];
  const ajustar=()=>ajustarPorcoes(pratos,pos,alvoDia);
  let total=ajustar();
  // Complementos somente se a primeira combinação não cobrir as metas.
  if(total[0]<meta[0]*.95 && vegetal){
    for(const [nome,itens] of pratos){
      if(nome==='Almoço'||nome==='Jantar'){
        if(proteina==='firme')continue;
        if(proteina==='tofu')itens.push(['soja',55]);
        else {
          itens.find(item=>item[0]==='feijao')[0]='lentilha';
          itens.push(['firme',55]);
        }
      }
    }
    total=ajustar();
  }
  if(total[0]>meta[0]*1.08){
    for(const [nome,itens] of pratos){
      if(nome==='Ceia'||nome==='Lanche da manhã'||nome==='Lanche'){
        const indice=itens.findIndex(([k])=>k===proteina||k===proteinaLeve);
        if(indice>=0)itens.splice(indice,1);
      }
    }
    total=ajustar();
  }
  if(total[3]<energia-25||meta.some((g,i)=>total[i]<g*.92)||total[1]>meta[1]*1.085||total[4]>energia*.023){
    const manha=pratos.find(([nome])=>nome==='Lanche da manhã');
    if(!manha)pratos.splice(1,0,['Lanche da manhã',[['milho',85],[proteina,55],['azeite',5]]]);
    else {
      const lancheDia=pratos.find(([nome])=>nome==='Lanche')[1];
      if(total[0]<meta[0]*.95||vegetal)lancheDia.push([vegetal?'firme':proteina,65]);
      if(energia>=3200){manha[1].push(['mandioca',90]);if(gordura!=="abacate")pratos[0][1].push([gordura,15]);}
      if(total[2]<meta[2]*.95)lancheDia.push(['azeite',5]);
      if(energia<3200&&energia>2300)pratos.push(['Ceia',[['banana',100],[gordura,15],['uva',18]]]);
    }
    total=ajustar();
  }
  if(meta.some((g,i)=>Math.abs(total[i]-g)>g*.085)||Math.abs(total[3]-energia)>24){
    total=ajustarPorcoes(pratos,pos,alvoDia);
  }
  // Reequilibre pratos de baixa densidade sem exceder os limites de massa.
  if(total[3]<energia-25){
    const copia=JSON.parse(JSON.stringify(pratos));
    const lanche=copia.find(([nome])=>nome==="Jantar")[1];
    if(!lanche.some(([k])=>k==="arroz"))lanche.push(["arroz",90]);
    const novo=ajustarPorcoes(copia,pos,alvoDia);
    if(Math.abs(novo[3]-energia)<Math.abs(total[3]-energia)
       && meta.every((g,i)=>Math.abs(novo[i]-g)<=g*.10))return {pos,pratos:copia,total:novo};
  }
  return {pos,pratos,total};
}

// Mínimos quadrados com limites por porção e por prato. A meta de energia
// é independente dos três macros. O pós já está fixado no saldo inicial.
function ajustarPorcoes(pratos,pos,alvo,pesoFibra=.33){
  // Referência de fibras usada como preferência leve, sem limite clínico.

  const referenciaFibra=alvo[3]*.014;
  const escala=[1.05/alvo[0],1.06/alvo[1],1/alvo[2],8/alvo[3],pesoFibra/referenciaFibra];
  const saldo=somaMenu(pos).map((v,i)=>(v-(alvo[i]??referenciaFibra))*escala[i]);
  const minimoBase=k=>Math.ceil(tetos[k]*(['frango','peixe','carne'].includes(k) ? .16 : .21));
  const vars=[];
  for(const [nome,itens] of pratos){
    const minimo=k=>["Almoço","Jantar"].includes(nome)&&["frango","carne","peixe","tofu","soja","firme"].includes(k)?80:minimoBase(k);
    const grupo={massa:0};
    let reserva=itens.reduce((s,[k])=>s+minimo(k),0);
    for(const item of itens){
      const [k,g]=item,limite=tetos[k],min=minimo(k);
      const coef=escala.map((w,i)=>tabela[k][i+1]*w/100);
      reserva-=min;
      item[1]=Math.max(min,Math.min(g,limite,650-grupo.massa-reserva));
      grupo.massa+=item[1];
      coef.forEach((x,i)=>saldo[i]+=item[1]*x);
      vars.push({item,grupo,min,limite,coef});
    }
  }
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]+a[4]*b[4];
  function mover(v,q){
    v.item[1]+=q;
    v.grupo.massa+=q;
    for(let i=0;i<5;i++)saldo[i]+=v.coef[i]*q;
  }
  // Movimentos individuais e em pares permitem trocar carboidrato por
  // proteína sem perder o equilíbrio energético ao arredondar em gramas.
  const passos=vars.map(a=>({a,b:null,x:1,y:0,c:a.coef,norma:dot(a.coef,a.coef)}));
  for(let i=0;i<vars.length;i++)for(let j=0;j<i;j++){
    const a=vars[i],b=vars[j];
    if(a.item[0]===b.item[0])continue;
    const ratio=a.coef[3]/b.coef[3];
    const x=ratio>=1?1:Math.round(1/ratio),y=-Math.max(1,Math.round(ratio));
    const c=a.coef.map((v,i)=>v*x+b.coef[i]*y);
    passos.push({a,b,x,y,c,norma:dot(c,c)});
  }
  for(let rodada=0;rodada<48;rodada++){
    let melhor=0,escolha;
    for(const passo of passos){
      const {a,b,x,y,c,norma}=passo;
      let max=Math.min((a.limite-a.item[1])/x,(650-a.grupo.massa)/x);
      let min=Math.max((a.min-a.item[1])/x,-a.item[1]);
      if(b){
        max=Math.min(max,(b.item[1]-b.min)/-y);
        min=Math.max(min,(b.limite-b.item[1])/y,(650-b.grupo.massa)/y);
        if(a.grupo===b.grupo){
          max=Math.min((a.limite-a.item[1])/x,(b.item[1]-b.min)/-y);
          min=Math.max((a.min-a.item[1])/x,(b.limite-b.item[1])/y);
          if(x+y>0)max=Math.min(max,(650-a.grupo.massa)/(x+y));
          if(x+y<0)min=Math.max(min,(650-a.grupo.massa)/(x+y));
        }
      }
      if(max<1&&min>-1)continue;
      const grad=dot(c,saldo);
      if(norma<1e-14)continue;
      const q=Math.max(Math.ceil(min),Math.min(Math.floor(max),Math.round(-grad/norma)));
      const ganho=-q*(2*grad+q*norma);
      if(ganho>melhor){melhor=ganho;escolha=[a,b,x*q,y*q]}
    }
    if(melhor<1e-12)break;
    const [a,b,x,y]=escolha;
    mover(a,x);
    if(b)mover(b,y);
  }
  return somaMenu([...pos,...pratos.flatMap(p=>p[1])]);
}

function mostrarMenu(meta, extra, energia, menu=null, cabecalho=$("nutri").innerHTML) {
  const op=opcoesMenu();
  if(!op.proteina){
    $("dieta").textContent="Não há fonte principal compatível nesta seleção. Para planejar refeições sem soja e sem carnes, consulte um nutricionista.";
    return;
  }
  const {pos,pratos,total}=menu||montarMenu(meta,extra,energia);
  if([...pos,...pratos.flatMap(x=>x[1])].some(([k])=>op.evitar.has(k))){
    $("dieta").textContent="Cardápio oculto por incompatibilidade com seus filtros.";return;
  }
  const restaurar=proximo=>{
    $("nutri").innerHTML=cabecalho;
    mostrarMenu(meta,extra,energia,proximo,cabecalho);
    $("trocasMenu").open=true;
    $("trocasMenu").scrollIntoView({block:"nearest"});
  };
  const resumo = (m) =>
    '<small class="conta">' +
    numero(energiaMenu(m)) +
    " kcal · " +
    numero(m[0], 1) +
    " g de proteína · " +
    numero(m[1], 1) +
    " g de carboidratos · " +
    numero(m[2], 1) +
    " g de gorduras · " + numero(m[4],1) + " g de fibras</small>";
  const comida = (itens) =>
    '<ul class="porcoes">' +
    itens
      .map(
        ([id, g]) =>
          "<li><span>" +
          tabela[id][0] +
          "</span> <strong>" +
          numero(g, Number.isInteger(g) ? 0 : 1) +
          " g</strong></li>",
      )
      .join("") +
    "</ul>" +
    resumo(somaMenu(itens));
  $("dieta").innerHTML =
    "<h3>Dieta · exemplo de um dia</h3><p>Porções em gramas da parte comestível, no preparo indicado. " +
    (pos.length
      ? "O pós-treino acima já faz parte do total. Você pode mudar a ordem das refeições conforme o horário do treino."
      : descanso
        ? "Dia de descanso, sem refeição extra."
        : "Exemplo geral até você preencher o perfil.") +
    "</p>" +
    pratos
      .map(([nome, itens]) => "<article><b>" + nome + "</b>" + comida(itens) + "</article>")
      .join("") +
    '<div class="post"><b>Total do cardápio' +
    (pos.length ? " com pós-treino" : "") +
    "</b>" +
    resumo(total) +
    '</div><p class="muted">Valores aproximados. Marcas, preparo e arredondamento alteram os totais. Confira os ingredientes e rótulos. Para adaptar porções, alergias ou restrições, procure um nutricionista.</p>';
  ferramentasMenu({pos,pratos,total},meta,energia,restaurar);
  const metas=[energia,...meta],obtidos=[total[3],...total.slice(0,3)];
  const nomes=['Energia','Proteínas','Carboidratos','Gorduras'];
  let alerta=false;
  const linhas=metas.map((alvo,i)=>{
    const diff=obtidos[i]-alvo;
    const fora=Math.abs(diff)>(i?alvo*.10:25);
    alerta = alerta || fora;
    const fmt=x=>numero(x,i?1:0);
    const sinal=Number(diff.toFixed(i?1:0))>0?'+':'';
    return '<tr><th scope="row">'+nomes[i]+' ('+(i?'g':'kcal')+')</th><td>'+fmt(alvo)+'</td><td>'+fmt(obtidos[i])+'</td><td>'+(fora?'⚠ ':'')+sinal+fmt(diff)+'</td></tr>';
  }).join('');
  const usados=[...new Set([...pos,...pratos.flatMap(p=>p[1])].map(([k])=>k))];
  const fontes=usados.map(k=>{
    const [nome,p,c,g,e,f,fonte]=tabela[k];
    return '<p><b>'+nome+'</b> · '+fonte+'<br>'+numero(e,1)+' kcal · '+[p,c,g,f].map((v,i)=>numero(v,1)+' g de '+['proteínas','carboidratos','gorduras','fibras'][i]).join(' · ')+'</p>';
  }).join('');
  $('dieta').insertAdjacentHTML('beforeend',
    '<div class="painel"><table class="balanco"><caption>Referência e cardápio do dia</caption><thead><tr><th>Medida</th><th>Meta</th><th>Menu</th><th>Dif.</th></tr></thead><tbody>'+linhas+'</tbody></table>'+
    (alerta?'<p role="status"><b>O cardápio ficou fora da referência.</b> ⚠ indica diferença superior a 25 kcal ou a 10% de um macro. Confira os filtros ou troque a base ou a proteína. Esses limites são critérios do aplicativo.</p>':'')+
    (total[4]>energia*.021?'<p>Teor de fibras elevado em relação à referência geral de 14 g por 1.000 kcal. Revise as porções com um nutricionista antes de seguir este exemplo.</p>':'')+
    '<small>Diferença = menu menos meta, calculada antes do arredondamento. As fibras já fazem parte dos carboidratos totais.</small></div>'+
    '<details><summary>Composição por 100 g e fontes</summary>'+
    (usados.includes('soja')?'<p>Soja texturizada · consideramos 100 g secos para 300 g hidratados e escorridos. Pese a porção hidratada. O rendimento varia.</p>':'')+
    (usados.includes('whey')?'<p>O suplemento é um exemplo de rótulo. Confira a composição do seu produto.</p>':'')+
    fontes+'</details>');
  if (pos.length)
    $("nutri").insertAdjacentHTML(
      "beforeend",
      '<h3>Pós-treino</h3><div class="post"><b>' +
        (posLiquido ? (pos.some(x=>x[0]==="whey")?"Shake com whey":"Vitamina de banana · bata com água") : "Refeição sólida") +
        " · " +
        numero(energiaMenu(somaMenu(pos))) +
        " kcal</b>" +
        comida(pos) +
        "<p>" +
        "A porção considera o esforço da sessão e os limites dos ingredientes." +
        ' Beba água. Não é preciso repor todo o gasto de uma vez.</p><button type="button" id="alternarPos">' +
        (posLiquido ? "Escolher refeição sólida" : "Escolher shake líquido") +
        "</button><p>Alternativas, não cumulativas. A composição dos ingredientes pode variar.</p></div>",
    );
  if (pos.length)
    $("alternarPos").onclick = () => {
      posLiquido = !posLiquido;
      alimentacao();
      salvarLocal();
    };
}

$("deficit").onchange=()=>{alimentacao();salvarLocal()};
function referenciaMacros(p, dia) {
  const jovem = p && p.idade < 18;
  let energia, nota;
  if (jovem) {
    const nivel = +val("atividade") <= 1.4 ? 0 : +val("atividade") <= 1.55 ? 1 : 2;
    const valores =
      p.sexo === "F"
        ? [1800, 2000, 2400]
        : p.idade === 14
          ? [2000, 2400, 2800]
          : p.idade === 15
            ? [2200, 2600, 3000]
            : [2400, 2800, 3200];
    energia = valores[nivel];
    nota =
      "Exemplo geral para a idade, sexo e atividade habitual da semana. A referência já considera os treinos e permanece a mesma no descanso. Durante o crescimento, as necessidades variam. Não use estes números como limites de consumo ou para emagrecer.";
  } else if (!p || !Number.isFinite(dia) || dia < 1600 || dia > 4500) {
    return null;
  } else {
    energia = dia;
    nota =
      "Distribuição ilustrativa para o valor energético indicado acima. Usamos percentuais gerais para evitar extrapolar a proteína pelo peso corporal.";
  }
  const fat = 0.3,
    protein = jovem ? 0.15 : 0.2;
  const items = [
    ["Proteínas", protein, 4],
    ["Carboidratos", 1 - fat - protein, 4],
    ["Gorduras", fat, 9],
  ];
  return {
    energia,
    meta: items.map(([, f, k]) => Math.round((energia * f) / k)),
    html:
      '<p class="muted">' +
      nota +
      '</p><div class="macros">' +
      items
        .map(
          ([nome, fator, k]) =>
            "<div><span>" +
            nome +
            "</span><strong>" +
            Math.round((energia * fator) / k) +
            " g</strong><small>" +
            Math.round(fator * 100) +
            "% da energia</small></div>",
        )
        .join("") +
      '</div><p class="muted">Referência educativa para um dia. Para definir porções e metas individuais, procure um nutricionista.</p>',
  };
}

function painelMacros(dia, peso, o) {
  const prot = Math.round(peso * o.proteina_kg);
  const parte = (4 * prot) / dia;
  const lip = Math.max(0.25, 0.35 - parte);
  const gord = Math.round((dia * lip) / 9),
    carb = Math.round((dia - prot * 4 - gord * 9) / 4);
  const itens = [
    ["Proteínas", prot, 4],
    ["Carboidratos", carb, 4],
    ["Gorduras", gord, 9],
  ];
  return {
    energia:dia,
    meta: [prot, carb, gord],
    html:
      '<div class="macros">' +
      itens
        .map(
          ([nome, g, k]) =>
            "<div><span>" +
            nome +
            "</span><strong>" +
            g +
            " g</strong><small>" +
            numero(((g * k) / dia) * 100, 1) +
            "% da energia</small></div>",
        )
        .join("") +
      "</div>" +
      '<p class="muted">A proteína usa ' +
      numero(o.proteina_kg, 1) +
      " g/kg. A estimativa reserva ao menos 25% da energia para gorduras e atribui o restante aos carboidratos. Valores arredondados." +
      (descanso ? "" : " O pós-treino já está incluído.") +
      "</p>",
  };
}

let metasPlano=null;
function referenciaDoDia(dia){
  const {idade,imc,peso,o}=perfil;
  const podeReduzir=idade>=18&&idade<60&&imc>=25&&+val("obj")===1&&!positivo()&&dia*.9>=1600&&dia<=4500;
  const reduzir=podeReduzir&&$("deficit").checked;
  const alvo=reduzir?dia*.9:dia;
  const proporcao=peso*o.proteina_kg*4/alvo;
  const ref=idade>=18&&imc>=18.5&&imc<30&&dia>=1600&&dia<=4500&&proporcao>=.15&&proporcao<=.3;
  return {podeReduzir,reduzir,ref,planoDia:ref?painelMacros(alvo,peso,o):referenciaMacros(perfil,alvo)};
}
const metasDe=plano=>plano&&perfil.idade>=18?[plano.energia,...plano.meta,plano.energia*.014].map(Math.round):null;
const basalPerfil=({peso,h,idade,sexo})=>10*peso+6.25*h-5*idade+(sexo==='M'?5:-161);
function alimentacao() {
  calcularAlimentacao();
  if(!perfil)return;
  metasAtivas=descanso||consulta!==null?
    metasDe(referenciaDoDia(estimarDia(basalPerfil(perfil),agenda[atual],false).dia).planoDia):metasPlano;
  const d=livro.dias[hoje82()];if(d)sincronizarMeta(d);
}
function calcularAlimentacao() {
  metasPlano=null;
  opcoesMenu();
  $("diaLabel").hidden = !perfil;
  $("diaMacro").innerHTML = perfil
    ? agenda
        .map((a, i) => '<option value="' + i + '">' + a.dia + " · " + a.nome + "</option>")
        .join("") + '<option value="off">Descanso · sem treino</option>'
    : "";
  if(perfil)$("diaMacro").value=descanso?"off":String(consulta??atual);
  $("rotina").hidden = !perfil;
  $("perfil").textContent = perfil
    ? perfil.idade +
      " anos · " +
      (perfil.sexo === "M" ? "Masculino" : "Feminino") +
      " · " +
      numero(perfil.h, 1) +
      " cm · " +
      numero(perfil.peso, 1) +
      " kg · " +
      perfil.o.nome
    : "Preencha o perfil para ver suas estimativas.";
  if(!perfil)return;
  let { idade, h, peso, sexo, imc, faixa, o } = perfil;
  $("nomeRotina").textContent =
    idade < 18 ? "Atividade habitual da semana, incluindo treinos" : "Atividade diária fora do treino";
  let basal = basalPerfil(perfil),
    adulto = idade >= 18;
  const sessao=agenda[consulta??atual];
  const { dia, rotina, adicional } = estimarDia(basal, sessao);
  let semana = agenda.reduce((s, x) => s + x.kcal, 0);
  let html =
    '<div class="grid">' +
    metric("IMC", numero(imc, 2), idade >= 18 ? faixa + " · kg/m²" : "kg/m² · avaliar por idade e sexo");
  if (adulto) {
    html +=
      metric("TMB estimada", numero(basal), "kcal/dia em repouso") +
      metric("Gasto diário", numero(dia), "kcal/dia · " + (descanso ? "descanso" : "com treino"));
  }
  html +=
    metric(
      descanso ? "Descanso" : sessao.dia + " · treino " + sessao.letra,
      numero(descanso ? 0 : sessao.kcal) + " kcal",
      "Sessões da semana ≈ " + numero(semana) + " kcal",
    ) + "</div>";
  if (adulto)
    html +=
      '<p class="muted">Rotina sem treino ≈ ' +
      numero(rotina) +
      " kcal. " +
      (descanso
        ? "Sem acréscimo de treino."
        : "A sessão acrescenta ≈ " +
          numero(adicional) +
          " kcal após descontar a atividade habitual desse período.") +
      " O gasto é aproximado. A rotina exclui o treino. O cardápio usa manutenção se a simulação de redução estiver desativada.</p>";
  else
    html +=
      "<p>Na adolescência, o crescimento altera as necessidades de energia. Para avaliar o IMC e planejar a alimentação, procure acompanhamento profissional.</p>";
  if(val("dietaTipo")==="vegana")html+="<p><b>Vitamina B12</b> · O cardápio não calcula B12. Planeje uma fonte confiável, como alimentos fortificados ou suplementação orientada por nutricionista.</p>";
  const {podeReduzir,reduzir,ref,planoDia}=referenciaDoDia(dia);
  $("deficitBox").hidden=!podeReduzir;
  if(!podeReduzir&&$("deficit").checked&&!descanso&&consulta===null){
    $("deficit").checked=false;
    html+="<p>A redução foi desativada porque a referência atual mudou. Confira a nova estimativa.</p>";
  }
  if(!descanso){
    const e=energiaDaSessao(sessao,peso);
    html+='<p class="muted" id="gastoInicio">Aquecimento de '+relogio(sessao.aquecimento)+' ≈ '+sessao.kcalInicio+' kcal · Musculação com pausas ≈ '+numero(e.resistido)+' kcal · Cardio ≈ '+numero(e.aerobico)+' kcal. O total já inclui as três partes, com arredondamento.'+(sessao.extra?' O cardio inclui '+relogio(sessao.extra)+' de caminhada leve.':'')+' </p>';
  }
  if(adulto&&(!Number.isFinite(dia)||dia<1600||dia>4500)){
    opcoesMenu(); // As preferências também fazem parte do backup sem cardápio.
    $("nutri").innerHTML=html+'<div class="painel" role="status"><h3>Cardápio indisponível</h3><p>O gasto estimado está fora da faixa de 1.600 a 4.500 kcal por dia usada pelo RITMO. Procure um nutricionista para definir suas necessidades e porções.</p></div>';
    $("dieta").textContent="";
    return;
  }
  html += "<h3>Macronutrientes do dia</h3>";

  metasPlano=metasDe(planoDia);
  html+="<p><b>"+(!adulto?"Cardápio ilustrativo":reduzir?"Simulação com redução de 10%":"Cardápio de manutenção")+" · ≈ "+numero(planoDia.energia)+" kcal</b></p>";
  if(!descanso&&adulto)
    html+='<p class="muted">O cálculo do dia já considera o aquecimento. '+(ref?'A proteína segue o peso e o objetivo. Carboidratos e gorduras acompanham a energia estimada.':'As proporções usam a energia estimada do dia.')+'</p>';
  // Água total (alimentos + bebidas). O gasto de manutenção já inclui a rotina
  // e o adicional da sessão. Não somar o treino ou o pós-treino novamente.
  // Referências: Manual MSD, Overview of Nutrition; EFSA, DRVs for water (2010).
  
  const geral = !adulto;
  const litros = geral ? (sexo === "F" ? 2 : 2.5)
    : dia / 1000;
  const agua = '<p id="aguaDia" style="border:1px solid var(--line);border-radius:13px;padding:12px 14px;margin:12px 0;line-height:1.5">' +
    '<strong>Água total · ≈ ' + litros.toFixed(1).replace(".", ",") + ' L/dia</strong> ' +
    '<small class="muted">(' + (geral ? 'referência geral' : 'estimativa') +
    ' incluindo alimentos e bebidas)</small></p>';
  $("nutri").innerHTML = html + planoDia.html;
  $("nutri").querySelector(".macros").insertAdjacentHTML("afterend", agua);
  $("aguaDia").append(document.createElement("br"),geral?"Referência geral para atividade moderada. Não considera calor nem suor.":"Aproximadamente 1 mL por kcal de manutenção, sem ajuste para calor ou suor. Não é uma meta obrigatória.");
  mostrarMenu(planoDia.meta, descanso ? null : adulto ? adicional : sessao.kcal, planoDia.energia);
}
const restricoes=()=>Array.from($('filtros').querySelectorAll('input:checked'),e=>e.value);
$('filtros').onchange=()=>{alimentacao();salvarLocal()};

