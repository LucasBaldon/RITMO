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
 let count=0,missing=0,dups=0,semGl=0,semB=0,tempo=0;
 for(let key of Object.keys(blocos))for(let modo of ['misto','livre','maq','cal'])for(let o=0;o<4;o++)for(let n of [1,2,3])for(let t of [30,45,60,90,120]){
 const s=planejarSessao(key,n,o,t,modo),ids=s.itens.map(x=>x[0]),f=s.itens.map(x=>x[4]);
 count++;if(s.cardio<0||s.tempo+60*s.cardio>t*60+.01)tempo++;
 if(ids.includes('mesa_flexora')&&ids.some(k=>k.includes('deslizando')))dups++;
 if(modo==='cal'&&s.alvos.some(g=>!f.includes(nomesGrupo[g])))missing++;
 if(modo==='cal'&&s.alvos.includes(6)&&!f.includes(nomesGrupo[6]))semB++;
 if(key.startsWith('todo')&&n===1&&t===120&&!f.includes(nomesGrupo[5]))semGl++;
 }
 return {count,missing,dups,semGl,semB,tempo}
 }"""),flush=True)
 print(p.evaluate("""()=>{
 let stats=[];
 for(let o=0;o<4;o++){
 let n=0,out=0,excesso=0,alto=0,pequeno=0,sem=0,teto=0,amostra;
 $('obj').value=o;
 for(const sexo of ['M','F'])for(const idade of [21,39,58])for(const [peso,h] of [[50,155],[60,165],[70,170],[80,175],[90,180],[105,185]])for(const fator of ['1.4','1.55','1.75','2.1'])for(const dur of [30,60,120]){
 $('idade').value=idade;$('atividade').value=fator;
 perfil={idade,sexo,peso,h,imc:peso*10000/(h*h),o:D.obj[o]};
 let s=planejarSessao('todo1',1,o,dur,'misto');atualizarGasto(s,peso);
 const {dia,adicional}=estimarDia(basalPerfil(perfil),s),{planoDia:d}=referenciaDoDia(dia);
 if(!d)continue;
 let {pratos,total}=montarMenu(d.meta,adicional,d.energia);
 n++;if(!dentroDoPlano(total,d.meta,d.energia)){out++;if(!amostra)amostra=[d.meta,total.map(Math.round)]}
 if(total[0]>d.meta[0]*1.1)excesso++;
 if(total[4]>d.energia*.021)alto++;
 let itens=pratos.filter(([nome])=>['Almoço','Jantar'].includes(nome));
 if(itens.some(([nome,ing])=>ing.some(([k,g])=>['cenoura','brocolis'].includes(k)&&g<80||['feijao','lentilha'].includes(k)&&g<65)))pequeno++;
 if(itens.some(([nome,ing])=>!ing.some(([k])=>['feijao','lentilha'].includes(k))))sem++;
 if(pratos.some(([,ing])=>ing.reduce((a,x)=>a+x[1],0)>650||ing.some(([k,g])=>g>tetos[k])))teto++;
 }
 stats.push({o,n,out,excesso,alto,pequeno,sem,teto,amostra})
 }return stats}"""),flush=True)
 b.close()
