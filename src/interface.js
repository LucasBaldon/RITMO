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
  agenda.forEach((s,i)=>s.itens.forEach((_,j)=>{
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
// Formulário e importação de backup compartilham limites, conversões e objetivo.
function medidas(c,erro){
  const inteiro=(v,min,max)=>/^\d+$/.test(v)&&+v>=min&&+v<=max;
  const decimal=v=>/^\d+([.,]\d{1,6})?$/.test(v)?Number(v.replace(",",".")):NaN;
  if(!inteiro(c.tempo,30,120))return erro("tempo","Informe de 30 a 120 minutos inteiros.");
  if(!inteiro(c.idade,14,90))return erro("idade","Informe uma idade inteira de 14 a 90 anos.");
  if(!["M","F"].includes(c.sexo))return erro("sexo","Selecione masculino ou feminino.");
  const altura=decimal(c.altura),peso=decimal(c.peso);
  const h=altura>=1.2&&altura<=2.3?Math.round(altura*1e8)/1e6:altura;
  if(!(h>=120&&h<=230))return erro("altura","Use de 1,20 a 2,30 m ou de 120 a 230 cm.");
  if(!(peso>=35&&peso<=250))return erro("peso","Informe um peso de 35 a 250 kg.");
  const imc=peso*10000/(h*h);
  if(+c.obj===1&&(+c.idade<18||imc<18.5))return erro("obj","Objetivo indisponível para este perfil. Selecione outro objetivo.");
  return {idade:+c.idade,h,peso,sexo:c.sexo,imc};
}
function divisaoPerfil(c){
  return c.div!=="0"?c.div:String(+c.nivel===1?(+c.dias>=4?4:2):+c.dias);
}
function validarPerfil(){
  marcarTempo();
  const c=Object.fromEntries(campos.map(id=>[id,val(id)]));
  const dadosPerfil=medidas(c,falha);
  if(!dadosPerfil)return false;
  return {...dadosPerfil,d:+c.dias,n:+c.nivel,o:D.obj[c.obj],div:divisaoPerfil(c)};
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

  proposta.forEach(restaurarCurto);
  proposta.forEach(prepararTrocas);
  proposta.forEach(respeitarPreferencias);
  proposta.forEach(aplicarCaminhada);
  const pendentes=incompativeis(proposta);
  if(pendentes.length && !confirm("A mudança afeta "+[...new Set(pendentes.map(h=>h.dia+" · "+h.sessao))].join(", ")+". Arquivar "+pendentes.length+" registro(s) como parciais? As séries serão preservadas. Cancelar mantém os dados anteriores."))return false;
  if(confirmar && (anterior?.guardar||dados?.campos) && !$("guardar").checked){
    if(!removerCopia())return false;
  }
  // Registrar apenas propostas aceitas. Uma nova montagem deve recuperar os mesmos IDs.
  for(const dia of proposta)if(dia.trocaAutomatica)salvarTroca(dia);
  arquivarPendentes(pendentes);
  rotacao=ordem;
  plano=novo;
  agenda=proposta;
  atual=rotacao.indice;
  if(confirmar){
    const abertos=registrosAbertos();
    const pendente=agenda.findIndex(dia=>temPendencia(dia,abertos));
    if(pendente>=0)atual=pendente;
  }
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
  if(!agenda.some(s=>s.original))delete extras.curto;
  agenda.forEach(s=>{atualizarGasto(s,peso);if(s.original)atualizarGasto(s.original,peso)});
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
  $("ultimoStatus")?.remove();
  $("irSeries").onclick=()=>document.querySelector("#lista .exercicio:not([hidden])")?.scrollIntoView({block:"start"});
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
    '</small><div class="track"><div id="bar"></div></div>' + '<details><summary>Aquecimento · '+s.aquecimento/60+' min e divisão do tempo</summary>'+blocoInicial(s)+painelTempo(s)+'</details>' + '<details><summary>Séries por grupo muscular</summary><p>' +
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
      atualizarSemana();progresso();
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
    preferenciasExercicio(grupo,s,i);
  });
  controlesSessao();
  painelSemana();
  painelHoje();
  opcoesTempo(s);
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

