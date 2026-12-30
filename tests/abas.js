(async()=>{
 const aguardar=async(fn)=>{
   for(let i=0;i<150;i++){if(fn())return;await new Promise(r=>setTimeout(r,50))}
   throw Error('tempo de espera excedido');
 };
 if(location.search==='?a'){
   for(const [k,v] of Object.entries({idade:25,altura:175,peso:70,sexo:'M'}))$(k).value=v;
   perguntasDOM.forEach(el=>el.value='nao');$('guardar').checked=true;$('aplicar').click();
   if(!localStorage.getItem(CHAVE))throw Error("perfil A");
   await aguardar(()=>!$('conflito').hidden);
   $('tema').click();
   if(JSON.parse(localStorage.getItem(CHAVE)).campos.peso!=='88')throw Error('sobrescrita');
   console.error('ABAS OK');
 }else{
   if(!$('guardar').checked)throw Error('perfil B');
   $('peso').value='88';perguntasDOM.forEach(el=>el.value='nao');$('aplicar').click();
   console.error("SEGUNDA OK");
 }
})().catch(e=>console.error("FALHA "+e));
