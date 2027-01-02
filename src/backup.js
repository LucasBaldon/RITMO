function preferenciasAtuais(){
 return {minCardio:val("minCardio"),movimentos:movimentos(),tipo:val('dietaTipo'),base:val('basePrato'),proteina:val('fonte'),deficit:$('deficit').checked};
}
function preferenciaCardio(v){
 return [...$('minCardio').options].some(op=>op.value===v)?v:'auto';
}
function aplicarPreferencias(p={}){
 $('minCardio').value=preferenciaCardio(p.minCardio);
 aplicarMovimentos(p.movimentos);
 $('dietaTipo').value=['vegetariana','vegana'].includes(p.tipo)?p.tipo:'livre';
 opcoesMenu();
 for(const [id,v] of [['basePrato',p.base],['fonte',p.proteina]]){
   if([...$(id).options].some(opt=>opt.value===v))$(id).value=v;
 }
 $('deficit').checked=p.deficit===true;
}
function dadosCompletos(){
  return {livro,
    campos:Object.fromEntries(campos.map(k=>[k,val(k)])),
    extras,favoritos:[...favoritos],evitados:[...evitados],historico,ciclo,ciclos,rotacao,preferencias:preferenciasAtuais(),trocas,
    caminhadas:[...caminhadas],filtros:restricoes(),posLiquido,escuro:document.body.classList.contains('theme-dark')
  };
}
function exportarTudo(){
 if(!perfil||!$('form').hidden)return;
 baixarPacote(dadosCompletos());
 extras.backup=Date.now();salvarLocal();atualizarAviso();
}
function baixarPacote(estado){
 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([JSON.stringify({formato:'ritmo-perfil-2',dados:estado})],{type:'application/json'}));
 a.download='Ritmo-completo-'+chaveData(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function validarCompleto(texto){
 const pacote=JSON.parse(texto),d=pacote.dados;
 if(pacote.formato!=='ritmo-perfil-2'||!d||!d.campos||!Array.isArray(d.historico))throw Error('Formato');
 const c=d.campos;
 for(const campo of campos){
   if(typeof c[campo]!=='string'||!c[campo]||c[campo].length>64)throw Error('Perfil');
   if($(campo).tagName==='SELECT'&&campo!=='div'&&![...$(campo).options].some(op=>op.value===c[campo]))throw Error('Opção');
 }
 const entre=(v,a,b)=>Number(v)>=a&&Number(v)<=b;
 medidas(c,()=>{throw Error('Valores')});
 const divValida=c.div==='0'||(/^[2-6]$/.test(c.div)&&+c.div<=+c.dias)||Object.prototype.hasOwnProperty.call(rotinas,c.div)&&rotinas[c.div][1].includes(+c.dias);
 if(!divValida)throw Error("Divisão");
 const objeto=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const lista=(itens,dominio)=>Array.isArray(itens)&&new Set(itens).size===itens.length&&itens.every(v=>dominio.includes(v));
 const idValido=x=>typeof x==="string"&&/^[a-z0-9-]{1,80}$/i.test(x);
 const dias=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
 const perfilLimpo=Object.fromEntries(campos.map(k=>[k,c[k]]));
 const tipo=divisaoPerfil(c);
 const quantidade=rotinas[tipo]?+c.dias:modelosLetra[tipo].length;
 const ordem=lerRotacao(d.rotacao);
 if(!objeto(d.rotacao)||!Number.isInteger(ordem.indice)||ordem.divisao!==tipo+'/'+c.dias||ordem.inicio>=quantidade)throw Error("Rotação");
 if(!objeto(d.ciclos)||!objeto(d.trocas)||!idValido(d.ciclo)||
    Object.entries(d.ciclos).some(([dia,id])=>!dias.includes(dia)||!idValido(id)))throw Error('Ciclos');
 const p=d.preferencias;
 // A versão .7 exportava ambos os campos vazios fora da faixa de energia.
 if(objeto(p)&&p.base===''&&p.proteina===''&&Array.isArray(d.filtros)){
   p.base='arroz';
   p.proteina=p.tipo==='livre'&&!d.filtros.includes('frango')?'frango':'soja';
 }
 const opcoes=[...document.querySelectorAll('#filtros input')].map(el=>el.value);
 if(!objeto(p)||!lista(p.movimentos,opcoesMovimento)||!lista(d.filtros,opcoes)||
   !['livre','vegetariana','vegana'].includes(p.tipo)||
   !['arroz','macarrao','mandioca','batata'].includes(p.base)||
   !['frango','carne','peixe','firme','soja','tofu', ''].includes(p.proteina)||
   [p.deficit,d.escuro,d.posLiquido].some(v=>typeof v!=='boolean'))throw Error('Preferências');
 const preferencias={minCardio:preferenciaCardio(p.minCardio),movimentos:p.movimentos,tipo:p.tipo,base:p.base,proteina:p.proteina,deficit:p.deficit};
 const existe=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(D.ex,k);
 function codigo(chave){
   if(typeof chave!=='string'||chave.length>1800)throw Error("Identificador");
   const [dia,nome,contexto,ids]=JSON.parse(chave);
   if(!dias.includes(dia)||typeof nome!=='string'||!Array.isArray(contexto)||contexto.length!==4||
     ![0,1,2,3].includes(contexto[0])||![1,2,3].includes(contexto[1])||
     !Number.isInteger(contexto[2])||!entre(contexto[2],30,120)||
     !['misto','cal','livre','maq'].includes(contexto[3])||
     !Array.isArray(ids)||!ids.every(existe)||!entre(ids.length,1,20))throw Error("Plano");
   return ids.length;
 }
 if(!Array.isArray(d.caminhadas)||d.caminhadas.some(x=>!codigo(x)))throw Error('Caminhadas');
 for(const [chave,edicoes] of Object.entries(d.trocas)){
   if(!Array.isArray(edicoes)||edicoes.length!==codigo(chave))throw Error('Trocas');
   const base=JSON.parse(chave)[3];
   const ids=edicoes.map((v,i)=>{
     if(v===null)return base[i];
     if(existe(v))return v;
     if(Array.isArray(v)&&v.length===3&&existe(v[0])&&
       Number.isInteger(v[1])&&entre(v[1],1,8)&&Number.isInteger(v[2])&&entre(v[2],0,360))return v[0];
     throw Error('Trocas');
   });
   if(new Set(ids).size!==ids.length)throw Error('Trocas');
   // Não interpretar uma troca automática antiga como confirmação de mudança de foco.
   d.trocas[chave]=ids.map((id,i)=>id===base[i]?null:edicoes[i]);
 }
 const limpo=validarHistorico(d.historico);
 if(limpo.some(h=>h.arquivado===false&&(!dias.includes(h.dia)||!h.id.startsWith((d.ciclos[h.dia]||d.ciclo)+'|'+h.dia+'|'+h.k+'|')&&!(h.k==='cardio'&&h.id===(d.ciclos[h.dia]||d.ciclo)+'|'+h.dia+'|cardio'))))throw Error("Identidade");
 if(limpo.length!==d.historico.length||limpo.some(h=>h.totalConcluido>h.totalPrevisto))throw Error('Histórico');
 const {divisao,indice,inicio,concluidos}=ordem;
 const favoritos=d.favoritos??[],evitados=d.evitados??[];
 if(!lista(favoritos,Object.keys(D.ex))||!lista(evitados,Object.keys(D.ex))||favoritos.some(k=>evitados.includes(k)))throw Error("Preferências de exercícios");
 return {livro:validar82(d.livro),extras:lerExtras(d.extras),favoritos,evitados,campos:perfilLimpo,historico:limpo,ciclo:d.ciclo,ciclos:d.ciclos,rotacao:{divisao,indice,inicio,concluidos},
   preferencias,trocas:d.trocas,caminhadas:d.caminhadas,filtros:d.filtros,posLiquido:d.posLiquido,escuro:d.escuro};
}
$('restaurarTudo').onclick=()=>$('arquivoTudo').click();
$('arquivoTudo').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 let d;
 try{
   if(file.size>10485760)throw Error();
   d=validarCompleto(await file.text());
   // Segunda leitura apenas do estado normalizado, antes de substituir qualquer dado.
   d=validarCompleto(JSON.stringify({formato:'ritmo-perfil-2',dados:d}));
 }catch{alert('Arquivo inválido ou incompatível. Use um backup completo do RITMO de até 10 MB.');return}
 if(!conferirVersao())return;
 if(baseLocal&&confirm("Deseja baixar uma cópia dos dados anteriores antes de continuar?")){
    try{baixarPacote(validarCompleto(JSON.stringify({formato:'ritmo-perfil-2',dados:JSON.parse(baseLocal)})))}
    catch{alert("A versão anterior não pôde ser exportada no formato completo. Nenhum dado foi substituído.");return}
 }
 if(!confirm("Restaurar "+d.historico.length+" registros, "+Object.keys(d.trocas).length+" sessões com trocas e perfil de "+d.campos.dias+" dias por semana? Isso substituirá os dados locais e reabrirá a página."))return;
 if(gravarEstado(d))location.reload();
};

