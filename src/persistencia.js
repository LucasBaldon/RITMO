// A cópia lida na abertura é a referência para detectar gravações concorrentes.
let baseLocal=null, versao=0;
const porId=new Map(), ultimas=new Map();
function reindexar(){
  porId.clear();ultimas.clear();
  const datas=new Map();
  for(const h of historico){
    porId.set(h.id,h);
    const serie=h.registros?.[h.registros.length-1];
    if(!serie)continue;
    const ordem=dataHistorico(h)+"-"+String(serie.instante||0).padStart(16,"0");
    if(ordem>=(datas.get(h.k)||"")){
      datas.set(h.k,ordem);ultimas.set(h.k,serie);
    }
  }
}
function chavesSessao(s){
  const chaves=new Set(s.itens.map((_,i)=>chaveRegistro(s,i)));
  if(s.cardio)chaves.add(cardioId(s));
  return chaves;
}
function incompativeis(proposta){
  const previstas=new Map();
  for(const s of proposta)for(const id of chavesSessao(s))previstas.set(id,s.nome);
  const hoje=chaveData(new Date());
  return historico.filter(h=>h.arquivado===false &&
    (previstas.get(h.id)!==h.sessao || dataHistorico(h)!==hoje));
}
function arquivarPendentes(lista){
  const grupo='parcial-'+Date.now().toString(36)+'-';
  for(const h of lista){
    h.id=grupo+h.id;
    h.arquivado=true;h.sessaoCompleta=false;
  }
}
// Na virada do dia não atribuir marcações antigas à sessão de hoje.
function diaVigente(s){
  const data=chaveData(new Date());
  const pendentes=historico.filter(h=>!h.arquivado&&h.id.startsWith(idDia(s))&&dataHistorico(h)!==data);
  if(!pendentes.length)return true;
  if(confirm('Mudou a data. Arquivar o registro anterior como parcial e começar hoje? As séries anteriores ficarão no calendário. Repita a ação na nova sessão.')){
    const estado=instantaneo();
    arquivarPendentes(pendentes);
    ciclos[s.dia]=Date.now().toString(36);
    sincronizarMarcas();
    if(salvarLocal()===false)restaurarSessao(estado);
    else {pararPausa();mostrar()}
  }
  return false;
}
function salvarTroca(dia){
  // null indica que vale o exercício original. O volume pertence ao plano atual.
  const ids=dia.itens.map(([id],i)=>id===dia.base[i][0]?null:id);
  if(ids.some(Boolean))trocas[dia.codigo]=ids;
  else delete trocas[dia.codigo];
}
function instantaneo(){
  return {curto:extras.curto,metaHoje:livro.dias[hoje82()],trocas:{...trocas},agenda:agenda.slice(),plano,atual,consulta,descanso,indiceFoco,feitos:new Set(feitos),
    rotacao:{...rotacao},ciclos:{...ciclos},historico:historico.map(h=>h.arquivado?h:{...h})};
}
function restaurarSessao(estado){
  extras.curto=estado.curto;
  if(estado.metaHoje)livro.dias[hoje82()]=estado.metaHoje;else delete livro.dias[hoje82()];
  ({trocas,agenda,plano,atual,consulta,descanso,indiceFoco,feitos,rotacao,ciclos,historico}=estado);
  mostrar();
  $("sessaoStatus").textContent="Sessão mantida em aberto. Verifique o aviso de armazenamento.";
}
function estadoGravacao(texto){
  $("localstatus").textContent=texto;
  $("estadoCopia").textContent=texto;
}
function alertaLocal(texto){
  estadoGravacao("Gravação suspensa. Confira o aviso antes de sair.");
  const aviso=$("conflito");
  aviso.hidden=false;aviso.textContent=texto+" ";
  if(perfil&&$("form").hidden)aviso.append(botao("Exportar esta sessão",exportarTudo));
  aviso.append(botao("Recarregar dados salvos",()=>{
    if(confirm("Descartar alterações desta aba e reabrir os dados salvos?"))location.reload();
  }));
  return false;
}
function conferirVersao(){
  try{
    if(localStorage.getItem(CHAVE)===baseLocal)return true;
    return alertaLocal("Outra aba alterou ou apagou os dados. Gravação suspensa para preservar a versão mais recente.");
  }catch{return alertaLocal("Armazenamento indisponível. As alterações ficam apenas nesta aba.")}
}
window.addEventListener("storage",e=>{
  if((e.key===CHAVE||e.key===null)&&$("guardar").checked)conferirVersao();
});
function gravavel(){return !$("guardar").checked||conferirVersao()}
function removerCopia(){
  if(!conferirVersao())return false;
  try{
    localStorage.removeItem(CHAVE);baseLocal=null;dados=null;versao=0;return true;
  }catch{return alertaLocal("A cópia local não pôde ser apagada.")}
}
function gravarEstado(estado){
  if(!conferirVersao())return false;
  if(baseLocal&&!dados&&!versao&&!confirm("Substituir uma cópia antiga que não pôde ser carregada?"))return alertaLocal("Substituição cancelada.");
  try{
    const json=JSON.stringify({...estado,versao:versao+1});
    localStorage.setItem(CHAVE,json);
    baseLocal=json;dados=estado;versao++;
    $("conflito").hidden=true;
    estadoGravacao("Salvo neste navegador.");
    return true;
  }catch{return alertaLocal("Não foi possível salvar. A cópia anterior foi mantida. Exporte as alterações antes de sair.")}
}
function salvarLocal(){
  if(restaurando||!$("form").hidden)return;
  if(!$("guardar").checked){estadoGravacao("Somente nesta aba. Exporte antes de sair.");return}
  estadoGravacao("Salvando…");
  return gravarEstado({...dadosCompletos(),triagem:triagemLocal()});
}

