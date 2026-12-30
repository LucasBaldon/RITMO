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
 make({peso:85,obj:1});click('btFood');
 const check=()=>{
 checkLayout();
 const tr=all('.balanco tbody tr');assert(tr.length===4,'tabela');
 const n=s=>Number(s.replace(/[^0-9,\-]/g,'').replace(',','.'));
 tr.forEach(row=>{const [a,b,c]=[...row.querySelectorAll('td')].map(x=>n(x.textContent));assert(Math.abs(b-a-c)<1.01,'saldo')});
 assert(!/NaN|undefined|Infinity/.test($('dieta').innerText),'valor');
 assert(q('.post .conta')&&$('dieta').innerText.includes('fibras'),'fibras');
 };
 check();click('tema');check();click('deficit');check();
 set('fonte','tofu');set('basePrato','mandioca');set('dietaTipo','vegana');q('[value=gluten]').click();click('alternarPos');check();
 assert(!/frango|whey|leite|aveia|pão|ovo |tilápia|macarrão|patinho/i.test($('dieta').innerText+$('nutri').innerText),'vegana');
 set('diaMacro','off');check();assert(!$('alternarPos'),'descanso');
 set('diaMacro','0');check();assert($('alternarPos'),'treino');
 q('#dieta details').open=true;check();
 for(const chk of all('#filtros input'))chk.checked=true;
 set('dietaTipo','livre');set('fonte','peixe');check();
 assert(!/frango|whey|leite|aveia|pão|ovo |iogurte|amendoim|macarrão/i.test($('dieta').innerText+$('nutri').innerText),'filtros');
 for(const e of [1600,2000,4500]){
   const m=montarMenu([e*.05,e*.125,e/30],null,e);
   assert(!m.pos.length&&m.total.every(Number.isFinite),'descanso e macros');
 }
 mostrarMenu([350,10,10],null,1600);
 assert(q('#dieta [role= "status"]'),'aviso inviável');
 console.error('NUTRI OK '+innerWidth);
})().catch(e=>console.error('FALHA '+e+' '+e.stack));
