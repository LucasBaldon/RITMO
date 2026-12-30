(()=>{
 const original=historico;
 for(const n of [100,1000,10000]){
   historico=Array.from({length:n},(_,i)=>({id:String(i),k:"supino_reto",dataISO:"2026-12-29",registros:[{instante:1000+i,carga:i%100}]}));
   const tempos=[];
   for(let i=0;i<7;i++){
     const t=performance.now();reindexar();tempos.push(performance.now()-t);
   }
   if(porId.size!==n||ultimas.get("supino_reto").instante!==999+n)throw Error("Índice incompleto");
   console.error("INDICE "+n+" "+tempos.sort((a,b)=>a-b)[3].toFixed(2));
 }
 historico=original;reindexar();console.error("INDICES OK");
})();
