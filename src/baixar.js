// Nenhum identificador pessoal é incluído no APK ou no endereço de abertura.
const janelaApp=$('instalarApp');
const portatil=!document.querySelector('link[rel=manifest]');
const noIos=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const apkLocal='{{APK_LOCAL}}';
let instaladorUrl;
$('abrirApp').onclick=()=>{
 $('instAndroid').hidden=noIos;
 $('instApple').hidden=!noIos;
 if(noIos)$('instApple').textContent=portatil?'Para adicionar à Tela de Início, abra a versão web do RITMO no Safari. O arquivo HTML local funciona offline, mas não pode ser instalado.':'No Safari, toque em Compartilhar e escolha Adicionar à Tela de Início.';
 $('salvarAntes').hidden=!perfil||!$('form').hidden;
 $('importarApp').disabled=!!perfil&&!$('form').hidden;
 $('continuidade').textContent=portatil?'Esta cópia HTML tem dados próprios. Para levá-los ao app, exporte um backup e restaure no destino.':perfil&&$('guardar').checked&&$('conflito').hidden?'Seu plano está salvo aqui. Abra o aplicativo no mesmo aparelho e perfil do navegador. Se ele abrir sem dados, restaure seu backup.':'Para retomar automaticamente, ative Salvar neste navegador no perfil. Se usar outro navegador, leve um backup.';
 janelaApp.showModal();
 atualizarMidias();
};
$('sairApp').onclick=()=>janelaApp.close();
$('salvarAntes').onclick=()=>{exportarTudo();$('statusTransferencia').textContent='Confira o arquivo JSON em Downloads e guarde-o em local privado. O backup não contém a triagem.'};
$('importarApp').onclick=()=>{janelaApp.close();$('arquivoTudo').click()};
$('apkApp').onclick=()=>{
 const a=document.createElement('a');a.download='RITMO_Android_Previa.apk';
 if(portatil&&!instaladorUrl){
   const bytes=Uint8Array.from(atob(apkLocal),c=>c.charCodeAt(0));
   instaladorUrl=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.android.package-archive'}));
 }
 a.href=portatil?instaladorUrl:'./'+a.download;a.click();
};
janelaApp.addEventListener('close',()=>{
 $('statusTransferencia').textContent='';
 if(instaladorUrl){const antigo=instaladorUrl;instaladorUrl=null;setTimeout(()=>URL.revokeObjectURL(antigo),30000)}
});
const listaMidias=portatil?[]:[...new Set(Object.values(imagens).map(x=>new URL(x.mp4,location.href).href))];
let recebendo=false,cancelarMidia;
async function midiasPendentes(){
 if(!navigator.serviceWorker?.controller||!window.caches)throw Error();
 const prefixo=new URL('.',location.href).href+'::ritmo-app-cache-';
 const chave=(await caches.keys()).find(k=>k.startsWith(prefixo));
 if(!chave)throw Error();
 const salvos=new Set((await (await caches.open(chave)).keys()).map(req=>req.url));
 return listaMidias.filter(url=>!salvos.has(url));
}
async function atualizarMidias(){
 if(recebendo)return;
 const btn=$('baixarMidias'),estado=$('statusMidias'),barra=$('barraMidias');
 barra.max=Object.keys(imagens).length;btn.hidden=true;
 if(portatil){barra.value=barra.max;estado.textContent='Todos os vídeos estão incluídos neste HTML. O aplicativo usa o armazenamento do navegador.';return}
 try{
   const faltam=await midiasPendentes();
   barra.value=barra.max-faltam.length;
   estado.textContent=barra.value+' de '+barra.max+' vídeos salvos neste navegador. '+(faltam.length?'Baixe com Wi-Fi. Mantenha o app aberto.':'Prontos para uso offline.');
   btn.hidden=!faltam.length;btn.textContent=barra.value?'Continuar download':'Baixar todos os vídeos';
 }catch{barra.removeAttribute('value');estado.textContent='Conecte-se e aguarde a ativação do modo offline. Se necessário, recarregue a página.'}
}
navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(janelaApp.open)atualizarMidias()});
$('baixarMidias').onclick=async()=>{
 if(recebendo){cancelarMidia.abort();return}
 recebendo=true;cancelarMidia=new AbortController();
 const signal=cancelarMidia.signal,barra=$('barraMidias'),estado=$('statusMidias');
 $('baixarMidias').textContent='Pausar download';
 let erro=false;
 try{
   const fila=await midiasPendentes();
   const baixar=async()=>{
     while(fila.length&&!signal.aborted){
       try{
         const r=await fetch(fila.shift(),{signal});
         if(r.status!==200||!r.headers.get('Content-Type')?.startsWith('video/'))throw Error();
         await r.arrayBuffer();barra.value++;
         estado.textContent='Baixando vídeos · '+barra.value+' de '+barra.max;
       }catch{if(!signal.aborted)erro=true}
     }
   };
   await Promise.all([baixar(),baixar()]);
 }catch{erro=true}
 finally{
   recebendo=false;await atualizarMidias();estadoRede();
   if(!signal.aborted&&barra.value<barra.max)estado.textContent+=erro?' Confira a conexão e tente novamente.':' Verifique o espaço disponível.';
 }
};
