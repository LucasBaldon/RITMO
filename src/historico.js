const CHAVE = "ritmo.portfolio.v2",
  campos = [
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
    "atividade",
  ];
let trocas = {},
  ciclos = {};
function idDia(s) {
  return (ciclos[s.dia] || ciclo) + "|" + s.dia + "|";
}
function botoesHistorico(media, data, render) {
  const a = document.createElement("div");
  a.className = "excluir";
  const dia = data.split("-").reverse().join("/");
  for (const tudo of [false, true]) {
    const b = document.createElement("button");
    b.type = "button";
    b.id = tudo ? "apagarTudo" : "apagarDia";
    b.textContent = tudo ? "Apagar todos os treinos" : "Apagar treino de " + dia;
    const alvo = (h) => tudo || dataHistorico(h) === data;
    b.disabled = !historico.some(alvo);
    b.onclick = () => {
      if (
        !confirm(
          "Apagar " +
            (tudo ? "todo o histórico de exercícios e cardio" : "os registros de " + dia) +
            " e as respectivas marcações? O perfil e as trocas serão mantidos. Esta ação é permanente.",
        )
      )
        return;
      const antes = historico,
        marcas = feitos;
      rascunhos.clear();
      const contador=rotacao.concluidos;
      const removidos=new Set(antes.filter(h=>alvo(h)&&h.sessaoCompleta&&h.arquivado).map(idSessao));
      rotacao.concluidos=tudo?0:Math.max(0,contador-removidos.size);
      const diaAtual=livro.dias[hoje82()];
      const fixa=diaAtual?.concluida;
      if(diaAtual&&(tudo||data===hoje82()))delete diaAtual.concluida;
      historico = antes.filter((h) => !alvo(h));
      feitos = new Set();
      if (!tudo)
        agenda.forEach((s, i) =>
          s.itens.forEach((_, j) => {
            if (
              marcas.has(i + "-" + j) &&
              historico.some((h) => h.id === chaveRegistro(s, j) && h.feito && !h.arquivado)
            )
              feitos.add(i + "-" + j);
          }),
        );
      if (salvarLocal() === false) {
        rotacao.concluidos=contador;if(diaAtual)diaAtual.concluida=fixa;
        historico = antes;
        feitos = marcas;
        alert("O navegador impediu a gravação. Nenhum registro foi apagado.");
        return;
      }
      mostrar();
      render();
      const aviso = document.createElement("p");
      aviso.setAttribute("role", "status");
      aviso.textContent = tudo ? "Histórico apagado." : "Registros de " + dia + " apagados.";
      media.querySelector(".excluir").after(aviso);
    };
    a.append(b);
  }
  media.append(a);
}

function cardioId(s) {
  return idDia(s)+"cardio|"+JSON.stringify([s.nome,s.cardioInfo.tipo,s.cardioInfo.intensidade,s.cardioInfo.ordem,s.cardioInfo.minutos,s.extra||0]);
}
// O histórico antigo nem sempre informa se havia cardio previsto.
function statusDia(hs) {
  if (!hs.length) return "vazio";
  if(hs.some(h=>h.sessaoCompleta===true)&&hs.some(h=>h.sessaoCompleta!==true))return "misto";
  if (hs.some((h) => h.sessaoCompleta === false || h.feito === false || h.arquivado === false))
    return "incompleto";
  if (hs.some((h) => !h.arquivado && h.sessaoCompleta == null)) return "incompleto";
  return hs.every((h) => h.sessaoCompleta === true && h.feito) ? "completo" : "incerto";
}
let historico = [],
  restaurando = true,
  ciclo = Date.now().toString(36),
  posLiquido = false;
function chaveRegistro(s, i) {
  return idDia(s) + s.itens[i].slice(0, 4).join("|");
}
function registrarConclusao(s, i, feito) {
  const id = chaveRegistro(s, i);
  let h = porId.get(id);
  if (feito && !h) {
    h = {
      id,
      k: s.itens[i][0],foco:s.itens[i][4],
      dia: s.dia,
      sessao: s.nome,
      series: s.itens[i][1],
      dataISO: chaveData(new Date()),
      data: new Date().toLocaleString("pt-BR"),
      feito: true,
    };
    h.arquivado = false;
    historico.push(h);porId.set(id,h);
  } else if (h) {
    h.feito = feito;
    if (!feito && !h.registros?.length){historico = historico.filter((x) => x !== h);porId.delete(id)}
  }
}

function tema(escuro) {
  document.body.classList.toggle("theme-dark", escuro);
  $("tema").textContent = escuro ? "Modo claro" : "Modo escuro";
  $("tema").setAttribute("aria-pressed", String(escuro));
  salvarLocal();
}
$("tema").onclick = () => {extras.auto=false;tema(!document.body.classList.contains("theme-dark"));if($("autoTema"))$("autoTema").checked=false};
$("guardar").onchange = () => {
  $("localstatus").textContent = $("guardar").checked
    ? "Os dados serão salvos ao confirmar o perfil."
    : anterior && anterior.guardar
      ? "Ao salvar as alterações, a cópia local será apagada."
      : "Dados somente nesta sessão.";
};

function dataHistorico(h) {
  if (h.dataISO && /^\d{4}-\d{2}-\d{2}$/.test(h.dataISO)) return h.dataISO;
  const m = String(h.data || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0") : "";
}
function chaveData(d) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
function abrirCalendario() {
  const media = $("historico82");
  let mes = new Date();
  mes.setDate(1);
  let selecionado = chaveData(new Date());
  const el = (tag, txt, cls) => {
    const e = document.createElement(tag);
    if (txt) e.textContent = txt;
    if (cls) e.className = cls;
    return e;
  };
  function render() {
    media.textContent = "";
    const nav = el("div", "", "cal-nav");
    const anterior = el("button", "‹"),
      proximo = el("button", "›"),
      hoje = el("button", "Hoje");
    anterior.setAttribute("aria-label", "Mês anterior");
    proximo.setAttribute("aria-label", "Próximo mês");
    for (const b of [anterior, proximo, hoje]) b.type = "button";
    nav.append(
      anterior,
      el("strong", mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })),
      proximo,
      hoje,
    );
    media.append(el("h2","Histórico"),nav);
    anterior.onclick = () => {
      mes.setMonth(mes.getMonth() - 1);
      selecionado = chaveData(mes);
      render();
    };
    proximo.onclick = () => {
      mes.setMonth(mes.getMonth() + 1);
      selecionado = chaveData(mes);
      render();
    };
    hoje.onclick = () => {
      mes = new Date();
      mes.setDate(1);
      selecionado = chaveData(new Date());
      render();
    };
    const grid = el("div", "", "cal-grid");
    for (const d of ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]) grid.append(el("small", d));
    for (let i = 0; i < mes.getDay(); i++) grid.append(el("span"));
    const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    const porData=new Map();
    for(const h of historico){
      const data=dataHistorico(h);
      if(!porData.has(data))porData.set(data,[]);
      porData.get(data).push(h);
    }
    let dias = 0;
    for (let i = 1; i <= total; i++) {
      const key = chaveData(new Date(mes.getFullYear(), mes.getMonth(), i));
      const hs = porData.get(key)||[];
      const b = el("button", String(i), "cal-dia");
      b.type = "button";
      const food=itens82(key).length>0,st=statusDia(hs);
      const tag=hs.length?(st==="completo"?"T":st==="misto"?"T/P":"P"):"";
      b.append(el("small",[tag,food?"A":""].filter(Boolean).join(" ")||" "));
      b.setAttribute("aria-pressed", String(key === selecionado));
      b.setAttribute("aria-label",key+" • Treino "+st+(food?", alimentação registrada":""));
      b.onclick = () => {
        selecionado = key;
        render();
      };
      grid.append(b);
    }
    media.append(grid,el("p","T · Treino concluído　 P · Parcial ou pendente　 A · Alimentação registrada"));
    const hs = porData.get(selecionado)||[];
    media.append(el("h3", selecionado.split("-").reverse().join("/")));
    const consumo=itens82(selecionado);
    media.append(el("h3","Alimentação"));
    if(consumo.length)resumo82(media,consumo,livro.dias[selecionado].meta);else media.append(el("p","Sem registro alimentar."));
    if(selecionado<=hoje82())media.append(botao("Abrir diário deste dia",()=>{data82=selecionado;aba("diario")}));
    media.append(el("h3","Treino"));
    botoesHistorico(media, selecionado, render);
    if (!hs.length)
      media.append(
        el(
          "p",
          historico.length
            ? "Nenhum exercício registrado neste dia."
            : "Histórico vazio. Marque um exercício ou registre uma série.",
        ),
      );
    if (!$("guardar").checked)
      media.append(
        el("p", "Para manter os registros ao fechar, ative Salvar neste navegador em Editar perfil."),
      );
    const grupos = new Map();
    for (const h of hs) {
      const key = (String(h.id || "").split("|")[0] || "") + "|" + h.dia + "|" + h.sessao;
      if (!grupos.has(key)) grupos.set(key, []);
      grupos.get(key).push(h);
    }
    if(statusDia(hs)==="misto"){
      const completas=[...grupos.values()].filter(g=>statusDia(g)==="completo").length;
      media.append(el("p",completas+" sessão(ões) completa(s) · "+(grupos.size-completas)+" parcial(is) ou pendente(s)"));
    }
    for (const registros of grupos.values()) {
      const box = el("section", "", "cal-sessao");
      box.append(
        el(
          "strong",
          registros[0].sessao +
            " · " +
            registros.filter((h) => h.feito && h.k !== "cardio").length +
            " exercício(s) concluído(s) · " +
            (registros.every((h) => h.arquivado) ? "Arquivado" : "Em registro"),
        ),
      );
      const meta = registros.find((h) => h.totalPrevisto != null);
      box.append(
        el(
          "p",
          meta
            ? "Musculação: " +
                meta.totalConcluido +
                "/" +
                meta.totalPrevisto +
                " · Cardio: " +
                (!meta.cardioPrevisto ? "Não previsto" : meta.cardioConcluido ? "Concluído" : "Sem registro")
            : !registros.every((h) => h.arquivado)
              ? "Sessão em andamento. Use Finalizar treino para arquivar."
              : statusDia(registros) === "completo"
                ? "Sessão completa"
                : statusDia(registros) === "incerto"
                  ? "Registro antigo sem dados suficientes para confirmar a conclusão."
                  : "Sessão parcial.",
        ),
      );
      for (const h of registros) {
        box.append(
          el(
            "p",
            [
              h.descricao || D.ex[h.k]?.[0] || h.k,
              h.feito ? "Concluído" : "Parcial",
              h.series ? "Séries previstas: " + h.series : null,

            ]
              .filter(Boolean)
              .join(" · "),
          ),
        );
        if(h.registros?.length){
          const lista=document.createElement("div");box.append(lista);
          listarSeries(lista,h,()=>{mostrar();render()});
        }
      }
      media.append(box);
    }
    const antigos = porData.get("")||[];
    if (antigos.length) {
      media.append(el("h3", "Registros sem data reconhecida"));
      for (const h of antigos)
        media.append(el("p", [h.data, D.ex[h.k]?.[0], h.sessao].filter(Boolean).join(" · ")));
    }
    resumoSemana(media,selecionado,render);
    painelHistorico(media,render);
  }
  render();
}

function pacote(){
 return JSON.stringify({formato:'ritmo-historico-1',historico});
}
function conferir(txt,existentes=historico){
 const obj=JSON.parse(txt);
 if(obj?.formato!=='ritmo-historico-1'||!Array.isArray(obj.historico)||!obj.historico.length)throw Error();
 return validarHistorico(obj.historico,existentes);
}
function validarHistorico(lista,existentes=[]){
 if(!Array.isArray(lista))throw Error('Histórico');
 const ids=new Set(existentes.map(h=>h.id)),novos=[];
 for(const h of lista){
  if(!h||typeof h.id!=='string'||!h.id||h.id.length>500||
   typeof h.k!=='string'||(h.k==='cardio'&&h.registros?.length)||!(h.k==='cardio'||Object.prototype.hasOwnProperty.call(D.ex,h.k))||
   typeof h.sessao!=='string'||typeof h.feito!=='boolean'||!['string','number'].includes(typeof h.dia)||
   typeof h.dataISO!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(h.dataISO)||new Date(h.dataISO).toISOString().slice(0,10)!==h.dataISO||
   !Array.isArray(h.registros??[])||(h.registros||[]).some(r=>!r||!Number.isFinite(r.carga)||r.carga<0||r.carga>1000||!Number.isInteger(r.reps)||r.reps<1||r.reps>600||!['Leve','Moderada','Alta'].includes(r.esforco)))throw Error();
  const clean={};
  for(const key of ['id','k','foco','sessao','dia','data','dataISO','descricao','series','feito','arquivado','totalPrevisto','totalConcluido','cardioPrevisto','cardioConcluido','sessaoCompleta']){
   const v=h[key]; if(v===undefined)continue;
   if(!['string','number','boolean'].includes(typeof v)||String(v).length>500||/[<>]/.test(String(v)))throw Error();
   if(['arquivado','cardioPrevisto','cardioConcluido','sessaoCompleta'].includes(key)&&typeof v!=='boolean')throw Error();
   if(['totalPrevisto','totalConcluido','series'].includes(key)&&(!Number.isInteger(v)||v<0||v>100))throw Error();
   clean[key]=v;
  }
  if(ids.has(h.id))continue;
  ids.add(h.id);
  if(h.registros)clean.registros=h.registros.map(({carga,reps,esforco,instante})=>{
    if(instante!==undefined && (!Number.isSafeInteger(instante)||instante<0))throw Error("Instante");
    return {carga,reps,esforco,instante};
  });
  novos.push(clean);
 }
 return novos;
}
function painelHistorico(media,render){
 const panel=document.createElement('details');
 panel.className='painel';
 panel.innerHTML='<summary>Evolução de cargas e backup</summary><div id="grafico"></div><p>O arquivo contém datas, exercícios e séries, sem os dados do perfil. Guarde-o em local privado. A importação mantém os registros existentes e não altera o treino em andamento.</p><div class="acoesBackup"><button id="baixarDados">Exportar histórico</button><button id="lerDados">Importar histórico</button></div><input hidden type="file" accept=".json,application/json" id="arquivoDados"><p role="status" id="msgDados"></p>';
 media.append(panel);
 const completo=document.createElement("div");
 completo.className="painel";
 completo.innerHTML="<strong>Backup completo</strong><p>Inclui diário alimentar, perfil, adaptações, preferências, histórico, trocas e posição do treino. Guarde em local privado. A triagem deve ser refeita. Para importar, abra Editar perfil.</p>";
 completo.append(botao("Exportar backup completo",exportarTudo));panel.append(completo);
 const g=$('grafico'), keys=[...new Set(historico.filter(h=>h.registros?.length&&dataHistorico(h)).map(h=>h.k))].filter(k=>D.ex[k]);
 if(!keys.length)g.textContent='Use “Registrar execução” em um exercício para acompanhar a maior carga de cada dia.';
 else{
  const s=document.createElement('select'),out=document.createElement('div');
  s.setAttribute('aria-label','Exercício para acompanhar');
  keys.forEach(k=>s.add(new Option(D.ex[k][0],k)));g.append(s,out);
  s.onchange=()=>{
   const dias=new Map();
   for(const h of historico)if(h.k===s.value&&dataHistorico(h))for(const r of h.registros||[])dias.set(dataHistorico(h),Math.max(dias.get(dataHistorico(h))||0,r.carga));
   const pontos=[...dias].sort().slice(-10),max=Math.max(1,...pontos.map(p=>p[1]));
   out.textContent='Carga máxima por dia · até 10 dias com séries';
   curvaCarga(out,pontos);
   for(const [dia,kg] of pontos){
    const linha=document.createElement('div');linha.className='cargaDia';
    linha.innerHTML='<span></span><div><i></i></div><b></b>';
    linha.firstChild.textContent=dia.split('-').reverse().join('/');
    linha.querySelector('i').style.width=(100*kg/max)+'%';
    linha.lastChild.textContent=numero(kg,1)+' kg';out.append(linha);
   }
  };s.onchange();
 }
 const msg=$('msgDados'),input=$('arquivoDados');
 $('baixarDados').disabled=!historico.length;
 $('baixarDados').onclick=()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pacote()],{type:'application/json'}));a.download='Ritmo-'+chaveData(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 $('lerDados').onclick=()=>input.click();
 input.onchange=async()=>{
  const f=input.files[0];input.value='';if(!f)return;
  if(f.size>10485760){msg.textContent='Arquivo maior que 10 MB.';return}
  let novos;
  try{novos=conferir(await f.text())}catch{msg.textContent='Backup inválido ou incompatível. Nenhum registro foi alterado.';return}
  if(!novos.length){msg.textContent='Todos os registros já existem.';return}
  if(!confirm('Adicionar '+novos.length+' registros ao histórico? Os existentes serão preservados.'+($('guardar').checked?'':' A importação ficará apenas nesta sessão.')))return;
  for(const h of novos)if(!h.arquivado){h.arquivado=true;h.sessaoCompleta=false}
  historico=historico.concat(novos);reindexar();const salvo=salvarLocal()!==false&&$('guardar').checked;
  render();$('grafico').parentElement.open=true;$('msgDados').textContent=novos.length+' registros importados'+(salvo?'.':' apenas nesta sessão.');
 };
}


