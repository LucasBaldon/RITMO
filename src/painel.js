const sistema=matchMedia('(prefers-color-scheme: dark)');
function lerExtras(x={}){
 const o={agua:{},notas:{},ordem:{},horarios:{},auto:x?.auto!==false,meta:0};
 if(Number.isInteger(x?.meta)&&x.meta>0&&x.meta<=7)o.meta=x.meta;
 for(const [k,v] of Object.entries(x?.agua||{}))if(/^\d{4}-\d\d-\d\d$/.test(k)&&Number.isSafeInteger(v)&&v>=0)o.agua[k]=v;
 for(const [k,v] of Object.entries(x?.notas||{}))if(Object.hasOwn(D.ex,k)&&typeof v==='string')o.notas[k]=v.slice(0,300);
 for(const [k,v] of Object.entries(x?.horarios||{}))if(/^[0-6]$/.test(k)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v))o.horarios[k]=v;
 for(const [k,v] of Object.entries(x?.ordem||{}))if(k.startsWith('dia-')&&Array.isArray(v)&&v.every(Number.isInteger))o.ordem[k]=v;
 if(Number.isSafeInteger(x?.backup)&&x.backup>0&&x.backup<=Date.now())o.backup=x.backup;
 const c=x?.curto;
 if(c&&typeof c.id==='string'&&c.id.length<800&&Number.isInteger(c.min)&&c.min>=30&&c.min<120)o.curto={id:c.id,min:c.min};
 return o;
}
let extras=lerExtras();
sistema.onchange=()=>{if(extras.auto)tema(sistema.matches)};
if(sistema.matches)tema(true);
function organizar(s){
 const rows=[...$('lista').querySelectorAll('.exercicio')],key='dia-'+s.codigo+'-'+s.itens.map(a=>a[0]).join(',');
 const ordem=extras.ordem[key];
 rows.forEach((row,i)=>{
  row.dataset.pos=i;
  const k=s.itens[i][0],d=document.createElement('details');
  d.className='nota';d.innerHTML='<summary>Ordem e anotações</summary><div></div><label>Nota deste exercício<textarea maxlength="300" rows="2" placeholder="Ex. Banco na posição 3"></textarea></label>';
  const campo=d.querySelector('textarea');campo.value=extras.notas[k]||'';
  campo.oninput=()=>{extras.notas[k]=campo.value;salvarLocal()};
  if(campo.value)d.firstChild.textContent+=' •';
  for(const delta of [-1,1]){
   const b=botao(delta<0?'↑ Subir':'↓ Descer',()=>{
    const nova=[...$('lista').querySelectorAll('.exercicio')].map(el=>+el.dataset.pos);
    const a=nova.indexOf(i),z=a+delta;if(z<0||z>=nova.length)return;
    [nova[a],nova[z]]=[nova[z],nova[a]];extras.ordem[key]=nova;indiceFoco=z;salvarLocal();mostrar();
    const moved=document.querySelector('.exercicio[data-pos="'+i+'"] .nota');moved.open=true;moved.scrollIntoView({block:'center'});
   });d.children[1].append(b);
  }
  row.append(d);
 });
 if(ordem?.length===rows.length&&new Set(ordem).size===rows.length&&ordem.every(i=>rows[i])){
  const anchor=document.createComment('ordem');rows[0].before(anchor);ordem.forEach(i=>anchor.before(rows[i]));anchor.remove();
 }
 [...$('lista').querySelectorAll('.nota')].forEach((d,i)=>{d.querySelector('button').disabled=!i;d.querySelectorAll('button')[1].disabled=i===rows.length-1});
}
function metricas(){
 if(!$('hoje81'))return;
 const hoje=new Date(),data=chaveData(hoje),dia=(hoje.getDay()+6)%7;
 const segunda=new Date(hoje);segunda.setDate(hoje.getDate()-dia);
 const inicio=chaveData(segunda),semanas=new Set(),sessoes=new Set(),pr=new Map();
 let series=0;
 for(const h of historico){
  const dt=dataHistorico(h);if(!dt||dt>data)continue;
  if(h.sessaoCompleta&&h.arquivado){
   semanas.add(Math.floor((Date.parse(inicio)-Date.parse(dt)+6*86400000)/604800000));
   if(dt>=inicio)sessoes.add(idSessao(h));
  }
  if(dt>=inicio)series+=h.registros?.length||0;
  for(const r of h.registros||[])if(r.carga>0&&D.ex[h.k])pr.set(h.k,Math.max(pr.get(h.k)||0,r.carga));
 }
 let n=semanas.has(0)?0:1,seq=0;while(semanas.has(n++))seq++;
 const meta=extras.meta||agenda.length;
 $('placar').textContent=sessoes.size+' de '+quantidade(meta,'treino','treinos');
 $('marco').style.width=Math.min(100,sessoes.size/meta*100)+'%';
 $('res81').textContent=quantidade(series,'série registrada','séries registradas')+' · '+seq+(seq===1?' semana ativa':' semanas seguidas');
 $('agua81').textContent=numero((extras.agua[data]||0)/1000,2)+' L';
 $('menos81').disabled=!extras.agua[data];
 $('recordes81').textContent=pr.size?'':'Registre uma carga para ver seu recorde.';
 for(const [k,v] of pr){const p=document.createElement('div');p.textContent=D.ex[k][0]+' · '+numero(v,2)+' kg';$('recordes81').append(p)}
 $('agenda81').textContent='Hoje · '+(extras.horarios[dia]||'sem horário marcado');
}
function painelHoje(){
 $('hoje81')?.remove();const box=document.createElement('div');box.id='hoje81';$('work').append(box);
 box.innerHTML=`<div class="capa81"><div><small>MINHA SEMANA</small><strong id="placar"></strong><div class="trilho81"><div id="marco"></div></div><span id="res81"></span></div><div><small>ÁGUA HOJE</small><strong id="agua81"></strong><button id="menos81" aria-label="Retirar 250 ml">−</button> <button id="mais81">+ 250 ml</button></div></div>
 <div class="barra81"><b id="agenda81"></b><button id="planejar81">Planejar</button><button id="buscar81">Biblioteca</button></div>
 <div hidden id="plan81"><label>Meta de treinos por semana<select id="meta81"></select></label><p>Horários semanais neste aparelho, sem notificações.</p><div id="dias81"></div>
 <label><input type="checkbox" id="autoTema"> Usar tema do sistema</label><label>Descanso personalizado em segundos<input type="number" min="5" max="600" value="90" id="seg81"></label><button id="pausa81">Iniciar pausa</button><p>O cronômetro avulso não altera a duração prevista do plano.</p></div>
 <div hidden id="bib81"><label>Biblioteca de exercícios<input id="pesq81" type="search" placeholder="Buscar pelo nome"></label><small>Catálogo completo. Os filtros do treino não se aplicam aqui.</small><div id="itens81"></div></div>
 <details><summary>Recordes pessoais</summary><div id="recordes81"></div></details>`;
 for(const [id,d] of [['mais81',250],['menos81',-250]])$(id).onclick=()=>{const k=chaveData(new Date());extras.agua[k]=Math.max(0,(extras.agua[k]||0)+d);metricas();salvarLocal()};
 for(const [b,p] of [['planejar81','plan81'],['buscar81','bib81']])$(b).onclick=()=>{$(p).hidden=!$(p).hidden;if(p==='bib81'&&!$(p).hidden)$('pesq81').focus()};
 for(let i=1;i<=7;i++)$('meta81').add(new Option(i,i));$('meta81').value=extras.meta||agenda.length;
 $('meta81').onchange=()=>{extras.meta=+$('meta81').value;metricas();salvarLocal()};
 ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].forEach((nome,i)=>{
 const l=document.createElement('label'),t=document.createElement('input');t.type='time';t.value=extras.horarios[i]||'';
 t.onchange=()=>{extras.horarios[i]=t.value;metricas();salvarLocal()};l.append(nome,t);$('dias81').append(l)});
 $('autoTema').checked=extras.auto;$('autoTema').onchange=e=>{extras.auto=e.target.checked;if(extras.auto)tema(sistema.matches);else salvarLocal()};
 $('seg81').required=true;$('pausa81').onclick=()=>{if($('seg81').reportValidity())iniciarPausa(+$('seg81').value)};
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 $('pesq81').oninput=()=>{
 const lista=$('itens81');lista.replaceChildren();
 for(const [id,[nome]] of Object.entries(D.ex).sort((a,b)=>a[1][0].localeCompare(b[1][0],'pt-BR')))if(norm(nome).includes(norm($('pesq81').value.trim())))lista.append(botao((favoritos.has(id)?'★ ':'')+nome,()=>ver(id)));
 if(!lista.children.length)lista.textContent='Nenhum exercício encontrado.';
 };$('pesq81').oninput();metricas();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)metricas()});setInterval(metricas,60000);

