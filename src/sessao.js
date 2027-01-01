function controlesSessao() {
  const s = agenda[atual];
  const tools = document.createElement("div");
  tools.className = "sessao-tools";
  tools.innerHTML =
    '<button type="button" id="finalizarSessao">Finalizar treino</button><small role="status" id="sessaoStatus"></small>';
  
  
  if (s.cardio) {
    const box = document.createElement("section");
    box.className = "cardio-box";
    const c = s.cardioInfo;
    box.innerHTML =
      "<h3>Cardio recomendado</h3><p><b>" +
      c.tipo +
      "</b> · " +
      relogio(60*s.cardioInfo.minutos) +
      " · " +
      c.intensidade +
      "</p><p>" +
      c.ordem +
      ". " +
      c.motivo + (s.extra?" Caminhada leve ao final · "+relogio(s.extra)+".":"") +
      "</p><p>Gasto estimado: " +
      Math.round(energiaDaSessao(s,perfil.peso).aerobico) + " kcal" +
      ' · já incluído na sessão.</p><label><input type="checkbox" id="cardioCheck"> Cardio concluído (opcional)</label>';
    $("lista").append(box);
    const ck = $("cardioCheck");
    ck.checked = historico.some((h) => h.id === cardioId(s) && h.feito);
    controleCaminhada(s);
    ck.onchange = () => {
      if(!diaVigente(s)){ck.checked=!ck.checked;return}
      const id = cardioId(s);
      historico = historico.filter((h) => h.id !== id);
      if (ck.checked)
        historico.push({
          id,
          arquivado: false,
          k: "cardio",
          dia: s.dia,
          sessao: s.nome,
          dataISO: chaveData(new Date()),
          data: new Date().toLocaleString("pt-BR"),
          feito: true,
          descricao: c.tipo + " · " + detalheCardio(s) + " · " + c.intensidade,
        });
      atualizarSemana();progresso();salvarLocal();
    };
  }
  $("lista").append(tools);
  $("finalizarSessao").onclick = () => {
    if(!diaVigente(s))return;
    const checks = [...$("lista").querySelectorAll(".item input[type=checkbox]")];
    const n = checks.filter((c) => c.checked).length;
    const cardioOK = !s.cardio || !!$("cardioCheck")?.checked;
    const ativos=chavesSessao(s);
    if (!n && !historico.some(h=>!h.arquivado&&ativos.has(h.id))) {
      $("sessaoStatus").textContent = "Nenhum exercício registrado.";
      return;
    }
    const completo = n === s.itens.length && n > 0;
    if (
      !completo &&
      !window.confirm(
        "Treino parcial: " +
          n +
          "/" +
          s.itens.length +
          " exercícios; " +
          (cardioOK ? "cardio OK ou não previsto" : "cardio pendente") +
          ". Arquivar mesmo assim?",
      )
    )
      return;
    if(!gravavel())return;
    if(completo&&rotacao.indice!==atual&&!confirm("Você escolheu outro dia. Continuar a sequência a partir do treino selecionado?"))return;
    const anteriorSessao=instantaneo();
    checks.forEach((c, i) => registrarConclusao(s, Number(c.closest(".exercicio").dataset.pos), c.checked));
    for (const h of historico)
      if (!h.arquivado && ativos.has(h.id)) {
        h.arquivado = true;
        h.sessaoCompleta = completo;
        h.totalPrevisto = s.itens.length;
        h.totalConcluido = n;
        h.cardioPrevisto = !!s.cardio;
        h.cardioConcluido = !!s.cardio && cardioOK;
      }
    for (let i = 0; i < s.itens.length; i++) feitos.delete(atual + "-" + i);
    ciclos[s.dia] = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
    indiceFoco=0;
    if(completo)fixarConclusao();
    if(s.original){agenda[atual]=s.original;delete extras.curto}
    if(completo){
      rotacao.concluidos++;
      descanso=false;consulta=null;
      const proxima=(plano.length+rotacao.inicio+atual+1)%plano.length;
      rotacao.indice=(atual+1)%agenda.length;
      if(rotacao.indice===0){
        rotacao.inicio=proxima;
        if(!gerar(validarPerfil(),false)){
          restaurarSessao(anteriorSessao);
          $("sessaoStatus").textContent="Finalização cancelada. Os treinos continuam em aberto.";
          return;
        }
      }else atual=rotacao.indice;
    }
    if(salvarLocal()===false){restaurarSessao(anteriorSessao);return}
    for(const id of ativos)rascunhos.delete(id);
    pararPausa();mostrar();
    $("work").scrollIntoView({block:"start"});
    $("sessaoStatus").textContent = completo
      ? (cardioOK ? "Treino completo arquivado." : "Musculação concluída. Cardio sem registro.")
      : "Treino parcial arquivado.";
    const aviso=document.createElement("small");aviso.setAttribute("role","status");
    aviso.textContent=$("sessaoStatus").textContent;$("proximo").after(aviso);
    aviso.id="ultimoStatus";
  };
  [...$("lista").querySelectorAll(".item")].forEach((linha, i) => {
    registroDeSeries(linha,s,i);
  });
  organizar(s);montarFoco();
}

