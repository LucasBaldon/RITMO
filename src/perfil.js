let anterior = null;
$("rotinaPerfil").innerHTML = $("atividade").innerHTML;
function ajustarRotina() {
  $('escolhaCardio').hidden=!['0','2'].includes(val('obj'));
  $("textoRotina").textContent =
    val("idade") && +val("idade") < 18
      ? "Atividade habitual da semana, incluindo treinos"
      : "Atividade diária fora do treino";
}
function tela(plano, move = true) {
  pararPausa();
  limparErro();
  $("resultado").hidden = !plano;
  $("form").hidden = plano;atualizarAviso();
  $("fluxo").classList.toggle("pronto", plano);
  $("resultado").classList.toggle("entrar", plano);
  $("form").classList.toggle("entrar", !plano);
  $("aplicar").textContent = anterior ? "Salvar alterações →" : "Ver meu plano →";
  $("cancelarEdicao").hidden = !anterior;
  $("etapa").textContent = anterior ? "Editar perfil" : "Seu perfil";
  if (move) {
    if(plano&&innerWidth<700)requestAnimationFrame(()=>window.scrollTo(0,Math.max(0,$("menu").getBoundingClientRect().top+scrollY-12)));
    else window.scrollTo(0, 0);
    $(plano ? "titulo" : "etapa").focus({ preventScroll: true });
  }
}
function restaurarCampos(d) {
  for (const k of campos) if (k !== "div" && typeof d[k] === "string") $(k).value = d[k];
  atualizarListaSaude();
  opcoes();
  $("div").value = d.div || "0";
  if (!val("div")) $("div").value = "0";
  $("rotinaPerfil").value = val("atividade");
  descrever();
  marcarTempo();
  ajustarRotina();
}
$("editar").onclick = () => {
  anterior = {
    aba:!$("diario").hidden?"diario":!$("historico82").hidden?"hist":!$("guia").hidden?"guia":!$("info").hidden,
    minCardio:val("minCardio"),gravida:val('gravida'),mov:movimentos(),perguntas:perguntasDOM.map(el=>el.value),ok:$("liberado").checked,
    dados: Object.fromEntries(campos.map((k) => [k, val(k)])),
    guardar: $("guardar").checked,
    status: $("localstatus").textContent,
  };
  $("rotinaPerfil").value = val("atividade");
  ajustarRotina();
  $("aviso").textContent = "";
  $("erro").textContent = "";
  tela(false);
};
$("cancelarEdicao").onclick = () => {
  if(!anterior)return;
  if(gestante())return falha('gravida',avisoGestacao);
  if(reconfirmar){
    falha(positivo()?"liberado":"saude0","A triagem mudou. Confira as respostas e salve o perfil para continuar.");
    return;
  }
  restaurarCampos(anterior.dados);
  $('gravida').value=anterior.gravida;
  $("minCardio").value=anterior.minCardio;
  aplicarMovimentos(anterior.mov);
  perguntasDOM.forEach((el,i)=>el.value=anterior.perguntas[i]);
  $("liberado").checked=anterior.ok;avisoSaude();
  $("guardar").checked = anterior.guardar;
  $("localstatus").textContent = $("conflito").hidden?anterior.status:"Alterações sem gravação confirmada.";
  anterior = null;
  tela(true);
};
function completo() {
  for (const k of [
    "idade",
    "sexo",
    "altura",
    "peso",
    "nivel",
    "obj",
    "dias",
    "tempo",
    "modalidade",
    "div",
    "rotinaPerfil",
  ]) {
    if (!val(k)) return falha(k, "Preencha todos os campos do perfil.");
  }
  return true;
}
function aplicarPerfil() {
  if (!completo()||!triagem()) return;
  if (
    (anterior?.guardar || dados?.campos) &&
    !$("guardar").checked &&
    !confirm(
      "Desativar o salvamento e remover a cópia local do perfil e do histórico? Os registros ficarão disponíveis apenas até fechar esta página.",
    )
  )
    return;
  const prev = val("atividade");
  $("atividade").value = val("rotinaPerfil");
  const entrada=validarPerfil();
  if (!entrada||!gerar(entrada)) {
    $("atividade").value = prev;
    return;
  }
  reconfirmar=false;
  consulta=null;descanso=false;
  mostrar();
  $("avisoLocal").hidden = true;
  const food = anterior?.aba||false;
  anterior = null;
  aba(food);
  tela(true);
  salvarLocal();
};
// Funciona também em prévias que permitem scripts, mas bloqueiam envios de formulário.
function abrirPlano(evento) {
  evento.preventDefault();
  if ($("form").hidden || $("aplicar").disabled) return;
  limparErro();
  try {
    aplicarPerfil();
  } catch (erro) {
    console.error("Falha ao montar o plano", erro);
    $("erro").textContent = "Não foi possível abrir o plano. Tente novamente no arquivo HTML baixado, em um navegador atualizado.";
    $("erro").scrollIntoView({block:"center"});
  }
}
$("aplicar").onclick = abrirPlano;
$("form").onsubmit = abrirPlano;
$("form").onkeydown = (e) => {
  if (e.key === "Enter" && !e.isComposing && e.target.matches("input:not([type=checkbox])")) abrirPlano(e);
};
$("form").oninput = () => {
  limparErro();
  $("aviso").textContent = "";
  ajustarRotina();
};
$("limparPerfil").onclick = () => $("confirmarLimpeza").showModal();
$("cancelarPerfil").onclick = () => $("confirmarLimpeza").close();
$("confirmarPerfil").onclick = () => {
  $("confirmarLimpeza").close();
  const manter = $("guardar").checked;
  $("form").reset();limparErro();avisoSaude();
  $("guardar").checked = manter;
  $("localstatus").textContent = $("guardar").checked
    ? "Os dados salvos serão atualizados quando você confirmar o perfil."
    : "Salvamento desativado. Os dados já salvos ficam no navegador.";
  $("idade").focus();
};
$("form").onreset = () =>
  setTimeout(() => {
    limparTriagem();
    $("div").value = "0";
    opcoes();
    marcarTempo();
    ajustarRotina();
    $("aviso").textContent = "";
    $("erro").textContent = "";
    $("equipamento").textContent = "";
  }, 0);

