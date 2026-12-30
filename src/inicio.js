let dados = null;
try {
  baseLocal=localStorage.getItem(CHAVE);
  dados=JSON.parse(baseLocal||"null");
  versao=Number.isSafeInteger(dados?.versao)?dados.versao:0;
  if(baseLocal&&!dados?.campos)throw Error("Perfil ausente");
} catch (e) {
  dados=null;
  if(baseLocal)alertaLocal("Cópia local ilegível. Exporte os dados disponíveis antes de substituir o perfil.");
}
opcoes();
marcarTempo();
$("aplicar").disabled = false;
$("carregando").hidden = true;
try {
if (dados && dados.campos) {
  $("guardar").checked = true;
  restaurarCampos(dados.campos);
  rotacao=lerRotacao(dados.rotacao);
  ciclo = typeof dados.ciclo === "string" ? dados.ciclo : ciclo;
  ciclos = dados.ciclos && typeof dados.ciclos === "object" ? dados.ciclos : {};
  caminhadas=new Set(Array.isArray(dados.caminhadas)?dados.caminhadas.filter(k=>typeof k==="string"):[]);
  trocas = dados.trocas && typeof dados.trocas === "object" ? dados.trocas : {};
  document.querySelectorAll("#filtros input").forEach(e=>e.checked=Array.isArray(dados.filtros)&&dados.filtros.includes(e.value));
  posLiquido = !!dados.posLiquido;
  historico = Array.isArray(dados.historico)
    ? dados.historico.filter(
        (h) =>
          h &&
          typeof h.id === "string" &&
          (Object.prototype.hasOwnProperty.call(D.ex, h.k) || h.k === "cardio") &&
          (!h.registros ||
            (Array.isArray(h.registros) && h.registros.every((r) => r && typeof r === "object"))),
      )
    : [];

  aplicarPreferencias(dados.preferencias);
  $("localstatus").textContent="Perfil recuperado. Confirme a triagem para retomar o treino.";
  tema(!!dados.escuro);
}
} catch (erro) {
  console.error("Falha na restauração", erro);
  perfil = null;

  $("guardar").checked = false;
  $("avisoLocal").hidden = false;
  $("avisoLocal").textContent = "Não foi possível recuperar o plano. A cópia local foi mantida. Confira o perfil antes de continuar.";
}
limparTriagem();
restaurando = false;
tela(!!perfil, false);
