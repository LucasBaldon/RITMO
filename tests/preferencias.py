from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 p=b.new_page()
 p.goto(Path(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'dist/index.html').resolve().as_uri())
 print(p.evaluate("""()=>{
 for(const [id,v] of Object.entries({idade:30,sexo:'M',altura:175,peso:75,rotinaPerfil:'1.4',obj:'0',saude0:'nao'}))$(id).value=v;
 $('aplicar').click();
 let resultados=[];
 for(let o of [0,2])for(let pref of ['auto','0','10','15','20','30','45']){
 $('minCardio').value=pref;
 if(val('minCardio')!==pref)throw Error('opção '+pref);
 let s=planejarSessao('todo1',1,o,120,'misto');atualizarGasto(s,75);
 if(pref==='auto'?s.cardio>15:s.cardio!==Number(pref))throw Error([o,pref,s.cardio]);
 resultados.push([o,pref,s.cardio,estimarDia(basalPerfil(perfil),s).dia]);
 }
 if(validarCompleto(JSON.stringify({formato:"ritmo-perfil-2",dados:dadosCompletos()})).preferencias.minCardio!=='45')throw Error('backup');
 return resultados}"""))
 print(p.evaluate("""()=>{
 let n=0,sem=0;
 const checks=[...document.querySelectorAll('#filtros input[type=checkbox]')];
 for(let tipo of ['livre','vegana','vegetariana']){
 $('dietaTipo').value=tipo;
 for(let i=0;i<2**checks.length;i++){
 checks.forEach((e,j)=>e.checked=!!(i&(1<<j)));
 posLiquido=!!(i%2);
 const {proteina,evitar}=opcoesMenu();
 const {pos,pratos,total,indisponivel}=montarMenu([100,285,55],340,2035);
 if(!proteina&&indisponivel){sem++;continue}
 let itens=[...pos,...pratos.flatMap(x=>x[1])];
 if(itens.some(([k,g])=>evitar.has(k)||g>tetos[k]||!(g>0))||pratos.some(([nome,ings])=>ings.some(([k,g])=>g<pisoPrato(nome,k))||ings.reduce((a,x)=>a+x[1],0)>650)||somaMenu(itens).some((v,j)=>!(Math.abs(v-total[j])<.01)))throw Error(JSON.stringify([tipo,i,itens,total]));
 n++;
 }}return {n,sem}}"""))
 for fn in ['index.html','Ritmo_Local.html']:
  p=b.new_page(user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1')
  p.goto((Path(__file__).resolve().parents[1]/'dist'/fn).as_uri())
  print(p.evaluate("()=>{$('abrirApp').click();return [$('instApple').hidden,$('instApple').textContent]}"))
 b.close()
