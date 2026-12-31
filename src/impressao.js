function prepararImpressao(){
  const papel=$("papel");
  papel.textContent="";
  if(!perfil||$("resultado").hidden){
    papel.textContent="RITMO · Preencha o perfil e abra o plano para imprimir a ficha.";
    return;
  }
  const dia=agenda[atual];
  const linha=(tipo,txt)=>{const el=document.createElement(tipo);el.textContent=txt;papel.append(el)};
  linha("h1","RITMO · "+dia.dia+" · "+dia.letra+" · "+dia.nome);
  linha("p",dur(dia)+" · Aquecimento "+relogio(dia.aquecimento));
  linha("p",orientar()+avisoFiltros(dia));
  const tab=document.createElement("table");papel.append(tab);
  const row=(valores,tag="td")=>{
    const tr=tab.insertRow();
    valores.forEach(v=>{const el=document.createElement(tag);el.textContent=v;tr.append(el)});
  };
  row(["Exercício","Séries × rep. / tempo","Pausa","Carga (kg)"],"th");
  for(const [k,q,r,p] of [...document.querySelectorAll('#lista .exercicio')].map(el=>dia.itens[Number(el.dataset.pos)]))row([D.ex[k][0],q+" × "+r,q>1?p+" s":"—","____________"]);
  linha("p",dia.cardio?"Cardio · "+dia.cardioInfo.tipo+" · "+detalheCardio(dia)+" · "+dia.cardioInfo.ordem:"Sem cardio programado");
  linha("p","Data ____ / ____ / ______     Observações __________________________________");
}
window.addEventListener("beforeprint",prepararImpressao);
$("print").onclick=()=>{prepararImpressao(); window.print()};
let perfil = null;
