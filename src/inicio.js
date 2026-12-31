let dados = null;
try {
  baseLocal=localStorage.getItem(CHAVE);
  dados=JSON.parse(baseLocal||"null");
  versao=Number.isSafeInteger(dados?.versao)?dados.versao:0;
  if(baseLocal&&!dados?.campos)throw Error("Perfil ausente");
} catch (e) {
  dados=null;versao=0;
  if(baseLocal)alertaLocal("Cópia local ilegível. Exporte os dados disponíveis antes de substituir o perfil.");
}
limparTriagem();
opcoes();
marcarTempo();
$("aplicar").disabled = false;
$("carregando").hidden = true;
try {
if (dados && dados.campos) {
  const historicoValidado=validarHistorico(dados.historico??[]);
  if(historicoValidado.length!==(dados.historico?.length??0))throw Error('Histórico duplicado');
  $("guardar").checked = true;
  restaurarCampos(dados.campos);
  rotacao=lerRotacao(dados.rotacao);
  ciclo = typeof dados.ciclo === "string" ? dados.ciclo : ciclo;
  ciclos = dados.ciclos && typeof dados.ciclos === "object" ? dados.ciclos : {};
  caminhadas=new Set(Array.isArray(dados.caminhadas)?dados.caminhadas.filter(k=>typeof k==="string"):[]);
  trocas = dados.trocas && typeof dados.trocas === "object" ? dados.trocas : {};
  document.querySelectorAll("#filtros input").forEach(e=>e.checked=Array.isArray(dados.filtros)&&dados.filtros.includes(e.value));
  posLiquido = !!dados.posLiquido;
  historico=historicoValidado;livro=validar82(dados.livro);
  const conhecidos=lista=>new Set(Array.isArray(lista)?lista.filter(k=>Object.hasOwnProperty.call(D.ex,k)):[]);
  favoritos=conhecidos(dados.favoritos);
  evitados=conhecidos(dados.evitados);
  aplicarPreferencias(dados.preferencias);
  $("localstatus").textContent="Perfil recuperado. Responda à triagem uma vez para abrir o plano automaticamente nas próximas visitas.";
  extras=lerExtras(dados.extras);tema(extras.auto?sistema.matches:!!dados.escuro);
  if(restaurarTriagem(dados.triagem)&&completo()){
    const entrada=validarPerfil();
    if(entrada&&gerar(entrada)){
      mostrar();
      aba(false);
      estadoGravacao("Salvo neste navegador.");
      $("localstatus").textContent="Perfil e triagem salvos neste navegador.";
    }
  }
}
} catch (erro) {
  console.error("Falha na restauração", erro);
  perfil = null;dados=null;versao=0;

  $("guardar").checked = false;
  $("avisoLocal").hidden = false;
  $("avisoLocal").textContent = "Não foi possível recuperar o plano. A cópia local foi mantida. Confira o perfil antes de continuar.";
}
if(!perfil)limparTriagem();
restaurando = false;
tela(!!perfil, false);

