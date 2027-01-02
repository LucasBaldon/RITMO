// Preferências ordenam opções já validadas pelo planejador.
let favoritos=new Set(), evitados=new Set();
function ordenarTrocas(opcoes){
  const peso=({x})=>favoritos.has(x[0])?1:0;
  return opcoes.filter(({x})=>!evitados.has(x[0])).sort((a,b)=>peso(b)-peso(a));
}
function registrosAbertos(){
  return new Set(historico.filter(h=>!h.arquivado).map(h=>h.id));
}
function temPendencia(dia,abertos){
  return [...chavesSessao(dia)].some(id=>abertos.has(id));
}
function respeitarPreferencias(dia){
  if(!evitados.size||historico.some(h=>!h.arquivado&&h.dia===dia.dia))return;
  const modo=dia.contexto[3];
  dia.itens.forEach(([id,,,,grupo],i)=>{
    if(!evitados.has(id))return;
    const troca=ordenarTrocas(opcoesTroca(dia,i)).find(({x})=>
      x[4]===grupo&&(modo==="misto"||guiado(x[0])||x[0].startsWith(modo+":")));
    if(troca){dia.itens[i]=troca.x;dia.trocaAutomatica=true;atualizarSessao(dia)}
  });
}
function preferenciasExercicio(grupo,dia,indice){
  const [id]=dia.itens[indice];
  const barra=document.createElement('div');
  barra.className='preferir';
  function atualizar(){
    estrela.textContent=favoritos.has(id)?'★ Favorito':'☆ Favoritar';
    evitar.textContent=evitados.has(id)?'Voltar a sugerir':'Evitar e trocar';
    estrela.setAttribute('aria-pressed',String(favoritos.has(id)));
    evitar.setAttribute('aria-pressed',String(evitados.has(id)));
  }
  const estrela=botao('',()=>{
    if(favoritos.has(id))favoritos.delete(id);
    else {favoritos.add(id);evitados.delete(id)}
    atualizar();salvarLocal();atualizarSemana();
  });
  const evitar=botao('',()=>{
    if(evitados.has(id)){evitados.delete(id);atualizar();salvarLocal();atualizarSemana();return}
    favoritos.delete(id);evitados.add(id);atualizar();salvarLocal();atualizarSemana();
    grupo.querySelector('.trocar').click();
  });
  barra.append(estrela,evitar);grupo.append(barra);atualizar();
}
function linhaGrafico(nome,valor,maximo,legenda){
  const linha=document.createElement('div');
  linha.className='linhaGrafico';
  const etiqueta=document.createElement('span'),barra=document.createElement('meter');
  etiqueta.textContent=nome+' · '+legenda;
  barra.min=0;barra.max=Math.max(1,maximo);barra.value=valor;
  barra.setAttribute('aria-label',etiqueta.textContent);
  linha.append(etiqueta,barra);return linha;
}
function painelSemana(){
  const caixa=document.createElement('details');
  caixa.id='semana';caixa.className='painel';
  caixa.innerHTML='<summary>Minha semana e evolução</summary><h3>Volume planejado</h3><p>Séries diretas no ciclo exibido. O intervalo desde o último registro é apenas uma referência de descanso. Ele não mede recuperação muscular.</p>';
  const totais=new Map(),grupos=new Map(),cargas=new Map(),ultima=new Map();
  for(const dia of agenda)for(const [id,series,,,foco] of dia.itens){
    totais.set(foco,(totais.get(foco)||0)+series);grupos.set(id,foco);
  }
  if(+val("obj")===0&&agenda.length===3){
    const baixos=[0,2,3,4].map(i=>nomesGrupo[i]).filter(g=>(totais.get(g)||0)<10);
    if(baixos.length)caixa.insertAdjacentHTML("beforeend","<p>Menos de 10 séries diretas neste ciclo para "+baixos.join(", ")+". Dez é uma referência de volume semanal para hipertrofia, não uma obrigação. Se já tolera o volume atual, considere sessões mais longas ou corpo inteiro em três dias.</p>");
  }
  for(const h of historico){
    const data=dataHistorico(h),foco=h.foco||grupos.get(h.k);
    if(!data)continue;
    if(foco&&(h.feito||h.registros?.length)&&data>(ultima.get(foco)||''))ultima.set(foco,data);
    if(!h.registros?.length||!D.ex[h.k])continue;
    if(!cargas.has(h.k))cargas.set(h.k,new Map());
    const dias=cargas.get(h.k);
    let maior=dias.get(data)||0;
    for(const r of h.registros)if(Number.isFinite(r.carga))maior=Math.max(maior,r.carga);
    dias.set(data,maior);
  }
  const hoje=Date.parse(chaveData(new Date()));
  for(const [foco,n] of totais){
    const dias=(hoje-Date.parse(ultima.get(foco)))/86400000;
    const quando=dias===0?'hoje':dias===1?'ontem':dias>1?'há '+dias+' dias':'sem registro';
    caixa.append(linhaGrafico(foco,n,Math.max(...totais.values()),quantidade(n,'série','séries')+' · '+quando));
  }
  const titulo=document.createElement('h3');titulo.textContent='Maior carga por dia';
  const grafico=document.createElement('div');caixa.append(titulo);
  if(cargas.size){
    const select=document.createElement('select');select.setAttribute('aria-label','Exercício para comparar');
    for(const id of cargas.keys())select.add(new Option(D.ex[id][0],id));
    select.onchange=()=>{
      const serie=[...cargas.get(select.value)].sort(([a],[b])=>a.localeCompare(b)).slice(-8);
      const max=Math.max(...serie.map(x=>x[1]));
      grafico.textContent='';
      serie.forEach(([data,kg],i)=>{
        const delta=i?kg-serie[i-1][1]:0;
        grafico.append(linhaGrafico(data.split('-').reverse().join('/'),kg,max,numero(kg,2)+' kg'+(i?' ('+(delta>0?'+':'')+numero(delta,2)+' kg)':'')));
      });
    };
    caixa.append(select);select.onchange();
  }else grafico.textContent='Registre uma série para iniciar o gráfico.';
  caixa.append(grafico);
  const prefs=document.createElement('p');
  prefs.textContent='Favoritos aparecem primeiro nas trocas. Exercícios evitados ficam fora das alternativas. Se o plano ainda incluir um deles, escolha a troca disponível. Ao gerar um plano, tentamos substituir os evitados pelo mesmo grupo e modalidade, preservando sessões iniciadas.';
  caixa.append(prefs);
  for(const [lista,tipo] of [[favoritos,'Favorito'],[evitados,'Evitar']])for(const id of lista){
    caixa.append(botao(tipo+' · '+D.ex[id][0]+' ×',()=>{lista.delete(id);salvarLocal();mostrar();$('semana').open=true}));
  }
  $('lista').querySelector('.sessao-tools').after(caixa);
  const abertos=registrosAbertos();
  for(const [i,dia] of agenda.entries())if(temPendencia(dia,abertos)){
    const retomar=botao('Retomar '+dia.dia+' · '+dia.letra,()=>$('tabs').children[i].click());
    retomar.className='retomar';caixa.before(retomar);
  }
}
function atualizarSemana(){
  metricas();
  if($("pesq81"))$("pesq81").oninput();
  const caixa=$('semana');if(!caixa)return;
  const aberta=caixa.open;
  caixa.remove();document.querySelectorAll('.retomar').forEach(el=>el.remove());
  painelSemana();$('semana').open=aberta;
}

