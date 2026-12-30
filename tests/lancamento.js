(async()=>{
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  const clicar=id=>$(id).click();
  const q=s=>document.querySelector(s);
  const testarBackup=d=>validarCompleto(JSON.stringify({formato:'ritmo-perfil-2',dados:d}));
  window.confirm=()=>true;
  assert($('resultado').hidden&&$('extra').getBoundingClientRect().height>0,'acesso inicial');
  const camposTeste={idade:'35',altura:'1,75',peso:'200',sexo:'M',dias:3,tempo:120,nivel:1,rotinaPerfil:1.55,saude0:'nao'};
  for(const [id,v] of Object.entries(camposTeste))$(id).value=v;
  opcoes();
  let invalidos=0;
  for(const [id,lista] of Object.entries({idade:['','13','91','22.5','-18','0'],peso:['34','251','1e2','42,2,3','abc'],altura:['1,19','2,31','119','231','0'],tempo:['29','121','30,5','-20']})){
    for(const v of lista){
      $(id).value=v;clicar('aplicar');
      assert($('resultado').hidden&&$(id).hasAttribute('aria-invalid'),'validação '+id+' '+v);
      invalidos++;
    }
    $(id).value=camposTeste[id];
  }
  clicar('aplicar');
  assert($('form').hidden&&$('nutri').textContent.includes('nutricionista'),'primeiro perfil fora da faixa');
  const copia=testarBackup(dadosCompletos());
  assert(copia.preferencias.base&&copia.preferencias.proteina,'preferências');
  copia.preferencias.base=copia.preferencias.proteina='';
  copia.preferencias.tipo='vegana';
  assert(testarBackup(copia).preferencias.proteina==='soja','backup anterior');
  clicar('btGuia');$('buscaGuia').value='IMC';filtrarGuia();
  assert(q('#guia details:not([hidden])'),'guia');
  clicar('editar');$('peso').value='70';clicar('aplicar');
  assert(!$('guia').hidden,'aba preservada');
  clicar('btTreino');
  const superiores=()=>planejarSessao('sup1',3,0,120,'misto').itens.map(x=>x[0]).join('/');
  const normal=superiores();$('joelho').checked=true;
  assert(normal===superiores(),'joelho e superiores');
  $('joelho').checked=false;
  for(const regiao of ['joelho','ombro','lombar']){
    $(regiao).checked=true;
    const mapa=new Map();
    for(const modo of ['cal','misto','livre','maq'])chaves.forEach((_,i)=>{
      const k=codigoFinal(i,modo),bloqueado=bloquearMovimento(i,modo);
      if(mapa.has(k))assert(mapa.get(k)===bloqueado,'variante '+k);
      mapa.set(k,bloqueado);
    });
    if(regiao==='ombro')assert(mapa.get('cal:flexão fechada'),'flexão fechada');
    $(regiao).checked=false;
  }
  q('.item input').click();clicar('verHistorico');
  assert(q('.cal-incompleto'),'dia parcial');
  window.confirm=()=>false;clicar('apagarDia');assert(historico.length===1,'cancelar exclusão');
  window.confirm=()=>true;clicar('apagarDia');assert(!historico.length&&!feitos.size,'apagar data');
  $('modal').close();q('.item input').click();clicar('verHistorico');clicar('apagarTudo');
  assert(!historico.length&&!feitos.size,'apagar tudo');$('modal').close();
  clicar('editar');clicar('limparPerfil');clicar('cancelarPerfil');
  assert(val('peso')==='70','cancelar limpeza');
  clicar('limparPerfil');clicar('confirmarPerfil');await new Promise(r=>setTimeout(r,40));
  assert(!val('peso')&&!val('saude0')&&!$('erroCampo'),'limpeza');
  clicar('cancelarEdicao');assert($('form').hidden&&val('peso')==='70','retorno');
  assert(document.documentElement.scrollWidth<=innerWidth+1,'largura');
  console.error('LANCAMENTO OK '+innerWidth+' inválidos '+invalidos);
})().catch(e=>console.error('FALHA '+e+' '+e.stack));
