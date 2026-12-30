function unidadeRep(r) {
  return r.endsWith(" s") ? "" : " rep.";
}
const $ = (id) => document.getElementById(id),
  val = (id) => $(id).value.trim();
D.obj.forEach((o, i) => $("obj").add(new Option(o.nome, i)));
function descrever() {
  const r = rotinas[val("div")];
  $("guiaDiv").textContent = r ? r[3] : "A divisão organiza os grupos musculares ao longo da semana.";
}
function opcoes() {
  const anterior = val("div"),
    d = +val("dias"),
    r = val("nivel") === "1" ? (d >= 4 ? 4 : 2) : d;
  const sel = $("div");
  sel.options.length = 0;
  sel.add(new Option("Automática · " + D.div[r], "0"));
  for (const [id, [nome, dias]] of Object.entries(rotinas))
    if (dias.includes(d)) sel.add(new Option(nome + " · " + d + " dias", id));
  for (let i = 2; i <= d; i++) sel.add(new Option(D.div[i], i));
  if ([...sel.options].some((x) => x.value === anterior)) sel.value = anterior;
  descrever();
  return r;
}
$("div").onchange = descrever;
$("dias").onchange = $("nivel").onchange = opcoes;
function sincronizarMarcas(){
  const ativos=new Set(historico.filter(h=>!h.arquivado&&h.feito).map(h=>h.id));
  feitos=new Set();
  agenda.forEach((s,i)=>s.itens.forEach((x,j)=>{
    if(ativos.has(chaveRegistro(s,j)))feitos.add(i+"-"+j);
  }));
}
let rotacao={};
let plano, agenda, atual, feitos;
function falha(id, msg) {
  limparErro();
  $("erro").textContent = msg;
  $("aviso").textContent = "Revise os dados para continuar.";
  {
    const campo = $(id);
    campo.setAttribute("aria-invalid", "true");
    if(id==="liberado"){
      campo.setAttribute("aria-describedby","erro");
      campo.focus();
      campo.scrollIntoView({block:"center"});
      return false;
    }
    campo.setAttribute("aria-describedby", id==="saude0"?"situacoes erroCampo":"erroCampo");
    const dica = document.createElement("small");
    dica.id = "erroCampo";
    dica.textContent = msg;
    campo.after(dica);
    campo.focus();
    campo.scrollIntoView({block:"center"});
  }
  return false;
}
function limparErro() {
  $("erroCampo")?.remove();
  for (const el of $("form").querySelectorAll('[aria-invalid="true"]')) {
    el.removeAttribute("aria-invalid");
    if(el.id==="saude0")el.setAttribute("aria-describedby","situacoes");
    else el.removeAttribute("aria-describedby");
  }
  $("erro").textContent = "";
}
function marcarTempo() {
  document
    .querySelectorAll("#atalhos button")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.min === val("tempo"))));
}
$("tempo").oninput = marcarTempo;
document.querySelectorAll("#atalhos button").forEach(
  (b) =>
    (b.onclick = () => {
      $("tempo").value = b.dataset.min;
      marcarTempo();
      $("erro").textContent = "";
    }),
);
function validarPerfil() {
  marcarTempo();
  if (!/^\d+$/.test(val("tempo")) || +val("tempo") < 30 || +val("tempo") > 120)
    return falha("tempo", "Informe de 30 a 120 minutos inteiros.");
  let idade = +val("idade"),
    h = +val("altura").replace(",", "."),
    peso = +val("peso").replace(",", "."),
    sexo = val("sexo");
  let decimal = /^[0-9]+([.,][0-9]{1,6})?$/;
    if (!/^[0-9]+$/.test(val("idade")) || idade < 14 || idade > 90)
      return falha("idade", "Informe uma idade inteira de 14 a 90 anos.");
    if (!sexo) return falha("sexo", "Selecione masculino ou feminino.");
    if (h >= 1.2 && h <= 2.3) h = Math.round(h * 1e8) / 1e6;
    if (!decimal.test(val("altura")) || h < 120 || h > 230)
      return falha("altura", "Use de 1,20 a 2,30 m ou de 120 a 230 cm.");
    if (!decimal.test(val("peso")) || peso < 35 || peso > 250)
      return falha("peso", "Informe um peso de 35 a 250 kg.");
  let imc = (peso * 10000) / (h * h),
    d = +val("dias"),
    n = +val("nivel"),
    o = D.obj[val("obj")],
    div = val("div") !== "0" ? val("div") : n === 1 ? (d >= 4 ? 4 : 2) : d;
  if (+val("obj") === 1 && (idade < 18 || imc < 18.5))
    return falha("obj", "Objetivo indisponível para este perfil. Selecione outro objetivo.");
  return {idade,h,peso,sexo,imc,d,n,o,div};
}
function gerar(entrada, confirmar=true) {
  const {idade,h,peso,sexo,imc,d,n,o,div}=entrada;
  $("erro").textContent = "";
  const tipo = rotinas[div],
    nomeDiv = tipo ? tipo[0] : D.div[div];
  let novo = montar(div, d, n, +val("obj"), +val("tempo"), val("modalidade"));
  const divisao = String(div)+"/"+d;
  const reiniciar=rotacao.divisao!==divisao || rotacao.indice>=d || rotacao.inicio>=novo.length;
  const ordem=reiniciar ? {divisao,inicio:0,indice:0,concluidos:0} : rotacao;
  const posicao=i=>(i+ordem.inicio)%novo.length;
  const proposta=(div === "combo" ? "Seg Ter Qui Sex Sáb" : D.sem[d])
    .split(" ")
    .map((dia, i) => ({ ...novo[posicao(i)], dia, letra: "ABCDEF"[posicao(i)] }));

  proposta.forEach(prepararTrocas);
  proposta.forEach(aplicarCaminhada);
  const pendentes=incompativeis(proposta);
  if(confirmar && pendentes.length && !confirm("O plano ou a data mudou. Arquivar "+pendentes.length+" registro(s) anterior(es) como parciais? As séries serão preservadas. Cancelar mantém os dados anteriores."))return false;
  if(confirmar && (anterior?.guardar||dados?.campos) && !$("guardar").checked){
    if(!removerCopia())return false;
  }
  arquivarPendentes(pendentes);
  rotacao=ordem;
  plano=novo;
  agenda=proposta;
  atual=rotacao.indice;
  indiceFoco=0;
  $("aviso").textContent="Treino atualizado · "+nomeDiv;
  $("equipamento").textContent = {
    cal: "Pode exigir barra fixa, elástico de assistência, banco e apoio firme.",
    livre: "Halteres, barras, anilhas e banco, conforme exercício.",
    maq: "Máquinas de musculação e polias.",
    misto: "Combinação de equipamentos e pesos livres.",
  }[val("modalidade")];
  $("tag").textContent="SEU TREINO · "+o.nome.toUpperCase();
  $("titulo").textContent =
    o.nome + " · " + nomeDiv + " · " + $("modalidade").selectedOptions[0].textContent;
  $("resumo").textContent =
    d +
    " dias por semana  •  Até " +
    val("tempo") +
    " min por sessão";
  if (tipo) $("resumo").textContent += " • " + agenda.map((s) => s.dia).join(" / ");
  let faixa =
    imc < 18.5
      ? "abaixo do peso"
      : imc < 25
        ? "peso normal"
        : imc < 30
          ? "sobrepeso"
          : imc < 35
            ? "obesidade grau I"
            : imc < 40
              ? "obesidade grau II"
              : "obesidade grau III";
  perfil = { idade, h, peso, sexo, imc, faixa, o };
  agenda.forEach(s=>atualizarGasto(s,peso));
  sincronizarMarcas();
  return true;
}
function inserirMotivo(s, i, grupo) {
  const box = document.createElement("details");
  box.className = "why";
  const title = document.createElement("summary");
  title.textContent = "Por que este exercício?";
  title.setAttribute("aria-label", "Justificativa de " + D.ex[s.itens[i][0]][0]);
  box.append(title);
  box.ontoggle = () => {
    if (box.open && box.children.length === 1)
      for (const [nome, valor] of motivo(s, i)) {
        const p = document.createElement("p"),
          b = document.createElement("b");
        b.textContent = nome + " · ";
        p.append(b, valor);
        box.append(p);
      }
  };
  grupo.append(box);
}

function mostrar() {
  reindexar();
  $("proximo").textContent="Próximo treino: "+agenda[rotacao.indice].letra+" · "+agenda[rotacao.indice].dia;
  $("orientacao").textContent=orientar()+avisoFiltros(agenda[atual]);
  $("tabs").innerHTML = agenda
    .map(
      (s, i) =>
        '<button aria-pressed="' +
        (atual === i) +
        '" class="' +
        (atual === i ? "active" : "") +
        '"><b>' +
        s.dia +
        "</b><span>Treino " +
        s.letra +
        "</span></button>",
    )
    .join("");
  [...$("tabs").children].forEach(
    (b, i) =>
      (b.onclick = () => {
        atual = i; indiceFoco=0;
        pararPausa();consulta=null;descanso=false;
        mostrar();
        $("tabs").children[i].focus();
      }),
  );
  let s = agenda[atual];
  $("lista").innerHTML =
    '<div class="row"><h2>' +
    s.nome +
    '</h2><small id="count"></small></div><small>' +
    dur(s) +
    '</small><div class="track"><div id="bar"></div></div>' + painelTempo(s) + blocoInicial(s) + '<details><summary>Séries por grupo muscular</summary><p>' +
    s.distribuicao +
    "</p><p>Cada série conta para o foco principal. Exercícios compostos também recrutam outros músculos.</p><p>Estimativa com 1 min de preparação por exercício, tempo de execução e pausas entre séries. A duração real pode variar.</p></details>";
  s.itens.forEach(([k, q, r, p, foco], i) => {
    let linha = document.createElement("div"),
      id = atual + "-" + i;
    linha.className = "item";
    linha.innerHTML =
      '<input type="checkbox" aria-label="Concluir ' +
      D.ex[k][0] +
      '"><div><strong>' +
      D.ex[k][0] +
      "</strong><small>" +
      foco +
      " · " +
      q +
      (q === 1 ? " série" : " séries") +
      " × " +
      r +
      unidadeRep(r) +
      (q === 1 ? " · série única" : " · " + p + " s de descanso") +
      "</small></div><button>Ver</button>";
    let check = linha.firstChild;
    check.checked = feitos.has(id);
    check.onchange = () => {
      if(!diaVigente(s)){check.checked=!check.checked;return}
      if (check.checked) feitos.add(id);
      else feitos.delete(id);
      registrarConclusao(s,i,check.checked);salvarLocal();
      progresso();
    };
    const verBtn = linha.lastChild;
    verBtn.setAttribute("aria-label","Ver "+D.ex[k][0]);
    verBtn.onclick = () => ver(k);
    const par = document.createElement("span"),
      trocar = document.createElement("button");
    par.className = "acoesEx";
    trocar.className = "trocar";
    trocar.type = "button";
    trocar.textContent = "Trocar";
    trocar.setAttribute("aria-label", "Trocar " + D.ex[k][0]);
    trocar.onclick = () => {
      if (check.checked || porId.get(chaveRegistro(s,i))?.registros?.length) {
        $("sessaoStatus").textContent = check.checked
          ? "Desmarque o exercício para trocá-lo."
          : "Este exercício já tem séries registradas. Finalize a sessão antes de trocá-lo.";
        $("sessaoStatus").scrollIntoView({ block: "center" });
        return;
      }
      escolherTroca(s, i);
    };
    par.append(verBtn, trocar);
    linha.append(par);
    const grupo=document.createElement("div");grupo.className="exercicio";
    grupo.append(linha);$("lista").append(grupo);
    inserirMotivo(s,i,grupo);
  });
  controlesSessao();
  progresso();
  alimentacao();
}
function progresso() {
  let total = agenda[atual].itens.length,
    n =
      $("lista").querySelectorAll(".item input[type=checkbox]:checked").length;
  $("count").textContent = n + " de " + total;
  $("bar").style.width = (total ? Math.min(100, Math.max(0, (n / total) * 100)) : 0) + "%";
}
let anterior = null;
$("rotinaPerfil").innerHTML = $("atividade").innerHTML;
function ajustarRotina() {
  $("textoRotina").textContent =
    val("idade") && +val("idade") < 18
      ? "Atividade habitual da semana, incluindo treinos"
      : "Atividade diária fora do treino";
}
function tela(plano, move = true) {
  pararPausa();
  limparErro();
  $("resultado").hidden = !plano;
  $("form").hidden = plano;
  $("fluxo").classList.toggle("pronto", plano);
  $("resultado").classList.toggle("entrar", plano);
  $("form").classList.toggle("entrar", !plano);
  $("aplicar").textContent = anterior ? "Salvar alterações →" : "Ver meu plano →";
  $("cancelarEdicao").hidden = !anterior;
  $("etapa").textContent = anterior ? "Editar perfil" : "Seu perfil";
  if (move) {
    window.scrollTo(0, 0);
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
    aba:!$("guia").hidden?"guia":!$("info").hidden,
    gravida:val('gravida'),mov:movimentos(),perguntas:perguntasDOM.map(el=>el.value),ok:$("liberado").checked,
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
  aplicarMovimentos(anterior.mov);
  perguntasDOM.forEach((el,i)=>el.value=anterior.perguntas[i]);
  $("liberado").checked=anterior.ok;avisoSaude();
  $("guardar").checked = anterior.guardar;
  $("localstatus").textContent = anterior.status;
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
  for(const [k,q,r,p] of dia.itens)row([D.ex[k][0],q+" × "+r,q>1?p+" s":"—","____________"]);
  linha("p",dia.cardio?"Cardio · "+dia.cardioInfo.tipo+" · "+detalheCardio(dia)+" · "+dia.cardioInfo.ordem:"Sem cardio programado");
  linha("p","Data ____ / ____ / ______     Observações __________________________________");
}
window.addEventListener("beforeprint",prepararImpressao);
$("print").onclick=()=>{prepararImpressao(); window.print()};
let perfil = null;
function aba(food) {
 const alvo=food==="guia"?"btGuia":food?"btFood":"btTreino";
 for(const [id,painel] of [["btGuia","guia"],["btTreino","work"],["btFood","info"]]){
   const ativo=alvo===id;
   $(painel).hidden=!ativo;
   $(id).classList.toggle("active",ativo);
   $(id).setAttribute("aria-pressed",String(ativo));
 }
}
$("btGuia").onclick=()=>aba("guia");
function filtrarGuia(){
 const normal=v=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const termo=normal($("buscaGuia").value);
 let total=0;
 for(const grupo of document.querySelectorAll("#guia .grupoG")){
  let n=0;
  for(const ficha of grupo.querySelectorAll("details")){
   ficha.hidden=!normal(grupo.firstChild.textContent+" "+ficha.textContent).includes(termo);
   if(!ficha.hidden)n++;
  }
  grupo.hidden=!n;total+=n;
 }
 $("contaGuia").textContent=total?(total===1?"1 resultado":total+" resultados"):"Nenhum resultado. Tente outra palavra ou apague a busca.";
}
$("buscaGuia").oninput=filtrarGuia;
filtrarGuia();
$("btFood").onclick = () => aba(true);
$("btTreino").onclick = () => aba(false);
$("atividade").onchange = ()=>{alimentacao();salvarLocal()};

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
  const item = imagens[k],
    nome = D.ex[k][0],
    media = $("media");
  $("nome").textContent = nome;
  media.textContent = "";
  const grid = document.createElement("div");
  grid.className = item.frames.length === 2 ? "pair" : "single-panel";
  item.frames.forEach((src, i) => {
    const col = document.createElement("div"),
      img = document.createElement("img"),
      caption = document.createElement("small");
    img.alt =
      nome +
      " — " +
      (item.frames.length === 1 ? "posições ilustradas" : i ? "posição final" : "posição inicial");
    img.src = src;
    caption.textContent = item.frames.length === 1 ? "Início e posição final" : i ? "Final" : "Início";
    col.append(img, caption);
    grid.append(col);
  });
  media.append(grid);
  const note = document.createElement("p");
  note.textContent =
    "Ilustração · " +
    item.source +
    ". Referência educativa; confirme a técnica e o equipamento com um profissional.";
  media.append(note);
  if(item.source==="Esquema de movimento"){note.textContent=motivos[k]+" O círculo indica a região em destaque.";}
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
    opcoes = opcoesTroca(s, i);
  $("nome").textContent = "Trocar exercício";
  media.innerHTML = '<p></p><div class="choices"></div>';
  media.firstChild.textContent =
    D.ex[old[0]][0] +
    " · " +
    old[4] +
    ". " +
    (opcoes.length
      ? "Escolha uma alternativa para este dia. As séries e pausas se ajustam ao tempo disponível."
      : "Não há outra opção para este grupo que caiba na sessão sem repetir exercícios.");
  for (const { x, categoria, tempo } of opcoes) {
    const b = document.createElement("button");
    b.type = "button";
    const nome = document.createElement("strong"),
      info = document.createElement("small");
    nome.textContent = D.ex[x[0]][0];
    info.textContent =
      categoria +
      " · " +
      x[1] +
      " × " +
      x[2] +
      unidadeRep(x[2]) +
      (x[1] > 1 ? " · " + x[3] + " s de pausa" : "") +
      " · sessão de " +
      relogio(s.extra?7200:tempo + 60*s.cardio);
    b.append(nome, info);
    media.lastChild.append(b);
    b.onclick = () => {
      if(s.extra&&$("cardioCheck").checked&&tempo!==s.tempo){
        $("modal").close();$("sessaoStatus").textContent="Desmarque o cardio antes de alterar a duração da caminhada.";return;
      }
      s.itens[i] = x;
      atualizarSessao(s);
      aplicarCaminhada(s);
      atualizarGasto(s,perfil.peso);
      trocas[s.codigo] = s.itens.map((v) => [v[0],v[1],v[3]]);
      $("modal").close();
      mostrar();salvarLocal();
      $("sessaoStatus").textContent = "Exercício alterado para " + D.ex[x[0]][0] + ".";
      document.querySelectorAll(".trocar")[i].focus();
    };
  }
  $("modal").showModal();
  $("modal").scrollTop = 0;
}
function controlesSessao() {
  const s = agenda[atual];
  const tools = document.createElement("div");
  tools.className = "sessao-tools";
  tools.innerHTML =
    '<button type="button" id="verHistorico">Histórico de exercícios</button><button type="button" id="finalizarSessao">Finalizar treino</button><small role="status" id="sessaoStatus"></small>';
  $("lista").prepend(tools);
  $("verHistorico").onclick = abrirCalendario;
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
      progresso();salvarLocal();
    };
  }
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
    checks.forEach((c, i) => registrarConclusao(s, i, c.checked));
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
    if(completo){
      rotacao.concluidos++;
      descanso=false;consulta=null;
      const proxima=(plano.length+rotacao.inicio+atual+1)%plano.length;
      rotacao.indice=(atual+1)%agenda.length;
      if(rotacao.indice===0){
        rotacao.inicio=proxima;
        gerar(validarPerfil(),false);
      }else atual=rotacao.indice;
    }
    if(salvarLocal()===false){restaurarSessao(anteriorSessao);return}
    pararPausa();mostrar();
    $("sessaoStatus").textContent = completo
      ? (cardioOK ? "Treino completo arquivado." : "Musculação concluída. Cardio sem registro.")
      : "Treino parcial arquivado.";
  };
  [...$("lista").querySelectorAll(".item")].forEach((linha, i) => {
    registroDeSeries(linha,s,i);
  });
  montarFoco();
}
