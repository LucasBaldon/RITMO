from playwright.sync_api import sync_playwright
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import os
import time
def aguardar(expr, timeout=15000):
 fim=time.monotonic()+timeout/1000
 while not p.evaluate(expr):
  if time.monotonic()>fim:raise Exception(expr)
  time.sleep(.15)
root=Path(__file__).resolve().parents[1]/'dist'
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for local,w in [(True,320),(False,390),(False,1440)]:
  p=b.new_page(viewport={'width':w,'height':800});err=[]
  p.on('pageerror',lambda e:err.append(str(e)))
  p.set_default_timeout(12000)
  p.goto((root/'Ritmo_Local.html').as_uri() if local else 'http://127.0.0.1:%d/'%srv.server_port)
  if not local:aguardar('!!navigator.serviceWorker.controller')
  p.click('#abrirApp')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth && $("instalarApp").scrollWidth<=$("instalarApp").clientWidth')
  if w==390:p.screenshot(path='/tmp/app390.png')
  with p.expect_download() as down:p.click('#apkApp')
  assert down.value.path().read_bytes()==(root/'RITMO_Android_Previa.apk').read_bytes()
  print('Download',w,'OK',flush=True)
  if local:assert p.evaluate('$("barraMidias").value===69')
  if w==390:
   p.evaluate('$("baixarMidias").click();$("baixarMidias").click()')
   aguardar('!recebendo')
   p.click('#baixarMidias')
   aguardar('!recebendo&&$("barraMidias").value===69',timeout=50000)
   p.context.set_offline(True);p.reload();p.click('#abrirApp')
   aguardar('$("barraMidias").value===69')
   p.click('#sairApp')
   assert p.evaluate("""async()=>{for(const v of Object.values(imagens)){const r=await fetch(v.mp4,{headers:{Range:'bytes=0-63'}});if(r.status!==206||(await r.arrayBuffer()).byteLength!==64)return false}return true}""")
   print('Offline 69 OK',flush=True)
  assert not err,err
  p.close()
 b.close()
srv.shutdown()
