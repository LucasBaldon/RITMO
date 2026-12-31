let reconfirmar=false;
const perguntasDOM=[$('saude0')];
function atualizarListaSaude(){
  $('gestacao').hidden=val('sexo')!=='F';
}
function limparTriagem(){
  $('gravida').value='';
  $('saude0').value='';
  $('liberado').checked=false;
  atualizarListaSaude();
  avisoSaude();
}
$('sexo').addEventListener('change',limparTriagem);
$('saude0').onchange=()=>{
  if(anterior&&positivo()){reconfirmar=true;suspenderRetomada()}
  $('liberado').checked=false;
  avisoSaude();
};
function positivo(){return perguntasDOM.some(el=>el.value==='sim')}
$('liberado').onchange=()=>{
  if(anterior && !$('liberado').checked){reconfirmar=true;suspenderRetomada()}
  avisoSaude();
};
function avisoSaude(){
  if($('liberado').hasAttribute('aria-invalid')||$('saude0').hasAttribute('aria-invalid')){
    limparErro();
    $('aviso').textContent='';
  }
  $('liberacao').querySelector('strong').textContent=positivo()&&$('liberado').checked?
    'Liberação informada. Respeite as orientações médicas.':'Peça liberação médica antes de treinar.';
  $('liberacao').hidden=gestante()||!positivo();
  $('urgencia').hidden=!positivo();
}
function gestante(){return val('sexo')==='F'&&val('gravida')==='sim'}
const avisoGestacao='O RITMO não oferece plano para gestantes. Converse com a equipe do pré-natal sobre exercícios e alimentação.';
$('gravida').onchange=()=>{
  if(gestante()){
    if(anterior){reconfirmar=true;suspenderRetomada()}
    $('liberado').checked=false;
    falha('gravida',avisoGestacao);
  }else limparErro();
  avisoSaude();
};
function triagem(){
  if(gestante())return falha('gravida',avisoGestacao);
  if(val('sexo')==='F'&&!val('gravida'))return falha('gravida','Responda à pergunta sobre gravidez.');
  const falta=perguntasDOM.find(el=>!el.value);
  if(falta)return falha(falta.id,'Responda à pergunta de saúde.');
  if(positivo()&&!$('liberado').checked)return falha('liberado','Obtenha liberação médica antes de treinar. Não prossiga sem essa avaliação.');
  return true;
}
// A triagem fica apenas na cópia local após validar o perfil, sem entrar na exportação.
function triagemLocal(){
  return {sexo:val('sexo'),saude:val('saude0'),gestacao:val('sexo')==='F'?val('gravida'):null,
          liberacao:positivo()&&$('liberado').checked};
}
function restaurarTriagem(t){
  if(!t||t.sexo!==val('sexo')||!['M','F'].includes(t.sexo)||
     !['sim','nao'].includes(t.saude)||t.liberacao!==(t.saude==='sim')||
     t.gestacao!==(t.sexo==='F'?'nao':null))return false;
  $('gravida').value=t.gestacao||'';
  $('saude0').value=t.saude;
  $('liberado').checked=t.liberacao;
  avisoSaude();
  return triagem();
}
// Se a pessoa informar uma contraindicação, não retomar o plano antigo ao recarregar.
function suspenderRetomada(){
  if(!anterior||!dados?.triagem||!conferirVersao())return;
  const copia=JSON.parse(baseLocal);
  delete copia.triagem;
  gravarEstado(copia);
}

const opcoesMovimento=['joelho','ombro','lombar','acessivel','leve'];
function movimentos(){return opcoesMovimento.filter(k=>$(k).checked)}
function aplicarMovimentos(ids){for(const k of opcoesMovimento)$(k).checked=Array.isArray(ids)&&ids.includes(k)}
function valLeve(){return $('leve').checked}
function assistido(){return $('acessivel').checked}
function apoioPontual(){
  const h=+val('altura').replace(',','.'),m=h>3?h/100:h;
  const peso=+val('peso').replace(',','.');
  return peso>=150||(m>0&&peso/(m*m)>=40);
}
// Índices do catálogo-base. As variantes com equipamento também passam por esta regra.
function codigoFinal(i,modo){
  const base=chaves[i], nome=modo==='misto'?base:modalidades[modo][base];
  return D.ex[nome]?nome:modo+':'+nome;
}
// Indexar códigos finais evita decisões diferentes para dois caminhos da mesma variante.
const limitesMovimento = new Map();
for(const modo of ['misto','cal','livre','maq']){
  chaves.forEach((base,i)=>{
    const codigo=codigoFinal(i,modo);
    if(!D.ex[codigo])throw Error('Exercício ausente em '+modo+' / '+base);
    const limites=limitesMovimento.get(codigo)||new Set();
    if(i>=10&&i<=16)limites.add('joelho');
    if(i<=9||['triceps_frances','agachamento_hack','agachamento_bulgaro'].includes(codigo)
       ||modo==='cal'&&i>=17&&i<=20||modo==='livre'&&[10,11,12,13,21].includes(i))limites.add('ombro');
    if([3,8,10,11,12,15,16,22].includes(i)&&codigo!=='mesa_flexora'||
       modo==='livre'&&[5,6,7,13,14].includes(i)||modo==='cal'&&[0,1,2,5,9,13,14,19,20].includes(i))limites.add('lombar');
    if(/b[uú]lgaro|stiff/.test(codigo)||codigo==='livre:remada curvada com barra')limites.add('senior');
    if(/b[uú]lgaro/.test(codigo)||modo==='cal'&&i!==4)limites.add('apoio');
    limitesMovimento.set(codigo,limites);
  });
}
function bloquearMovimento(i,modo){
  const limites=limitesMovimento.get(codigoFinal(i,modo));
  for(const nome of limites){
    if(nome==='senior'?+val('idade')>=60:nome==='apoio'?apoioPontual():$(nome).checked)return true;
  }
  return false;
}
function guiado(k){return movimentosGuiados.some(x=>x[0]===k)}
function temFiltro(){return ['joelho','ombro','lombar'].some(k=>$(k).checked)}

function restrito(){return assistido()||+val('idade')<18}
function orientar(){
  const textos=[];
  if(!restrito()&&!positivo()&&!temFiltro()&&!apoioPontual()&&+val('idade')<60){
    textos.push("Termine com técnica estável e 1 a 3 repetições em reserva. Comece com mais folga se estiver aprendendo.");
    if(val("modalidade")==="cal")textos.push("Se a faixa ficar fácil, desacelere a descida ou use uma variação mais difícil com controle.");
  }
  if(+val('idade')<18)textos.push('Supervisão de profissional qualificado. Use cargas leves a moderadas, sem testes de carga máxima.');
  if(+val('idade')>=60)textos.push('Prefira máquinas ou versões com suporte. Pratique equilíbrio com apoio estável durante o aquecimento. Mantenha uma carga moderada que consiga controlar. Progrida aos poucos, sem treinar até a falha.');
  if(assistido())textos.push('Versões adaptadas têm prioridade sobre os equipamentos escolhidos. Confira a capacidade do assento e dos aparelhos. Respeite a liberação profissional e pare se houver dor ou tontura.');
  if(positivo())textos.push('Respeite os limites da liberação informada. Não treine com sintomas.');
  if(apoioPontual())textos.push('Confira a capacidade dos aparelhos. Alguns movimentos com o peso corporal foram ajustados.');
  if(temFiltro())textos.push('O filtro pode mudar o grupo trabalhado. Confirme as alternativas com o profissional que acompanha sua lesão.');
  if(valLeve())textos.push('Semana leve ativa. Volume reduzido, sem aumentar a carga. Desative em Editar perfil ao terminar.');
  else if(Math.floor(rotacao.concluidos/agenda.length)%5===4)textos.push('Se houver cansaço acumulado, considere ativar Semana leve em Editar perfil.');
  textos.push('Para avançar, marque toda a musculação e finalize a sessão. O cardio é registrado à parte.');
  if($('guardar').checked)textos.push('Se sua saúde mudar, atualize a triagem em Editar perfil antes de treinar.');
  return textos.join(' ');
}
const movimentosGuiados=[
 ['parede','Flexão na parede',0,'De frente para a parede, apoie as mãos e aproxime o peito com controle. Empurre de volta.','chest',['triceps','deltoids']],
 ['cadeira','Agachamento na cadeira',3,'Use uma cadeira firme, sem rodas, contra a parede. Levante e sente devagar, com apoio se necessário.','quadriceps',['gluteal']],
 ['escapula','Aproximação das escápulas sentada',2,'Sente com as costas apoiadas. Aproxime suavemente as escápulas sem elevar os ombros. Depois relaxe.','upper-back',['trapezius']],
 ['calcanhar','Elevação de calcanhares sentada',8,'Com os dois pés apoiados, eleve e abaixe os dois calcanhares sem levantar as pontas dos pés.','calves',[]],
 ['rosca','Flexão de cotovelos sentada',6,'Com as costas apoiadas e os cotovelos junto ao tronco, aproxime as mãos dos ombros e retorne sem carga.','biceps',['forearm']],
 ['abdomen','Ativação abdominal sentada',9,'Com as costas apoiadas, contraia levemente o abdômen ao soltar o ar e relaxe ao inspirar. Não prenda a respiração.','abs',['obliques']],
 ['gluteo','Contração dos glúteos sentada',5,'Com o tronco apoiado, contraia os glúteos suavemente e solte. Mantenha a respiração natural.','gluteal',[]],
 ['posterior','Deslizamento do calcanhar sentado',4,'Sentado com apoio, deslize o pé para trás em amplitude confortável e volte. Alterne os pés.','hamstring',[]],
 ['extensao','Extensão de cotovelos sentada',7,'Com o tronco apoiado, cotovelos junto ao corpo e mãos à frente, estenda os braços para baixo e retorne.','triceps',[]],
 ['ombros','Elevação lateral curta sentada',1,'Com o tronco apoiado, afaste os braços um pouco do corpo, sem peso, e volte lentamente.','deltoids',[]],
 ['ponta','Elevação de calcanhares com apoio',8,'Com os dois pés no chão e apoio firme, suba e desça os calcanhares juntos.','calves',[]]
];
for(const [id,nome,g,como,musculo,aux] of movimentosGuiados){
  D.ex[id]=[nome];motivos[id]=como;ativacao[id]=[[musculo],aux];
}
for(const ex of Object.values(D.ex))ex[0]=ex[0][0].toLocaleUpperCase('pt-BR')+ex[0].slice(1);
function permitidos(){
  return movimentosGuiados.filter(([id])=>
    !($('joelho').checked&&['cadeira','posterior','ponta'].includes(id))&&
    !($('ombro').checked&&['parede','ombros','escapula','extensao','ponta'].includes(id))&&
    !($('lombar').checked&&['cadeira','parede','abdomen','ponta'].includes(id))&&
    !(assistido()&&id==='ponta'));
}
function adaptarLista(lista){
  const grupos=[...new Set(lista.map(i=>grupoBase[i]))],opcoes=permitidos();
  const escolhidos=grupos.map(g=>opcoes.find(x=>x[2]===g)).filter(Boolean);
  if(temFiltro())return escolhidos.length?escolhidos.slice(0,8):opcoes.slice(0,1);
  for(const x of opcoes){
    if(escolhidos.length>=Math.min(6,Math.max(3,grupos.length)))break;
    if(!escolhidos.includes(x))escolhidos.push(x);
  }
  return escolhidos.slice(0,8);
}

