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
 if(location.search==='?2'){
   assert($('guardar').checked&&!$('form').hidden,'restaurar');
   no();click('aplicar');assert(letras()==='BAB'&&agenda[atual].letra==='B','retomar B');
   full();assert(agenda[atual].letra==='A','retomar A');
   assert(q('.registro input').value==='42,5','lembrar carga');console.error('REABERTURA OK');return;
 }
 if(location.search==='?1'){
   click('aplicar');assert(!$('form').hidden,'vazio');
   for(const [k,v] of Object.entries({idade:25,altura:175,peso:70,sexo:'M'}))set(k,v);
   click('aplicar');assert(!$('form').hidden,'triagem vazia');
   for(const e of perguntasDOM){no();set(e.id,'sim');click('aplicar');assert(!$('form').hidden&&!!$('erro').innerText,'triagem '+e.id)}
   no();$('guardar').checked=true;make();
   assert(letras()==='ABA','início');checkLayout();
   const box=q('.anotar');box.querySelector('summary').click();
   const [kg,n]=box.querySelectorAll('input'),add=box.querySelector('button');
   for(const v of ['-1','', '1e2','1000,1','1,2.3','NaN'])assert(lerCarga(v)===null,'carga '+v);
   assert(lerCarga('0')===0&&lerCarga('1000')===1000&&lerCarga('42.5')===42.5,'limites');
   kg.value='42,5';n.value=15;add.click();assert(historico[0].registros[0].carga===42.5,'vírgula');
   q('.linhaSerie button').click();q('.linhaSerie input').value='37,5';q('.linhaSerie button').click();
   assert(historico[0].registros[0].carga===37.5,'editar');
   q('.linhaSerie button:last-child').click();assert(!historico.length,'excluir');
   assert(kg.value==="0","limpar última carga excluída");kg.value="42,5";
   for(let i=0;i<agenda[0].itens[0][1];i++)add.click();
   assert(box.innerText.includes('aumento'),'progressão');
   q('.controleFoco button').click();assert(all('.item:not([hidden])').length===1,'foco');
   q('.controleFoco button:last-child').click();assert(indiceFoco===1,'próximo');
   q('.controleFoco button').click();
   iniciarPausa(1);assert(!$('relogio').hidden,'timer');await wait(1300);assert($('restante').innerText.includes('concluída'),'pausa');click('parar');
   full();assert(atual===1,'B');full();assert(atual===2,'A2');full();assert(letras()==='BAB'&&atual===0,'rotação');
   assert(!JSON.stringify(dadosCompletos()).includes('saude0'),'privacidade');
   console.error('ROTACAO OK');return;
 }
 if(location.search==='?4'){
   no();click('aplicar');assert($('form').hidden,'restaurar backup');
    assert(agenda[0].itens[0][0]===sessionCode(),'troca restaurada');
   function sessionCode(){return localStorage.getItem('esperado')}
   assert(historico.length>0&&val('dietaTipo')==='vegana'&&q('[value=gluten]').checked,'preferências');
   console.error('BACKUP OK');return;
 }
 make({dias:4,nivel:2,div:'4'});
 const vols=nomesGrupo.map(g=>agenda.flatMap(d=>d.itens).reduce((a,x)=>a+(x[4]===g?x[1]:0),0));
 console.error('VOLUME '+vols);assert(vols[6]>3&&vols[7]>3,'braços');
 for(const dias of [2,4])for(const tempo of [30,45,60,120])for(const modalidade of ['misto','cal','maq','livre']){
   make({dias,tempo,div:'pp',modalidade});
   for(let i=0;i<dias;i++){
     const s=agenda[i];assert(s.itens.some(x=>x[4]===nomesGrupo[i%2?9:8]),'PP');assert(s.tempo+s.cardio*60<=tempo*60+.01,'tempo');
   }
 }
 make({idade:14,obj:2,nivel:3});assert(agenda.every(s=>s.itens.every(x=>x[1]<=2&&x[2]!=='3-6')),'menor');
 make({idade:90});assert($('orientacao').textContent.includes('equilíbrio'),'60+');
 make({peso:200,modalidade:'cal'});assert(['cadeira','parede','calcanhar'].every(k=>agenda[0].itens.some(x=>x[0]===k)),'apoio');
 for(const ids of [['joelho'],['ombro'],['lombar'],['joelho','ombro','lombar']]){
   make({mov:ids});const permit=new Set(permitidos().map(x=>x[0]));
   for(const m of ['misto','cal','livre','maq'])chaves.forEach((k,j)=>{
     const t=m==='misto'?k:modalidades[m][k];
     if(!bloquearMovimento(j,m))permit.add(D.ex[t]?t:m+':'+t);
   });
   for(const s of agenda)s.itens.forEach((x,i)=>assert(permit.has(x[0])&&opcoesTroca(s,i).every(a=>permit.has(a.x[0])),'lesão'));
 }
 make({idade:18,peso:85,obj:1});click('btFood');assert(!$('deficitBox').hidden,'18');click('deficit');
 assert($('nutri').textContent.includes('redução de 10%'),'déficit');
 set('dietaTipo','vegana');q('[value=gluten]').click();click('alternarPos');
 assert(!/frango|whey|leite|aveia|pão|ovo |tilápia|macarrão|patinho/i.test($('dieta').innerText+$('nutri').innerText),'vegano');checkLayout();
 let menus=0,fora=0,pior=0,maxG=[0,0,0];
 for(const dieta of ['livre','vegana','vegetariana'])for(const gluten of [false,true])for(const liquido of [false,true])for(const energia of [1600,2000,2800,3600,4500]){
   $('dietaTipo').value=dieta;q('[value=gluten]').checked=gluten;posLiquido=liquido;
   const {evitar}=opcoesMenu();
   const m=montarMenu([energia*.05,energia*.125,energia/30],650);
   for(const itens of [...m.pratos.map(x=>x[1]),m.pos])for(const [k,g] of itens)assert(g>0&&g<=tetos[k]&&!evitar.has(k),'porção '+k);
   const desvio=Math.abs(energiaMenu(m.total)-energia);
   if(desvio>25)fora++;pior=Math.max(pior,desvio);
   assert(desvio<=energia*.10,'energia fora da tolerância');
   for(const [,itens] of m.pratos)assert(itens.reduce((a,x)=>a+x[1],0)<=650,'massa da refeição');
   [energia*.05,energia*.125,energia/30].forEach((g,i)=>{
     const erro=Math.abs(g-m.total[i]);maxG[i]=Math.max(maxG[i],erro);
     assert(Number.isFinite(erro)&&m.total[i]>0,'macro '+i);
   });
   menus++;
 }
 console.error('ENERGIA '+fora+' acima 25, pior '+pior+' macros '+maxG);
 make({dias:5,tempo:120,div:'grupo',modalidade:'cal'});click('btTreino');
 set('dietaTipo','vegana');const base=agenda[0].kcal;click('andar');assert(agenda[0].kcal>base,'caminhada');click('andar');assert(agenda[0].kcal===base,'remover');
 q('.trocar').click();q('.choices button').click();
 const dadosTeste=validarCompleto(JSON.stringify({formato:'ritmo-perfil-2',dados:dadosCompletos()}));
 assert(Object.keys(dadosTeste.trocas).length,'backup');
 let invalido=false;try{validarCompleto('{}')}catch{invalido=true}assert(invalido,'rejeitar');
 const inicioParcial=rotacao.concluidos; q('.item input').click();click('finalizarSessao');
 assert(atual===0&&rotacao.concluidos===inicioParcial&&historico.some(h=>h.arquivado&&h.sessaoCompleta===false),'parcial');
 const restaurar=validarCompleto(JSON.stringify({formato:'ritmo-perfil-2',dados:dadosCompletos()}));
 const esperado=agenda[0].itens[0][0];
 make({tempo:120,nivel:3,dias:6});
 localStorage.setItem("esperado",esperado);localStorage.setItem(CHAVE,JSON.stringify(restaurar));
 dispatchEvent(new Event('beforeprint'));assert($('papel').querySelectorAll('tr').length===agenda[atual].itens.length+1,'ficha');
 let qtd=0;
 for(const k of Object.keys(D.ex)){
   const item=agenda[atual].itens[0];
   agenda[atual].itens[0]=[k,...item.slice(1)];
   mostrar();q('.item button').click();
   assert($('modal').open&&$('nome').innerText===D.ex[k][0]&&q('.atlas')&&q('#media img'),'visual '+k);
   agenda[atual].itens[0]=item;
   for(const im of all('#media img')){await im.decode();qtd++}
   $('modal').close();
 }
 console.error('FIM OK '+menus+' menus '+qtd+' imagens');
})().catch(e=>console.error('FALHA '+e+' '+e.stack));
