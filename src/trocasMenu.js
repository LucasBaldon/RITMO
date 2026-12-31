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
      if(Math.abs(soma[3]-energia)>25||meta.some((m,j)=>Math.abs(m-soma[j])>m*.10))continue;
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
  painel.append(botao('Restaurar cardápio',()=>original(null)));
  $('dieta').prepend(painel);
}

