const idSessao=h=>h.id.split('|').slice(0,2).join('|');
const permiteComplemento=()=>!restrito()&&!temFiltro()&&!apoioPontual()&&!positivo()&&!valLeve()&&+val('idade')<60;
const uso=s=>(s.tempo+60*s.cardio)/(60*s.contexto[2]);
const chaveCurta=s=>JSON.stringify([s.dia,s.bloco,s.contexto]);
function restaurarCurto(s){
  const c=extras.curto;
  if(!c||c.id!==chaveCurta(s)||c.min>=s.contexto[2])return;
  const original={...s};
  prepararTrocas(original);respeitarPreferencias(original);aplicarCaminhada(original);
  const [o,n,,m]=s.contexto;
  Object.assign(s,planejarSessao(s.bloco,n,o,c.min,m),{original});
}
function alternarCurto(s,min){
  if(!gravavel())return;
  if(temPendencia(s,registrosAbertos()))return alert('Esta sessão já tem registros. Finalize o treino antes de mudar a duração.');
  const antes=extras.curto;
  if(min){
    extras.curto={id:chaveCurta(s),min};
    const curto={...s};
    restaurarCurto(curto);curto.original=s;
    prepararTrocas(curto);respeitarPreferencias(curto);aplicarCaminhada(curto);
    agenda[atual]=curto;
  }else{
    delete extras.curto;agenda[atual]=s.original;
  }
  atualizarGasto(agenda[atual],perfil.peso);
  if(salvarLocal()===false){extras.curto=antes;agenda[atual]=s;return}
  consulta=null;descanso=false;indiceFoco=0;pararPausa();mostrar();
}
function opcoesTempo(s){
  const box=document.createElement('details');box.className='painel ajusteSessao';
  const titulo=document.createElement('summary');
  titulo.textContent=(s.original?'Treino reduzido':'Tempo e divisão')+' · '+Math.round(uso(s)*100)+'% do tempo previsto';
  box.append(titulo);
  const limite=s.contexto[2];
  if(s.original)box.append(botao('Voltar ao plano de '+s.original.contexto[2]+' min',()=>alternarCurto(s,0)));
  else if(limite>30&&!extras.curto){
    const campo=document.createElement('input');campo.type='number';campo.min=30;campo.max=limite-1;campo.required=true;
    campo.value=Math.max(30,Math.min(45,limite-15));campo.id='curtoMin';
    const label=document.createElement('label');label.append('Só nesta sessão · minutos',campo);
    const btn=botao('Reduzir treino',()=>{if(campo.reportValidity())alternarCurto(s,+campo.value)});
    box.append(label,btn);
  }
  const dica=document.createElement('p');
  dica.textContent=s.original?'Ao finalizar, o planejamento original volta automaticamente.':limite===30?'Você já está na duração mínima.':extras.curto?'Há um treino reduzido em outro dia.':'Ajuste antes de iniciar os registros. O restante da semana não muda.';
  box.append(dica);
  if(!s.original&&uso(s)<.9&&permiteComplemento()){
    const [o,n,t,m]=s.contexto;
    const media=dias=>dias.reduce((a,x)=>a+uso(x),0)/dias.length;
    let melhor=media(agenda.map(x=>x.original||x))+.035,escolha;
    for(const opt of $('div').options){
      if(!rotinas[opt.value]||opt.selected)continue;
      const base=montar(opt.value,agenda.length,n,o,t,m);
      const nota=media(agenda.map((_,i)=>base[i%base.length]));
      if(nota>melhor){melhor=nota;escolha=opt}
    }
    if(escolha){
      const info=document.createElement('p');
      info.textContent='Sugestão para a semana · '+escolha.textContent+' ocupa em média '+Math.round(100*melhor)+'% do tempo, sem caminhada extra. Confira antes de salvar.';
      box.append(info,botao('Revisar divisão',()=>{$('editar').click();$('div').value=escolha.value;descrever();$('div').focus()}));
      box.open=true;
    }
  }
  document.querySelector('.tempoPlano').closest('details').after(box);
}
function curvaCarga(out,pontos){
  if(pontos.length<2)return;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 300 96');svg.setAttribute('aria-hidden','true');
  const max=Math.max(1,...pontos.map(p=>p[1]));
  const pontosXY=pontos.map(([,v],i)=>[8+284*i/(pontos.length-1),88-80*v/max]);
  svg.innerHTML='<polyline fill="none" stroke="currentColor" stroke-width="2" points="'+pontosXY.join(' ')+'"/>'+pontosXY.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="currentColor"/>').join('');
  out.append(svg);
}
function resumoSemana(media,data,render){
  const inicio=new Date(data+'T12:00:00');inicio.setDate(inicio.getDate()-(inicio.getDay()+6)%7);
  const datas=Array.from({length:7},(_,i)=>chaveData(new Date(inicio.getFullYear(),inicio.getMonth(),inicio.getDate()+i)));
  const box=document.createElement('section');box.className='painel';
  const treinos=historico.filter(h=>datas.includes(dataHistorico(h)));
  const completos=new Set(treinos.filter(h=>h.arquivado&&h.sessaoCompleta).map(idSessao));
  const itens=datas.flatMap(itens82),total=soma82(itens),agua=datas.reduce((n,k)=>n+(extras.agua[k]||0),0);
  const dia=k=>k.slice(5).split('-').reverse().join('/');
  box.innerHTML='<h3>Semana de '+dia(datas[0])+' a '+dia(datas[6])+'</h3><div class="balancoSemana"><b>'+quantidade(completos.size,'treino','treinos')+'</b><b>'+quantidade(treinos.reduce((n,h)=>n+(h.registros?.length||0),0),'série','séries')+'</b><b>'+numero(agua/1000,2)+' L</b></div>';
  const p=document.createElement('p');
  p.textContent=itens.length?'Consumo registrado em '+datas.filter(k=>itens82(k).length).length+' de 7 dias · '+total.map((v,i)=>rotulos82[i]+' '+(v===null?'incompleto':numero(v,i?1:0)+(i?' g':' kcal'))).join(' · '):'Sem alimentos registrados nesta semana.';
  box.append(p,botao('Reiniciar progressão',()=>{
    if(registrosAbertos().size)return alert('Finalize os registros em aberto antes de reiniciar.');
    if(!gravavel()||!confirm('Voltar ao treino A e zerar o contador de progressão? O histórico e as cargas serão preservados.'))return;
    const antes=instantaneo();delete extras.curto;rotacao={};
    if(!gerar(validarPerfil(),false)||salvarLocal()===false){restaurarSessao(antes);return}
    consulta=null;descanso=false;mostrar();render();
  }));
  media.prepend(box);
}
function atualizarAviso(){
 const el=$('lembreteBackup');
 el.hidden=!perfil||!$('form').hidden||!$('guardar').checked||Date.now()-(extras.backup||0)<7*86400000;
}
$('lembreteBackup').append('Backup semanal · Guarde uma cópia dos seus registros. ',botao('Exportar backup',exportarTudo));
function estadoRede(){
 const el=$('estadoOffline');
 el.textContent=(!document.querySelector('link[rel=manifest]')?'Offline completo · vídeos incluídos':(navigator.onLine?'Online':'Sem rede'));
 if(document.querySelector('link[rel=manifest]')&&window.caches){
   caches.match(new URL('index.html',location.href).href).then(async hit=>{
     if(!hit)return;
     const ids=await caches.keys();
     const cacheId=ids.find(id=>id.startsWith(new URL('.',location.href).href+'::ritmo-app-cache-'));
     if(!cacheId)return;
     const urls=new Set((await (await caches.open(cacheId)).keys()).map(x=>x.url));
     const total=Object.values(imagens).filter(x=>urls.has(new URL(x.mp4,location.href).href)).length;
     el.textContent='App offline disponível · '+total+' de '+Object.keys(imagens).length+' vídeos salvos';
   }).catch(()=>{});
 }
}
estadoRede();
for(const evento of ['online','offline'])window.addEventListener(evento,estadoRede);
if(document.querySelector('link[rel=manifest]')&&navigator.serviceWorker){
 navigator.serviceWorker.ready.then(estadoRede);
 let atrasoRede;
 $('modal').addEventListener('close',()=>{clearTimeout(atrasoRede);atrasoRede=setTimeout(estadoRede,500)});
}

function quantidade(n,um,varios){return n+' '+(n===1?um:varios)}
let metasAtivas=null;
const novoDia=()=>({meta:[...livro.padrao],ref:['Café da manhã','Almoço','Jantar'].map(nome=>({nome,itens:[]}))});
function assinaturaPerfil(){
 return [perfil.idade,perfil.h,perfil.peso,perfil.sexo,val('obj'),val('atividade'),$('deficit').checked].join('|');
}
function sincronizarMeta(d){
 if(d.manual)return;
 if(!metasAtivas||d.concluida!==assinaturaPerfil())delete d.concluida;
 if(!d.concluida)d.meta=metasAtivas?.slice()||[0,0,0,0,0];
}
function fixarConclusao(){
 const k=hoje82(),d=livro.dias[k]||novoDia();
 if(!d.manual&&metasAtivas)livro.dias[k]={...d,meta:metasAtivas.slice(),concluida:assinaturaPerfil()};
}
let ultimoDia=hoje82();
function conferirData(){
 const hoje=hoje82();
 if(hoje===ultimoDia||$('box82')?.open)return;
 const acompanhar=data82===ultimoDia;ultimoDia=hoje;
 if(acompanhar)data82=hoje;
 if(!perfil)return;
 atualizarAviso();metricas();
 if(!$('diario').hidden)diario82();
 if(!$('historico82').hidden)abrirCalendario();
}
window.addEventListener('focus',conferirData);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)conferirData()});
setInterval(conferirData,30000);
