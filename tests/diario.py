"""Regressão em Chromium, com armazenamento descartável."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=root / "dist"))
Thread(target=server.serve_forever,daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    for width in [390,1440]:
        page=browser.new_page(viewport={"width":width,"height":870})
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.set_default_timeout(7000)
        page.goto(url)
        for key,value in {"idade":"30","altura":"175","peso":"95"}.items():
            page.fill("#"+key,value)
        page.select_option("#sexo","M")
        page.select_option("#saude0","nao")
        page.check("#guardar")
        page.click("#aplicar")
        page.click("#btDiario")
        def click(name,area="#diario"):
            page.locator(area).get_by_role("button",name=name,exact=True).first.click()
        def add():
            click("＋ Alimento")
            click("Registrar","#box82")
        add()
        click("Excluir")
        click("Cancelar","#box82")
        assert page.locator("#refs82 .linha82").count()==1
        click("Excluir")
        click("Excluir alimento","#box82")
        assert page.locator("#refs82 .linha82").count()==0
        add()
        for _ in range(3):
            click("Remover")
            click("Remover refeição","#box82")
        page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
        page.reload()
        page.select_option("#saude0","nao")
        page.click("#aplicar")
        page.click("#btDiario")
        assert page.locator("#refs82 .card82").count()==0
        page.click("#btFood")
        page.click("#trocasMenu summary")
        click("Aplicar troca","#trocasMenu")
        click("Restaurar cardápio","#trocasMenu")
        assert not errors,errors
        page.goto(url+"RITMO_Build_8.1.html")
        with page.expect_download() as download:
            page.click("#baixar")
        assert download.value.path().read_bytes()==(root/"dist"/"RITMO_Build_8.1.zip").read_bytes()
        print(width,"OK")
        page.close()
    browser.close()
server.shutdown()
