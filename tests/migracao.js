(()=>{
 const check=(x,msg)=>{if(!x)throw Error(msg)};
 const dadosVelhos=location.search==='?antiga';
 window.confirm=()=>true;
 if(dadosVelhos){
   for(const [k,v] of Object.entries({idade:25,altura:175,peso:70,sexo:'M',dias:3,tempo:60,nivel:1}))$(k).value=v;
   opcoes();if(typeof perguntasDOM!=='undefined')perguntasDOM.forEach(q=>q.value='nao');
   $('guardar').checked=true;$('aplicar').click();
   document.querySelector('.item input').click();$('cardioCheck').click();
   check(JSON.parse(localStorage.getItem(CHAVE)).historico.length===2,'criar histórico antigo');
   console.error("LEGADO OK");return;
 }
 if(location.search==='?volta'){
   check(historico.length===2&&$('peso').value==='70','leitura anterior');
   console.error("RETORNO OK");return;
 }
 check($('guardar').checked&&$('peso').value==='70','importar perfil');
 perguntasDOM.forEach(q=>q.value='nao');$('aplicar').click();
 const anterior=historico.find(h=>h.k==='cardio');
 const mesmo=anterior?.id===cardioId(agenda[atual]);
 check(historico.length===2&&anterior&&!!anterior.arquivado!==mesmo&&$('cardioCheck').checked===mesmo,'cardio legado');
 console.error('MIGRACAO OK');
})();
