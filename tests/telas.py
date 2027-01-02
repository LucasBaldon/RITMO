from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'))
 p=b.new_page()
 p.goto((Path(__file__).resolve().parents[1]/'dist/index.html').as_uri())
 e=p.evaluate
 e("""()=>{for(const [id,v] of Object.entries({idade:30,sexo:'M',altura:175,peso:95,rotinaPerfil:'1.4',obj:'0',saude0:'nao',dias:'2',tempo:45})){let el=$(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}$('guardar').checked=true;$('aplicar').click()}""")
 p.wait_for_timeout(450)
 assert e('perfil?.peso===95')
 for w in [1853,1366,1100,768,390,320]:
  p.set_viewport_size({'width':w,'height':927})
  for tab,id in zip(['btTreino','btFood','btDiario','btHist','btGuia'],['work','info','diario','historico82','guia']):
   e("$(%r).click()"%tab)
   p.wait_for_timeout(340)
   assert e("document.documentElement.scrollWidth===innerWidth&&$(%r).offsetWidth>0"%id)
   if id=="diario" and w>=1100: assert e("Math.abs($('total82').offsetTop-$('tools82').offsetTop)<30")
   if w==1853:
    for key in (['fluxo','resultado','lista'] if id=='work' else [])+[id]:
     print(key,e("Array.from($(%r).children).filter(x=>x.offsetWidth).map(x=>x.id||x.className||x.tagName).slice(0,18)"%key))
    p.screenshot(path='/tmp/'+id+'.png')
   print(w,id,e("[document.documentElement.scrollWidth,$('resultado').offsetWidth,$('lista').offsetWidth,$('tabs').offsetTop,$('resultado').offsetHeight]"))
 b.close()
