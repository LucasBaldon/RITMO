from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
root=Path(__file__).resolve().parents[1]/'dist'
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%srv.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':850})
 p.set_default_timeout(8000)
 p.goto(url)
 p.on('dialog',lambda d:d.accept())
 p.evaluate("""()=>{for(const [id,v] of Object.entries({idade:30,sexo:'M',altura:175,peso:95,rotinaPerfil:'1.4',obj:'1',saude0:'nao'})){let el=$(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}
 $('guardar').checked=true;$('aplicar').click();$('mais81').click();document.querySelector('.registro input').value='42,5';document.querySelector('.registro button').click()}""")
 p.reload()
 assert p.evaluate('perfil.peso===95&&historico[0].registros[0].carga===42.5')
 p.click('#abrirApp')
 with p.expect_download() as down:p.click('#salvarAntes')
 f=down.value.path()
 assert 'triagem' not in json.loads(f.read_text())['dados']
 q=b.new_page()
 q.set_default_timeout(8000)
 q.on('dialog',lambda d:d.accept());q.goto(url);q.click('#abrirApp')
 with q.expect_file_chooser() as chooser:q.click('#importarApp')
 with q.expect_navigation():chooser.value.set_files(f)
 q.select_option('#saude0','nao');q.click('#aplicar')
 assert q.evaluate('perfil.peso===95&&historico[0].registros[0].carga===42.5&&extras.agua[hoje82()]===250')
 print("Backup e retomada OK")
 b.close()
srv.shutdown()
