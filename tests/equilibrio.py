"""Casos de integração da cópia isolada. Executar depois de python build.py."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'dist/Ritmo_Local.html').as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'))
 for w in [390,1440]:
  p=b.new_page(viewport={'width':w,'height':900})
  p.set_default_timeout(6000)
  err=[]
  p.on('pageerror',lambda e:err.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  p.goto(url)
  e=p.evaluate
  e("""()=>{for(const [id,v] of Object.entries({idade:30,sexo:'M',altura:175,peso:95,rotinaPerfil:'1.4',obj:'0',saude0:'nao',dias:'5',div:'grupo',tempo:90,modalidade:'livre'})){let el=$(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}$('guardar').checked=true;$('aplicar').click()}""")
  assert e("perfil.peso===95&&CHAVE==='ritmo.portfolio.v2'")
  e("$('tabs').children[1].click()")
  print(w,e("[val('div'),$('andar')?.textContent,document.querySelector('.ajusteSessao').innerText]"),flush=True)
  assert e("sobraCaminhada(agenda[atual])<=900")
  e("$('andar')?.click()")
  assert e("agenda[atual].tempo+agenda[atual].cardio*60<=5400")
  e("$('andar')?.click()")
  e("""()=>{$('curtoMin').value=30;document.querySelector('.ajusteSessao button').click()}""")
  assert e('agenda[atual].contexto[2]===30&&val("tempo")==="90"')
  p.reload()
  assert e("agenda[1].original.contexto[2]===90")
  e("$('tabs').children[1].click()")
  prev=e('metasAtivas[0]')
  e("""()=>{document.querySelectorAll('.item input[type=checkbox]').forEach(x=>x.click());$('finalizarSessao').click();$('btDiario').click()}""")
  assert e("agenda[1].contexto[2]===90&&!extras.curto")
  assert e("livro.dias[hoje82()].meta[0]")==prev
  p.reload()
  e("$('btDiario').click()")
  assert e("livro.dias[hoje82()].meta[0]")==prev
  p.get_by_text('Fixar metas de hoje',exact=True).click()
  assert e('livro.dias[data82].manual')
  p.get_by_text('Usar metas do plano',exact=True).click()
  assert e('livro.dias[data82].meta[0]===metasAtivas[0]')
  e("$('btFood').click()")
  e("""()=>{let a=document.querySelector('#trocasMenu details');a.open=true;a.querySelector('select').value='1';a.querySelector('select').onchange()}""")
  print('meal',e("document.querySelector('#trocasMenu details').innerText.slice(0,250)"),flush=True)
  assert e("!!document.querySelector('#trocasMenu details button')")
  e("document.querySelector('#trocasMenu details button').click()")
  assert e("document.documentElement.scrollWidth<=innerWidth")
  e("$('btHist').click()")
  assert e("!!document.querySelector('.balancoSemana')")
  count=e("historico.length")
  p.get_by_text("Reiniciar progressão",exact=True).click()
  assert e("rotacao.indice===0&&rotacao.concluidos===0&&agenda[0].letra==='A'") and e("historico.length")==count
  assert not err,err
  print('OK',w,flush=True)
  p.close()
 b.close()
