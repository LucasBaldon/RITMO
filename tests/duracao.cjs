// Execute da raiz com Node. Cada sessão é recalculada a partir dos itens finais.
const fs=require('node:fs'),assert=require('node:assert/strict');
const state={},$=key=>state[key]??={value:'',checked:false,addEventListener(){}};
const val=key=>$(key).value, imagens={},trocas={},perfil=null;
const codigo=['dados','seguranca','treino'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
eval(codigo+'\n('+prova.toString()+')()');
function prova(){
  let contagem=0, trocados=0;
  $('saude0').value='nao';$('altura').value='175';
  function verificar(s,t){
    const custoReal=s.itens.reduce((a,[id,n,rep,intervalo,foco,seg])=>{
      assert(D.ex[id]&&ativacao[id]&&motivos[id]&&n>0&&intervalo>=0&&seg>0&&rep&&foco,id);
      return a+60+n*seg+(n-1)*intervalo;
    },s.aquecimento);
    assert.equal(custoReal,s.tempo);
    assert(s.cardio>=0&&s.tempo+60*s.cardio<=60*t+.001);
    assert(s.itens.length>0&&new Set(s.itens.map(x=>x[0])).size===s.itens.length);
    assert(energiaDaSessao(s,+val('peso')).total>0);
    contagem++;
  }
  for(const bloco of Object.keys(blocos))for(const modo of ['cal','maq','misto','livre']){
    for(let t=30;t<=120;t++)for(let obj=0;obj<=3;obj++){
      $('idade').value='35';$('peso').value='70';aplicarMovimentos([]);
      verificar(planejarSessao(bloco,1+t%3,obj,t,modo),t);
    }
    for(const idade of [14,60,80])for(const peso of [70,200])for(let bits=0;bits<16;bits++)for(const t of [30,120]){
      $('idade').value=String(idade);$('peso').value=String(peso);
      aplicarMovimentos(opcoesMovimento.filter((_,j)=>bits&(1<<j)));
      const s=planejarSessao(bloco,1,2,t,modo);
      verificar(s,t);prepararTrocas(s);
      for(let i=0;i<s.itens.length;i++)for(const opcao of opcoesTroca(s,i)){
        assert(opcao.tempo+s.cardio*60<=t*60+.001);
        assert(!s.itens.some(x=>x[0]===opcao.x[0]));
        trocados++;
      }
    }
  }
  console.log('DURAÇÃO OK',contagem,'TROCAS',trocados);
}
