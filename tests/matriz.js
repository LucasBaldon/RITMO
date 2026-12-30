(()=>{
 for(const [k,v] of Object.entries({idade:25,altura:175,peso:70,sexo:'M'}))$(k).value=v;
 perguntasDOM.forEach(q=>q.value='nao');
 let total=0,erros=0;
 for(const idade of [14,25,60])for(const nivel of [1,2,3])for(const obj of [0,1,2,3])for(const minutos of [30,45,60,90,120])for(const modo of ['misto','cal','maq','livre']){
  if(idade===14&&obj===1)continue;
  $('idade').value=idade;
  for(const bloco of Object.keys(blocos)){
   const s=planejarSessao(bloco,nivel,obj,minutos,modo);
   total++;
   const t=s.tempo+60*s.cardio;
   if(!(t>0&&t<=60*minutos+.01&&s.itens.length>0&&s.itens.every(x=>D.ex[x[0]]&&x[1]>0)&&new Set(s.itens.map(x=>x[0])).size===s.itens.length)){
    if(++erros<4)console.error('CASO '+[idade,nivel,obj,minutos,modo,bloco,t,s.itens.length]);
   }
  }
 }
 console.error('MATRIZ '+total+' erros '+erros);
})();
