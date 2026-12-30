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
 window.confirm=()=>true;
 make();click('editar');set('sexo','F');set('saude0','nao');click('aplicar');
 assert(!$('form').hidden&&$('gravida').hasAttribute('aria-invalid'),'gravidez obrigatória');
 set('gravida','sim');set('saude0','sim');$('liberado').checked=true;
 for(const id of ['aplicar','cancelarEdicao']){
   click(id);assert(!$('form').hidden&&$('resultado').hidden&&$('erro').textContent.includes('pré-natal'),'gestação '+id);
 }
 set('gravida','nao');set('saude0','nao');click('aplicar');
 assert($('form').hidden&&!JSON.stringify(dadosCompletos()).includes('gravida'),'privacidade');
 make();click('btFood');
 const real=estimarDia;
 for(const dia of [1258,1600,4914,4500,1599,4501,2400]){
   estimarDia=()=>({dia,rotina:dia-200,adicional:200});alimentacao();
   if(dia<1600||dia>4500){
     assert(!$('alternarPos')&&!$('dieta').textContent&&!q('#nutri .macros')&&$('nutri').textContent.includes('nutricionista'),'limite '+dia);
   }else assert($('alternarPos')&&q('.macros')&&all('#dieta article').length<=6,'faixa '+dia);
 }
 estimarDia=real;click('btTreino');
 let planos=0;
 for(const [idade,peso,mov] of [[25,75,['ombro']],[25,75,['joelho']],[80,75,[]],[60,75,[]],[25,200,[]],[80,200,['ombro','joelho','lombar']]]){
   set('idade',idade);set('peso',peso);aplicarMovimentos(mov);
   for(const modo of ['misto','cal','maq','livre'])for(const b of Object.keys(blocos))for(const objetivo of [0,2]){
     const s=planejarSessao(b,1,objetivo,120,modo);prepararTrocas(s);
     assert(s.itens.length&&s.tempo+s.cardio*60<=7200,'tempo');
     if(s.filtrarVolume||mov.length&&adaptado())assert(new Set(s.itens.map(x=>x[4])).size===s.itens.length,'grupo '+b);
     if(b==='legs'&&mov.includes('joelho'))assert(avisoFiltros(s).includes('Quadríceps'),'aviso joelho');
     if(b==='push'&&mov.includes('ombro'))assert(avisoFiltros(s).includes('Peito'),'aviso ombro');
     s.itens.forEach((x,i)=>{
       for(const [k,,r] of [x,...opcoesTroca(s,i).map(a=>a.x)]){
         if(mov.includes('ombro'))assert(!['triceps_frances','agachamento_hack','cal:flexão fechada'].includes(k),'ombro '+k);
         if(idade>=60)assert(!/stiff|b[uú]lgaro/.test(k)&&(r==='8–12'||r.endsWith(' s')),'idoso '+k+' '+r);
         if(peso===200)assert(k!=='cal:abdominal no solo','abdominal');
       }
     });planos++;
   }
 }
 console.error('SEGURANCA OK '+planos);
})().catch(e=>console.error('FALHA '+e+' '+e.stack));
