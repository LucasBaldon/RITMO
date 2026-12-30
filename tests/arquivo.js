(async()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const confirmar=[];
 window.alert=msg=>console.error("FALHA "+msg);
 window.confirm=msg=>{confirmar.push(msg);return true};
 if(localStorage.getItem("recarregar")==="ok"){
   check($("peso").value==="81"&&historico.length===1,"perfil e registro após restauração");
   check(!perguntasDOM.some(e=>e.value),"triagem vazia");
   console.error("ARQUIVO OK");return;
 }
 for(const [k,v] of Object.entries({idade:25,altura:175,peso:81,sexo:"M",dias:3,tempo:60,nivel:1}))$(k).value=v;
 opcoes();perguntasDOM.forEach(e=>e.value="nao");$("aplicar").click();
 document.querySelector(".item input").click();
 const texto=JSON.stringify({formato:"ritmo-perfil-2",dados:dadosCompletos()});
 $("editar").click();
 const arquivo=new File([texto],"teste.json",{type:"application/json"});
 const evento={target:{files:[arquivo],value:""}};
 localStorage.setItem("recarregar","ok");
 await $("arquivoTudo").onchange(evento);
 check(confirmar.length===1,"confirmar prévia");
})().catch(e=>console.error("FALHA "+e));
