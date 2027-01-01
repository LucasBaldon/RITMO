// Índices do catálogo são verificados pelo gerador. Instruções curtas por padrão de movimento.
const dicas=Object.create(null);
function instruir(indices,fazer,evitar){
  for(const i of indices)dicas[ordemMovimentos[i]]={fazer,evitar};
}
instruir([0,1,48,49],"Apoie as costas. Aproxime a carga do peito e empurre de volta com controle.","Deixar a carga cair ou perder o apoio dos punhos.");
instruir([2,39],"Com os cotovelos levemente flexionados, feche os braços em arco e reabra devagar.","Transformar o arco em um movimento de empurrar.");
instruir([3,50],"Empurre para cima e desça até uma posição confortável, mantendo o tronco estável.","Arquear a lombar para completar a repetição.");
instruir([4,51],"Eleve os braços lateralmente e volte sem impulso.","Encolher os ombros ou balançar o tronco.");
instruir([5,40,52],"Abra os braços para os lados e retorne com controle.","Usar o balanço do tronco para mover a carga.");
instruir([6,7],"Puxe a barra ou o pegador à frente do corpo e deixe os braços subirem devagar.","Puxar atrás da nuca ou dar impulso com o tronco.");
instruir([8,9,41,42,43,53],"Conduza os cotovelos para trás. Volte alongando os braços, mantendo o apoio.","Girar o tronco ou encolher os ombros.");
instruir([10,31,44,45],"Flexione quadris e joelhos com os pés apoiados. Empurre o chão e retorne.","Tirar os calcanhares do apoio ou deixar os joelhos caírem para dentro.");
instruir([11],"Aproxime a plataforma até onde o quadril continuar apoiado e empurre de volta.","Descolar o quadril do encosto ou travar os joelhos com força.");
instruir([12,32],"Apoie o pé de trás. Desça com controle e suba usando a perna da frente. Alterne os lados.","Perder o equilíbrio ou deixar o joelho da frente cair para dentro.");
instruir([13],"Alinhe o joelho com o eixo da máquina. Estenda as pernas e retorne devagar.","Tirar o quadril do assento.");
instruir([14],"Flexione os joelhos trazendo os calcanhares em direção aos glúteos e volte.","Levantar o quadril do banco.");
instruir([15],"Leve o quadril para trás com os joelhos destravados e a carga perto das pernas. Volte estendendo o quadril.","Arredondar as costas para descer mais.");
instruir([16,34,54],"Com os pés firmes, eleve o quadril e volte devagar.","Forçar a lombar no topo.");
instruir([17,18,55,56],"Flexione os cotovelos, mantenha os braços próximos ao corpo e desça com controle.","Balançar o tronco para levantar o peso.");
instruir([19],"Estenda os cotovelos com os braços junto ao corpo e retorne sem soltar a carga.","Mover os ombros para empurrar o pegador.");
instruir([20],"Sustente o peso com as duas mãos. Flexione os cotovelos atrás da cabeça e estenda devagar.","Abrir demais os cotovelos ou arquear as costas.");
instruir([21,37,46,57],"Eleve e abaixe os calcanhares com controle. Na versão unilateral, repita com a outra perna.","Usar saltos ou deixar os tornozelos virarem para fora.");
instruir([22],"Mantenha a corda perto da cabeça. Aproxime as costelas da pelve e retorne.","Puxar a corda usando apenas os braços.");
instruir([23,24,36],"Mantenha o corpo alinhado. Aproxime o peito do chão e empurre para voltar.","Deixar o quadril ceder ou abrir demais os cotovelos.");
instruir([25],"Com o quadril elevado, flexione os cotovelos trazendo a cabeça em direção ao piso e empurre de volta.","Apoiar o peso na cabeça.");
instruir([26],"Eleve os braços e sustente pelo tempo da série. A animação encurta a pausa para ilustrar a posição.","Contar cada volta do vídeo como uma série completa.");
instruir([27],"De bruços, eleve suavemente os braços em T e volte.","Erguer a cabeça e o tronco para ganhar amplitude.");
instruir([28,29,35],"Com assistência, puxe o corpo em direção à barra e desça sem soltar o apoio.","Dar impulso com as pernas ou esticar o pescoço.");
instruir([30],"Com a barra fixa e os pés apoiados, puxe o peito até a barra e retorne.","Deixar o quadril cair durante a puxada.");
instruir([33],"Com o quadril elevado, deslize os calcanhares em direção ao corpo e estenda de volta.","Perder o controle da volta.");
instruir([38,47],"Eleve levemente as escápulas aproximando as costelas da pelve. Apoie novamente.","Puxar o pescoço ou ganhar impulso.");
for(const [id,,,guia] of movimentosGuiados){
  dicas[id]={fazer:guia,evitar:({parede:'Dobrar o corpo na cintura.',cadeira:'Cair sobre a cadeira.',escapula:'Encolher os ombros.',calcanhar:'Tirar a ponta dos pés do chão.',rosca:'Balançar os braços.',abdomen:'Prender a respiração.',gluteo:'Levantar do assento.',posterior:'Arrastar o corpo para a frente.',extensao:'Forçar a extensão final.',ombros:'Elevar os ombros junto com os braços.',ponta:'Soltar o apoio ou saltar.'})[id]};
}
let jogador=null;
function liberarVideo(){
 if(!jogador)return;
 const {video}=jogador;jogador=null;
 video.pause();video.removeAttribute('src');video.load();
}
$('modal').addEventListener('close',()=>{if(!$('modal').open)liberarVideo()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)jogador?.video.pause()});
function demonstrar(id,media){
 const item=imagens[id],nome=D.ex[id][0],dica=dicas[id];
 const bloco=document.createElement('section');
 bloco.className='aula';
 bloco.innerHTML='<div class="palco"><video muted playsinline loop preload="metadata"></video><span class="selo">RITMO · 3D</span></div><div class="player"><button type="button" class="play">Reproduzir</button><select aria-label="Velocidade do vídeo"><option value="0.5">0,5×</option><option value="0.75">0,75×</option><option value="1" selected>1×</option></select><input type="range" min="0" max="3999" value="0" aria-label="Posição na demonstração"></div><small role="status"></small><p><b>Como fazer</b><br><span></span></p><p><b>Evite</b><br><span></span></p>';
 const q=s=>bloco.querySelector(s);
 const video=q('video'),play=q('.play'),taxa=q('select'),barra=q('input'),estado=q('small');
 jogador={video};
 video.setAttribute('aria-label','Demonstração de '+nome);
 video.poster=item.frames[0];video.muted=true;
 const reduzir=matchMedia('(prefers-reduced-motion: reduce)').matches;

 const atual=()=>jogador?.video===video;
 function iniciar(){
   if(!atual()||bloco.hidden||document.hidden)return;
   video.play().catch(()=>{if(atual()&&!video.error&&video.paused)estado.textContent='Toque em Reproduzir para iniciar.'});
 }
 function carregar(){
   video.src=item.mp4;video.playbackRate=Number(taxa.value);
   if(!reduzir)iniciar();
 }
 video.onerror=()=>{
   if(!atual())return;

   estado.textContent='Vídeo indisponível neste navegador. Confira as posições abaixo.';
   q('.player').hidden=true;q('.palco').hidden=true;quadros.open=true;
 };
 play.onclick=()=>{if(video.paused)iniciar();else video.pause()};
 video.onplaying=()=>{
   if(!atual()||bloco.hidden||document.hidden||!$('modal').open){video.pause();return}
   play.textContent='Pausar';estado.textContent='';
 };
 video.onpause=()=>{play.textContent='Reproduzir'};
 taxa.onchange=()=>video.playbackRate=Number(taxa.value);
 video.ontimeupdate=()=>{barra.value=Math.round(video.currentTime*1000);barra.setAttribute('aria-valuetext',numero(video.currentTime,1)+' de 4 segundos')};
 barra.oninput=()=>{video.pause();if(video.readyState)video.currentTime=Number(barra.value)/1000};
 const textos=bloco.querySelectorAll('p span');
 textos[0].textContent=dica.fazer;textos[1].textContent=dica.evitar;
 const quadros=document.createElement('details');quadros.innerHTML='<summary>Ver posições estáticas</summary><div class="pair"></div>';
 item.frames.forEach((_,i)=>{
   const img=new Image();img.loading='lazy';img.decoding='async';img.alt=nome+' · '+(i?'segunda posição':'início');quadros.lastChild.append(img);
 });
 quadros.ontoggle=()=>{if(quadros.open)quadros.querySelectorAll('img').forEach((img,i)=>{if(!img.hasAttribute('src'))img.src=item.frames[i]})};
 bloco.append(quadros);media.append(bloco);carregar();
}

