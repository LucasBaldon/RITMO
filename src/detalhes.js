function mapa(k, media) {
  const [prim, sec] = ativacao[k],
    f = perfil && perfil.sexo === "F";
  const painel = document.createElement("div");
  painel.className = "atlas";
  const nav = document.createElement("div");
  nav.className = "atlasNav";
  const partes = Array.from(media.children);
  const svg = (lado, titulo, vista) => {
    const modelo = anatomia["body" + (f ? "Female" : "") + lado];
    return (
      '<div><svg aria-label="' +
      titulo +
      '" viewBox="' +
      vista +
      '" xmlns="http://www.w3.org/2000/svg">' +
      modelo
        .map(([id, path]) => {
          const tipo = prim.includes(id) ? "principal" : sec.includes(id) ? "auxiliar" : "neutro";
          return (
            '<path class="' +
            tipo +
            '" ' +
            (tipo === "neutro" ? "" : 'data-id="' + id + '"') +
            ' d="' +
            path +
            '"><title>' +
            (musculos[id] || titulo) +
            "</title></path>"
          );
        })
        .join("") +
      "</svg><small>" +
      titulo +
      "</small></div>"
    );
  };
  const linha = (arr, classe, label) =>
    '<div class="chips"><b>' +
    label +
    "</b>" +
    arr
      .map(
        (id) =>
          '<button type="button" aria-pressed="false" data-id="' +
          id +
          '" class="' +
          classe +
          '">' +
          musculos[id] +
          "</button>",
      )
      .join("") +
    "</div>";
  painel.innerHTML =
    '<div class="vistas">' +
    svg("Front", "Frente", f ? "-50 -40 734 1538" : "0 0 724 1448") +
    svg("Back", "Costas", f ? "756 0 774 1448" : "724 0 724 1448") +
    "</div>" +
    linha(prim, "principal", "Principal") +
    (sec.length ? linha(sec, "auxiliar", "Auxiliar") : "") +
    '<p role="status"></p><p>Mapa esquemático. A participação de cada região varia com a execução. As cores indicam função, sem medir intensidade.</p>';
  nav.innerHTML = '<button type="button">Execução</button><button type="button">Mapa muscular</button>';
  media.prepend(nav);
  media.append(painel);
  function abrir(indice) {
    partes.forEach((el) => (el.hidden = !!indice));
    if(indice)jogador?.video.pause();
    painel.hidden = !indice;
    [...nav.children].forEach((el, i) => el.setAttribute("aria-pressed", String(i === indice)));
    $("modal").scrollTop = 0;
  }
  [...nav.children].forEach((el, i) => (el.onclick = () => abrir(i)));
  let ativo = "";
  function selecionar(id) {
    ativo = ativo === id ? "" : id;
    painel.querySelectorAll("[data-id]").forEach((el) => {
      let marcou = el.dataset.id === ativo;
      el.classList.toggle("suave", !!ativo && !marcou);
      if (el.tagName === "BUTTON") el.setAttribute("aria-pressed", String(marcou));
    });
    painel.querySelector("[role=status]").textContent = ativo
      ? musculos[ativo] +
        " · " +
        (prim.includes(ativo) ? "foco principal" : "participação auxiliar") +
        ". Toque novamente para ver todos."
      : "Toque na região colorida ou no nome para destacá-la.";
  }
  painel.querySelectorAll("[data-id]").forEach((el) => (el.onclick = () => selecionar(el.dataset.id)));
  selecionar("");
  abrir(0);
}

function ver(k) {
  liberarVideo();
  const nome=D.ex[k][0],media=$("media");
  $("nome").textContent=nome;media.textContent="";
  demonstrar(k,media);
  const note=document.createElement("p");
  note.textContent="Demonstração 3D ilustrativa. Equipamentos e amplitude podem variar. Confira a execução com um profissional.";
  media.append(note);
  if (k.includes("barra fixa") && k.startsWith("cal:")) {
    const p = document.createElement("p");
    p.textContent =
      "A imagem mostra assistência com elástico. Use barra e elástico adequados, com orientação profissional.";
    media.append(p);
  }
  if (k === "cal:elevação lateral isométrica sem carga") {
    const p = document.createElement("p");
    p.textContent = "Mantenha a posição indicada apenas pelo tempo da série, com controle e sem dor.";
    media.append(p);
  }
  mapa(k, media);
  $("modal").showModal();
  $("modal").scrollTop = 0;
}
document.querySelectorAll("#info a").forEach((a) => {
  a.target = "_blank";
  a.rel = "noopener noreferrer";
});

$("btPriv").onclick = () => {
  $("extra").focus({ preventScroll: true });
  $("extra").scrollIntoView({ block: "start" });
};
$("voltar").onclick = () => {
  window.scrollTo(0, 0);
  $("btPriv").focus({ preventScroll: true });
};
$("apagar").onclick = () => {
  if (confirm("Apagar perfil, progresso e histórico deste navegador?")) {
    try {
      if(!removerCopia())return;
    } catch (e) {
      alert("O navegador impediu a remoção dos dados.");
      return;
    }
    location.reload();
  }
};

function escolherTroca(s, i) {
  const media = $("media"),
    old = s.itens[i],
    opcoes = ordenarTrocas(opcoesTroca(s, i, true));
  const mesmoGrupo=opcoes.filter(v=>v.x[4]===old[4]);
  const outros=opcoes.filter(v=>v.x[4]!==old[4]);
  $("nome").textContent = "Trocar exercício";
  media.innerHTML = '<p></p><div class="choices"></div>';
  media.firstChild.textContent =
    D.ex[old[0]][0] +
    " · " +
    old[4] +
    ". " +
    (mesmoGrupo.length
      ? "Escolha uma alternativa para este dia. As séries e pausas se ajustam ao tempo disponível."
      : "Não há outra opção para este grupo que caiba na sessão sem repetir exercícios.");
  const escolhas=media.lastChild;
  let alternativas;
  if(outros.length){
    alternativas=document.createElement("details");
    alternativas.innerHTML="<summary>Mudar o grupo muscular</summary><p></p><div class='choices'></div>";
    alternativas.querySelector('p').textContent="Estas opções deixam de trabalhar "+old[4]+" nesta posição. A mudança exige confirmação.";
    media.append(alternativas);
  }
  for (const { x, categoria, tempo } of [...mesmoGrupo,...outros]) {
    const b = document.createElement("button");
    b.type = "button";
    const nome = document.createElement("strong"),
      info = document.createElement("small");
    nome.textContent = (favoritos.has(x[0])?"★ ":"")+D.ex[x[0]][0];
    info.textContent =
      categoria +
      " · " +
      x[1] +
      " × " +
      x[2] +
      unidadeRep(x[2]) +
      (x[1] > 1 ? " · " + x[3] + " s de pausa" : "") +
      " · sessão de " +
      relogio(s.extra?s.contexto[2]*60:tempo + 60*s.cardio)+
      (s.extra ? " · caminhada após a troca: "+relogio(Math.max(0,s.extra+s.tempo-tempo)) : "");
    b.append(nome, info);
    const mudaFoco=x[4]!==old[4];
    (mudaFoco?alternativas.lastChild:escolhas).append(b);
    b.onclick = () => {
      if(mudaFoco&&!confirm("Mudar o foco de "+old[4]+" para "+x[4]+"? Esta opção não substitui o trabalho de "+old[4]+"."))return;
      if(s.extra&&$("cardioCheck").checked&&tempo!==s.tempo){
        $("modal").close();$("sessaoStatus").textContent="Desmarque o cardio antes de alterar a duração da caminhada.";return;
      }
      rascunhos.delete(chaveRegistro(s,i));
      s.itens[i] = x;
      atualizarSessao(s);
      aplicarCaminhada(s);
      atualizarGasto(s,perfil.peso);
      salvarTroca(s);
      $("modal").close();
      mostrar();salvarLocal();
      $("sessaoStatus").textContent = "Exercício alterado para " + D.ex[x[0]][0] + ".";
      document.querySelectorAll(".trocar")[i].focus();
    };
  }
  $("modal").showModal();
  $("modal").scrollTop = 0;
}

