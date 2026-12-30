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
 const letras=()=>agenda.map(s=>s.letra).join('');
 const full=()=>{all('.item input').forEach(el=>{if(!el.checked)el.click()});if($('cardioCheck')&&!$('cardioCheck').checked)click('cardioCheck');click('finalizarSessao')};
 window.confirm=()=>true;
 make();
 for(const letra of ['B','A','B']){
   assert($('cardioCheck')&&!$('cardioCheck').checked,'cardio desmarcado');
   all('.item input[type=checkbox]').forEach(e=>e.click());
   assert($('bar').style.width==='100%','barra');
   click('finalizarSessao');
   assert(agenda[atual].letra===letra,'avanço sem cardio');
 }
 assert(statusDia(historico)==='completo'&&historico.every(h=>!h.cardioConcluido),'histórico');
 click('editar');
 assert($('gestacao').hidden&&perguntasDOM.length===1,'triagem masculina');
 set('sexo','F');assert(!$('gestacao').hidden&&!positivo(),'gestação');
 set('gravida','nao');set('saude0','sim');
 const box=$('liberacao'),original=box.innerText;
 for(let i=0;i<3;i++){
   click('aplicar');
   assert(!$('form').hidden&&!box.querySelector('#erroCampo')&&box.innerText===original,'mensagem duplicada');
   click('liberado');assert(!$('erro').textContent&&box.innerText!==original,'confirmada');
   click('liberado');assert(box.innerText===original&&!$('erro').textContent,'desmarcada');
 }
 set('saude0','nao');assert(box.hidden&&!$('liberado').checked,'voltar');
 set('saude0','sim');click('liberado');click('aplicar');assert($('form').hidden,'liberado');
 const upper=()=>planejarSessao('sup1',3,0,60,'misto').itens.map(x=>x[0]);
 const padrao=upper();
 assert(padrao.includes('supino_reto')&&padrao.includes('desenvolvimento'),'triagem sem troca');
 for(const idade of [59,60,75]){
   make({idade,nivel:3});
   const normal=upper();assert(normal.some(k=>k.includes('supino'))&&normal.some(k=>k.includes('desenvolvimento')),'idade '+idade);
   $('joelho').checked=true;
   assert(upper().includes(normal[0])&&upper().some(k=>k.includes('desenvolvimento')),'joelho '+idade);
 }
 make({peso:150});assert(upper().includes('supino_reto'),'peso');
 make({peso:130,altura:170});assert(upper().includes('desenvolvimento'),'IMC');
 for(const [id] of movimentosGuiados){
   const imgs=imagens[id].frames;
   assert(imgs.length===2&&imgs[0]!==imgs[1],'poses '+id);
   for(const src of imgs){const img=new Image();img.src=src;await img.decode()}
 }
 let sons=0,vibracoes=0;
 audioPausa={state:'running',currentTime:0,createOscillator:()=>({frequency:{},connect:()=>({connect(){}}),start(){sons++},stop(){}}),createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){}}})};
 Object.defineProperty(navigator,'vibrate',{value:()=>vibracoes++,configurable:true});
 iniciarPausa(.2);await wait(650);
 assert(sons===2&&vibracoes===1,'alerta');
 iniciarPausa(.2);pararPausa();await wait(450);
 assert(sons===2&&vibracoes===1,'cancelado');
 checkLayout();console.error('REVISAO OK');
})().catch(e=>console.error('FALHA '+e+' '+e.stack));
