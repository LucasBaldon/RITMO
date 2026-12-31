"""Verifica entrada direta, migração e consentimento local."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'dist'/'Ritmo_Local.html').as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'))
 for w in (390,1440):
  for sexo in ('M','F'):
   for resp in ('nao','sim'):
    errors=[]
    p=b.new_page(viewport={'width':w,'height':850})
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda d:d.accept())
    p.set_default_timeout(3000)
    p.goto(url)
    for key,v in [('idade','32'),('altura','172'),('peso','76')]:p.fill('#'+key,v)
    p.select_option('#sexo',sexo)
    if sexo=='F':p.select_option('#gravida','nao')
    p.select_option('#saude0',resp)
    p.check('#joelho')
    p.check('#guardar')
    if resp=='sim':
     p.click('#aplicar')
     assert p.is_visible('#form')
     p.check('#liberado')
    p.click('#aplicar')
    assert p.is_visible('#resultado')
    p.locator('.item input[type=checkbox]').first.check()
    assert p.evaluate('!Object.hasOwn(dadosCompletos(),"triagem")')
    for j in range(2):
     p.reload()
     assert p.is_visible('#resultado'),(errors,p.locator('body').inner_text()[:400])
     assert p.is_checked('#joelho') and p.input_value('#saude0')==resp
     assert p.locator('.item input[type=checkbox]').first.is_checked()
    p.click('#editar')
    if sexo=='F':p.select_option('#gravida','sim')
    elif resp=='sim':p.uncheck('#liberado')
    else:p.select_option('#saude0','sim')
    p.reload()
    assert p.is_visible('#form') and p.input_value('#saude0')==''
    assert p.input_value('#peso')=='76'
    if sexo=='F':p.select_option('#gravida','nao')
    p.select_option('#saude0','nao')
    p.click('#aplicar')
    p.reload()
    assert p.is_visible('#resultado')
    p.click('#editar')
    p.uncheck('#guardar')
    p.click('#aplicar')
    p.reload()
    assert p.is_visible('#form') and p.input_value('#peso')==''
    assert not errors,errors
    print(w,sexo,resp,'OK',flush=True)
    p.close()
 b.close()
