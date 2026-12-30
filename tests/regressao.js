(async()=>{
 const assert=(x,m)=>{if(!x)throw Error(m)},click=k=>$(k).click(),q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],wait=ms=>new Promise(r=>setTimeout(r,ms));
 const set=(k,v)=>{$(k).value=v;$(k).dispatchEvent(new Event('change',{bubbles:true}))};
 const no=()=>perguntasDOM.forEach(e=>set(e.id,'nao'));
 const make=(p={})=>{
   if($('form').hidden)click('editar');
   aplicarMovimentos(p.mov||[]);
   const f={idade:25,altura:175,peso:70,sexo:'M',nivel:1,obj:0,modalidade:'misto',dias:3,tempo:60,rotinaPerfil:1.55,...p};
   for(const [k,v] of Object.entries(f))if(k!=='mov'&&k!=='div')set(k,v);
   no();opcoes();set('div',p.div||'0');click('aplicar');assert($('form').hidden,'perfil '+$('erro').textContent);
 };
 const checkLayout=()=>assert(document.documentElement.scrollWidth<=innerWidth+1,'largura '+document.documentElement.scrollWidth);
 const letras=()=>agenda.map(s=>s.letra).join('');
 const full=()=>{all('.item input').forEach(el=>{if(!el.checked)el.click()});if($('cardioCheck')&&!$('cardioCheck').checked)click('cardioCheck');click('finalizarSessao')};
 window.confirm=()=>true;
 const pacoteCompleto=d=>JSON.stringify({formato:'ritmo-perfil-2',dados:d});
 const rodada=location.search;
 if(rodada==='?1'){
   $('guardar').checked=true;make();click('cardioCheck');q('.item input').click();
   assert(agenda[0].cardio===9&&historico.length===2,'ponto de partida');
   console.error("ANTERIOR OK");return;
 }
 set('tempo',120);no();window.confirm=()=>false;click('aplicar');
 assert(!$('form').hidden&&historico.every(h=>!h.arquivado),'cancelar arquivamento');
 window.confirm=()=>true;click('aplicar');
 assert(agenda[0].cardio===39.5&&!$('cardioCheck').checked&&feitos.size===0,'cardio não herdado');
 assert(historico.filter(h=>h.arquivado).length===2,'guardar anteriores');
 const previsto=agenda[0].itens.length+1;
 let gravacoes=0,desenhos=0;
 const escrever=Storage.prototype.setItem,desenhar=mostrar;
 Storage.prototype.setItem=function(...args){gravacoes++;return escrever.apply(this,args)};
 mostrar=()=>{desenhos++;return desenhar()};
 all('.item input').forEach(el=>el.click());click('cardioCheck');
 gravacoes=0;click('finalizarSessao');
 assert(gravacoes===1,'uma gravação '+gravacoes);
 assert(historico.filter(h=>h.sessaoCompleta).length===previsto,'quantidade exata');
 assert(statusDia(historico)==='misto','calendário');
 click('verHistorico');assert(q('.cal-misto'),'classe mista');$('modal').close();
 desenhos=0;make();assert(desenhos===1,'renderização única');
 const diaAtivo=atual;iniciarPausa(60);click('btFood');set('diaMacro',2);click('btTreino');
 assert(atual===diaAtivo&&!$('relogio').hidden,'consulta independente');click('parar');
 click('editar');set('saude0','sim');click('aplicar');click('cancelarEdicao');
 assert(!$('form').hidden&&positivo(),'triagem cancelada');
 no();click('aplicar');
 make({peso:85,obj:1});click('btFood');click('deficit');click('editar');click('aplicar');
 assert($('deficit').checked,'preservar redução');
 click('btTreino');make({mov:['joelho','ombro']});prepararImpressao();
 assert($('papel').textContent.includes("Sem cardio programado"),'impressão');
 make();
 const serie=(peso)=>{q('.registro input').value=peso;q('.registro button').click()};
 serie('17');serie('20');
 q('.linhaSerie button').click();q('.linhaSerie input').value='25';q('.linhaSerie button').click();
 q('.linhaSerie:last-child button:last-child').click();
 assert(q('.registro input').value==='25','preencher após editar');
 const Real=Date,hoje=chaveData(new Date());
 window.Date=class extends Real{constructor(...args){super(...(args.length?args:[Real.now()+86400000]))}static now(){return Real.now()+86400000}};
 serie('27');serie('27');
 const series=historico.filter(h=>h.registros?.length);
 assert(series.length===2&&series[0].dataISO===hoje&&series[1].dataISO===chaveData(new Date()),'datas distintas');
 
 const ok=dadosCompletos();
 validarCompleto(pacoteCompleto(ok));
 for(const mudar of [d=>d.ciclo='',d=>d.ciclos=[],d=>d.rotacao={},d=>d.trocas=[],d=>d.rotacao.indice=9,d=>d.filtros=['x'],d=>d.preferencias.tipo='x',d=>d.rotacao.divisao='4/6',d=>d.historico.push(d.historico[0])]){
   const copia=JSON.parse(JSON.stringify(ok));mudar(copia);let falhou=false;
   try{validarCompleto(pacoteCompleto(copia))}catch{falhou=true}
   assert(falhou,'rejeitar backup '+mudar);
 }
 all(".item input")[1].click();all(".registro button")[1].click();assert(new Set(historico.map(h=>h.id)).size===historico.length,'registro único após marcar');
 const antes=JSON.stringify(rotacao);
 Storage.prototype.setItem=function(){throw Error('quota')};
 all(".item input").forEach(el=>{if(!el.checked)el.click()});click("cardioCheck");const quant=historico.length;click("finalizarSessao");assert(JSON.stringify(rotacao)===antes&&historico.length===quant&&historico.some(h=>!h.arquivado)&&!$('conflito').hidden,'rollback');
 Storage.prototype.setItem=escrever;window.Date=Real;
 const externo=JSON.parse(localStorage.getItem(CHAVE));externo.campos.peso='88';
 localStorage.setItem(CHAVE,JSON.stringify(externo));click('tema');
 assert(JSON.parse(localStorage.getItem(CHAVE)).campos.peso==='88'&&!$('conflito').hidden,'conflito');
 console.error('REGRESSAO OK '+previsto+' itens');
})().catch(e=>console.error('FALHA '+e+' '+e.stack));
