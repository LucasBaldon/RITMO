let indiceFoco=0, focoAtivo=false, intervalo=null;
function botao(texto,acao){
  const b=document.createElement('button');
  b.type='button';b.textContent=texto;b.onclick=acao;return b;
}
function lerRotacao(r){
  if(!r||typeof r.divisao!=='string'||![r.indice,r.inicio,r.concluidos].every(v=>Number.isSafeInteger(v)&&v>=0)||r.indice>=Number(r.divisao.split('/')[1])||r.inicio>5)return {};
  return {...r};
}
function lerCarga(valor){
  const t=valor.trim().replace(',','.');
  if(!/^\d+(?:\.\d+)?$/.test(t)||Number(t)>1000)return null;
  return Number(t);
}
function camposSerie(r){
  const box=document.createElement('div');box.className='registro';
  box.innerHTML='<label>Carga (kg)<input type="text" inputmode="decimal" maxlength="12" placeholder="0,0"></label><label>Repetições ou segundos<input type="number" min="1" max="600" step="1"></label><label>Dificuldade<select><option>Leve</option><option>Moderada</option><option>Alta</option></select></label>';
  const [carga,reps,esforco]=box.querySelectorAll('input,select');
  carga.value=String(r.carga).replace('.',',');reps.value=r.reps;esforco.value=r.esforco;
  return {box,ler(){
    const kg=lerCarga(carga.value),n=Number(reps.value);
    if(kg===null||!Number.isInteger(n)||n<1||n>600){
      const campo=kg===null?carga:reps;
      campo.setCustomValidity(kg===null?'Informe de 0 a 1000 kg. Exemplo: 42,5.':'Use um inteiro entre 1 e 600.');
      campo.reportValidity();campo.addEventListener('input',()=>campo.setCustomValidity(''),{once:true});return null;
    }
    return {carga:kg,reps:n,esforco:esforco.value};
  }};
}
function listarSeries(destino,h,atualizar){
  destino.textContent="";
  if(!h?.registros?.length)return;
  h.registros.forEach((r,i)=>{
    const row=document.createElement('div');row.className='linhaSerie';
    const label=document.createElement('span');
    label.textContent='Série '+(i+1)+' · '+String(r.carga).replace('.',',')+' kg · '+r.reps+(h.k.includes('isométrica')?' s':' rep.')+' · '+r.esforco;
    row.append(label,botao('Editar',()=>{
      const f=camposSerie(r);
      row.textContent="";row.append(f.box,botao('Salvar série',()=>{
        const valores=f.ler();if(!valores)return;
        h.registros[i]={...r,...valores};salvarLocal();atualizar();atualizarSemana();
      }),botao('Cancelar',atualizar));
    }),botao('Apagar',()=>{
      if(!confirm('Apagar a série '+(i+1)+' de '+D.ex[h.k][0]+'?'))return;
      h.registros.splice(i,1);
      if(!h.arquivado&&h.feito&&h.registros.length<h.series){
        h.feito=false;sincronizarMarcas();
        document.querySelectorAll("#lista .exercicio").forEach(row=>{
          const idx=Number(row.dataset.pos);
          row.querySelector(".item input").checked=feitos.has(atual+"-"+idx);
        });
        progresso();
      }
      if(!h.registros.length&&!h.feito&&!h.arquivado){historico=historico.filter(x=>x!==h);porId.delete(h.id)}
      salvarLocal();atualizar();atualizarSemana();
    }));
    row.querySelectorAll("button").forEach(b=>b.setAttribute("aria-label",b.textContent+" série "+(i+1)+" de "+D.ex[h.k][0]));
    destino.append(row);
  });
}
// Temporários e restritos à sessão. Nunca vão para o backup.
const rascunhos=new Map();
function registroDeSeries(linha,s,i){
  const [k,q,faixa,pausa]=s.itens[i],id=chaveRegistro(s,i);
  const box=document.createElement('details');box.className='anotar';
  box.innerHTML='<summary>Registrar execução</summary>';
  const a=ultimas.get(k);
  const f=camposSerie(rascunhos.get(id)??{carga:a?.carga??0,reps:parseInt(faixa)||10,esforco:'Moderada'});
  const [entrada,reps,esforco]=f.box.querySelectorAll('input,select');
  let editando=rascunhos.has(id);
  f.box.addEventListener('input',()=>{
    editando=true;
    rascunhos.set(id,{carga:entrada.value,reps:reps.value,esforco:esforco.value});
  });
  const lista=document.createElement('div'),msg=document.createElement('p');
  msg.setAttribute('role','status');
  function render(){
    const h=porId.get(id);
    listarSeries(lista,h,()=>{
      reindexar();
      if(!editando)entrada.value=String(ultimas.get(k)?.carga??0).replace(".",",");
      render();
    });
    const regs=h?.registros||[],max=Number(faixa.match(/\d+/g).pop());
    msg.textContent=regs.length?regs.length+' de '+quantidade(q,'série registrada','séries registradas')+'.':'';
    if(!restrito()&&!guiado(k)&&!positivo()&&!valLeve()&&!k.startsWith('cal:')&&!faixa.endsWith(' s')&&regs.length>=q&&regs.every(r=>r.reps>=max&&r.esforco!=='Alta'&&r.carga>0)){
      msg.textContent+=+val('idade')>=60?' Repita a carga em outras sessões. Só depois, com controle e sem dor, avalie o menor aumento disponível.':' Se manteve a técnica sem dor, considere o menor aumento de carga disponível na próxima sessão.';
    }
  }
  f.box.append(botao('Registrar série',()=>{
    const r=f.ler();if(!r||!diaVigente(s))return;
    let h=porId.get(id);
    if(!h){
      h={id,k,foco:s.itens[i][4],dia:s.dia,sessao:s.nome,series:q,dataISO:chaveData(new Date()),data:new Date().toLocaleString('pt-BR'),feito:false,arquivado:false};
      historico.push(h);
    }
    r.instante=Date.now();
    if(!h.registros)h.registros=[];
    h.registros.push(r);rascunhos.delete(id);editando=false;
    porId.set(id,h);ultimas.set(k,r);
    if(h.registros.length>=q&&!linha.firstChild.checked){
      linha.firstChild.checked=true;linha.firstChild.dispatchEvent(new Event("change"));
    }
    salvarLocal();render();atualizarSemana();
  }));
  box.append(f.box,msg,lista);
  if(q>1)box.append(botao('Descansar '+pausa+' s',()=>iniciarPausa(pausa)));
  linha.after(box);render();
}
function pararPausa(){
  clearInterval(intervalo);intervalo=null;
  $('relogio').hidden=true;
  $('fimPausa').textContent='';
}
let audioPausa;
function prepararSom(){
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!audioPausa)audioPausa=new Audio();
    if(audioPausa.state==='suspended')audioPausa.resume().catch(()=>{});
  }catch{}
}
function alertarPausa(){
  try{navigator.vibrate?.([180,90,180])}catch{}
  if(audioPausa?.state!=='running')return;
  const a=audioPausa;
  for(const [atraso,hz] of [[0,660],[.22,880]]){
    const t=a.currentTime+atraso, tom=a.createOscillator(),volume=a.createGain();
    tom.frequency.value=hz;
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(.14,t+.02);
    volume.gain.linearRampToValueAtTime(0,t+.18);
    tom.connect(volume).connect(a.destination);
    tom.start(t);tom.stop(t+.19);
  }
}
function iniciarPausa(seg){
  prepararSom();
  pararPausa();
  const fim=Date.now()+seg*1000;
  const box=$('relogio');box.hidden=false;
  function atualizar(){
    const t=Math.max(0,Math.ceil((fim-Date.now())/1000));
    $('restante').textContent=t?'Descanso · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'Pausa concluída';
    if(!t){clearInterval(intervalo);intervalo=null;$('parar').textContent='Fechar';$('fimPausa').textContent='Pausa concluída';alertarPausa()}
  }
  $('parar').textContent='Parar';$('parar').onclick=pararPausa;
  intervalo=setInterval(atualizar,250);atualizar();
}
function montarFoco(){
  const nav=document.createElement('div');nav.className='controleFoco';
  const linhas=[...$("lista").querySelectorAll(".exercicio")];
  function exibir(){
    indiceFoco=Math.min(indiceFoco,linhas.length-1);
    linhas.forEach((linha,i)=>{
      const ocultar=focoAtivo&&i!==indiceFoco;
      linha.hidden=ocultar;linha.querySelector(".item").hidden=ocultar;
    });
    nav.textContent="";nav.append(botao(focoAtivo?'Ver lista':'Um por vez',()=>{focoAtivo=!focoAtivo;exibir()}));
    if(focoAtivo){
      const mover=n=>{indiceFoco+=n;exibir()};
      const ant=botao('Anterior',()=>mover(-1)),prox=botao('Próximo',()=>mover(1));
      ant.disabled=indiceFoco===0;prox.disabled=indiceFoco===linhas.length-1;
      nav.append(ant,(indiceFoco+1)+' / '+linhas.length,prox);
    }
  }
  linhas[0].before(nav);exibir();
}

