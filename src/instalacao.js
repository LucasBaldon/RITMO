function orientarInstalacao(){
  const guia=document.createElement('details');
  guia.id='instalacao';guia.className='painel';
  guia.innerHTML='<summary>Como instalar o RITMO</summary>';
  $('extra').append(guia);
  const instrucoes=document.createElement('p');guia.append(instrucoes);
  if(location.protocol==='file:'||!document.querySelector('link[rel=manifest]')){
    instrucoes.textContent='Esta cópia já funciona offline. Abra o HTML em um navegador e exporte o backup antes de trocar de arquivo ou aparelho. Para adicionar à Tela de Início no iPhone, abra a versão web do RITMO no Safari.';
    return;
  }
  instrucoes.textContent='No Android ou computador, procure Instalar aplicativo no menu do navegador. No iPhone, abra no Safari e escolha Compartilhar e Adicionar à Tela de Início. A disponibilidade depende do navegador.';
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    const instalar=botao('Instalar RITMO',async()=>{
      instalar.disabled=true;await e.prompt();await e.userChoice;instalar.remove();
    });
    guia.append(instalar);
  });
  if(!('serviceWorker' in navigator))return;
  navigator.serviceWorker.register('./sw.js').then(reg=>{
    const aviso=$('versaoNova');
    function avisar(){
      if(!reg.waiting||!navigator.serviceWorker.controller)return;
      aviso.hidden=false;
      aviso.textContent='Nova versão disponível. Confirme os registros antes de atualizar. ';
      aviso.append(botao('Atualizar agora',()=>{
        if(!$('form').hidden||!$('guardar').checked){
          aviso.firstChild.textContent='Salve seu perfil e seus registros neste navegador antes de atualizar, ou exporte um backup e reabra o site. ';
          return;
        }
        if(!confirm('Recarregar o RITMO? Campos em edição e o cronômetro serão reiniciados.'))return;
        if(!salvarLocal()||!reg.waiting)return;
        navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
        reg.waiting.postMessage('ATIVAR');
      }),botao('Depois',()=>aviso.hidden=true));
    }
    avisar();
    const acompanhar=()=>reg.installing?.addEventListener('statechange',()=>setTimeout(avisar,0));
    acompanhar();reg.addEventListener('updatefound',acompanhar);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
  }).catch(()=>{instrucoes.textContent+=' Não foi possível ativar o modo offline.'});
}
orientarInstalacao();

