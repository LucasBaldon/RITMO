// Equivalência energética aproximada. Não presume equivalência nutricional.
function ferramentasMenu(menu,meta,energia,original){
  const {pratos,pos}=menu;
  const painel=document.createElement('details');
  painel.className='painel';painel.id='trocasMenu';
  painel.innerHTML='<summary>Trocas de alimentos</summary><h3>Substituir uma porção</h3><p>Escolha uma troca com energia semelhante. As opções respeitam seus filtros e os limites por porção e refeição. A troca vale até recalcular o plano.</p>';
  const origem=document.createElement('select'),destino=document.createElement('select');
  origem.setAttribute('aria-label','Porção atual');destino.setAttribute('aria-label','Alternativa');
  const grupos=[['arroz','batata','macarrao','mandioca','milho'],['peixe','carne','frango','tofu','soja','firme','ovo'],['feijao','lentilha'],['amendoim','castanha'],['brocolis','cenoura']];
  const {evitar}=opcoesMenu();
  const opcoes=[];
  for(const [p,[nome,itens]] of pratos.entries())for(const [i,[k,g]] of itens.entries()){
    const grupo=grupos.find(ids=>ids.includes(k))||[];
    const alternativas=[];
    for(const novo of grupo){
      if(evitar.has(novo)||itens.some(([id])=>id===novo))continue;
      const peso=Math.round(g*tabela[k][4]/tabela[novo][4]);
      if(["Almoço","Jantar"].includes(nome)&&["frango","peixe","carne","soja","tofu","firme"].includes(novo)&&peso<80)continue;
      if(peso<1||peso>tetos[novo]||itens.reduce((n,x)=>n+x[1],0)-g+peso>650)continue;
      const copia=JSON.parse(JSON.stringify(pratos));
      copia[p][1][i]=[novo,peso];
      const soma=somaMenu([...pos,...copia.flatMap(x=>x[1])]);
      if(!dentroDoPlano(soma,meta,energia))continue;
      alternativas.push({nome:tabela[novo][0]+' · '+peso+' g',pratos:copia,pos,total:soma});
    }
    if(alternativas.length){
      origem.add(new Option(nome+' · '+tabela[k][0]+' · '+g+' g',opcoes.length));
      opcoes.push(alternativas);
    }
  }
  if(opcoes.length){
    const resumo=document.createElement('small');
    resumo.className='trocaResumo';
    resumo.setAttribute('aria-live','polite');
    destino.onchange=()=>{
      resumo.textContent=origem.selectedOptions[0].textContent+' → '+destino.selectedOptions[0].textContent;
    };
    origem.onchange=()=>{
      destino.textContent='';
      opcoes[origem.value].forEach((item,i)=>destino.add(new Option(item.nome,i)));destino.onchange();
    };
    origem.onchange();
    painel.append(origem,destino,resumo,botao('Aplicar troca',()=>original(opcoes[origem.value][destino.value])));
  }else painel.append('Nenhuma troca dentro das margens atuais.');
  trocarPrato(painel,menu,meta,energia,original,evitar);
  painel.append(botao('Restaurar cardápio',()=>original(null)));
  $('dieta').prepend(painel);
}


function dentroDoPlano(total,metas,kcal){
 return Math.abs(total[3]-kcal)<=25&&metas.every((m,i)=>Math.abs(total[i]-m)<=m*.10);
}
function trocarPrato(painel,{pratos,pos},meta,energia,aplicar,evitar){
 const area=document.createElement('details'),sel=document.createElement('select'),opcoes=document.createElement('div');
 area.innerHTML='<summary>Trocar refeição inteira</summary><p>Alternativas aproximadas com até 25 kcal de diferença e variação de até 10% nos macros do dia. A troca dura até recalcular o plano.</p>';
 sel.setAttribute('aria-label','Refeição para substituir');
 pratos.forEach(([nome],i)=>sel.add(new Option(nome,i)));
 area.append(sel,opcoes);painel.append(area);
 const combinar=(lista,grupos)=>grupos.reduce((acc,g)=>acc.flatMap(a=>g.filter(k=>!evitar.has(k)).map(k=>a.concat(k))),lista);
 function buscar(){
   opcoes.replaceChildren();
   const i=+sel.value,[nome,itens]=pratos[i],alvo=somaMenu(itens),usados=new Set(itens.map(x=>x[0]));
   const principal=['Almoço','Jantar'].includes(nome);
   const combinacoes=combinar([[]],principal?
     [['arroz','macarrao','mandioca','milho','batata'],['frango','peixe','carne','firme','soja'],['lentilha','feijao'],['brocolis','cenoura'],['azeite']]:
     [['aveia','pao','milho','mandioca'],['ovo','iogurte','firme','tofu'],['banana','uva'],['castanha','abacate','amendoim']]);
   const alternativas=[];
   for(const ids of combinacoes){
     if(ids.filter(k=>!usados.has(k)).length<2)continue;
     const alternativa=ids.map(k=>[k,Math.round(tetos[k]*.45)]);
     const soma=ajustarPorcoes([[nome,alternativa]],[],alvo.slice(0,4).map(x=>Math.max(x,1)));
     if(Math.abs(soma[3]-alvo[3])>25||[0,1,2].some(j=>Math.abs(soma[j]-alvo[j])>Math.max(3,alvo[j]*.15)))continue;
     const copia=pratos.slice();copia[i]=[nome,alternativa];
     const total=somaMenu([...pos,...copia.flatMap(x=>x[1])]);
     if(!dentroDoPlano(total,meta,energia)||total[4]>Math.max(energia*.021,somaMenu([...pos,...pratos.flatMap(x=>x[1])])[4]))continue;
     alternativas.push({pratos:copia,pos,total,soma,erro:Math.abs(soma[3]-alvo[3])+soma.slice(0,3).reduce((n,v,j)=>n+Math.abs(v-alvo[j]),0)});
   }
   for(const alt of alternativas.sort((a,b)=>a.erro-b.erro).slice(0,3)){
     const p=document.createElement('p');
     p.textContent=alt.pratos[i][1].map(([k,g])=>tabela[k][0]+' '+g+' g').join(' · ');
     const [prot,carb,gord,kcal]=alt.soma;
     p.append(document.createElement('br'),[kcal,prot,carb,gord].map((x,j)=>numero(x,1)+[' kcal',' g proteína',' g carboidratos',' g gorduras'][j]).join(' · '),document.createElement('br'),botao('Usar refeição',()=>aplicar(alt)));
     opcoes.append(p);
   }
   if(!alternativas.length)opcoes.textContent='Nenhuma combinação compatível com essas porções e filtros. Tente trocar um ingrediente.';
 }
 area.ontoggle=()=>{if(area.open)buscar()};sel.onchange=buscar;
}
