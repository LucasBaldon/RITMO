"""Executa os testes em uma origem temporária sem acesso aos perfis reais."""
import argparse
import functools
import http.server
import pathlib
import re
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--legado", type=pathlib.Path, action="append", default=[])
args = parser.parse_args()


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def montar(nome, origem=None):
    app = (origem or ROOT / "dist/Ritmo_Local.html").read_text(encoding="utf8")
    js = (ROOT / "tests" / f"{nome}.js").read_text(encoding="utf8")
    (tmp / f"{nome}.html").write_text(app+f"<script>{js}</script>",encoding="utf8")


def conferir(page, path, marca):
    erros = []
    page.on("pageerror", lambda err: erros.append(str(err)))
    with page.expect_console_message(predicate=lambda m:m.text.startswith((marca,"FALHA")),timeout=60000) as evento:
        page.goto(base+path)
    texto=evento.value.text
    print(path,texto,flush=True)
    assert texto.startswith(marca) and not erros,(texto,erros)


def fases(nome,marcas,largura=390):
    ctx = browser.new_context(viewport=dict(width=largura,height=900),locale="en-US")
    for etapa,marca in enumerate(marcas,1):
        page=ctx.new_page()
        conferir(page,f"{nome}.html?{etapa}",marca)
        if nome=="casos" and etapa==4:
            pdf=page.pdf(format="A4",prefer_css_page_size=True)
            assert len(re.findall(rb"/Type\s*/Page\b",pdf))==1
            assert page.locator("#papel tr").count()>1
        page.close()
    ctx.close()


with tempfile.TemporaryDirectory() as pasta, sync_playwright() as pw:
    tmp=pathlib.Path(pasta)
    shutil.copytree(ROOT/"dist",tmp/"app")
    for nome in ["lancamento","seguranca","revisao","casos","regressao","matriz","nutricao","abas","arquivo","desempenho"]:
        montar(nome)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=pasta))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    browser=pw.chromium.launch()
    for largura in [320,390,1440]:
        fases("lancamento",["LANCAMENTO OK"],largura)
        fases("seguranca",["SEGURANCA OK"],largura)
        fases("revisao",["REVISAO OK"],largura)
        fases("nutricao",["NUTRI OK"],largura)
        fases("casos",["ROTACAO OK","REABERTURA OK","FIM OK","BACKUP OK"],largura)
        fases("regressao",["ANTERIOR OK","REGRESSAO OK"],largura)
    fases("matriz",["MATRIZ 19800 erros 0"])
    fases("desempenho",["INDICES OK"])
    fases("arquivo",["ARQUIVO OK"])
    ctx=browser.new_context()
    a=ctx.new_page()
    with a.expect_console_message(predicate=lambda m:m.text.startswith(("ABAS OK","FALHA"))) as log:
        a.goto(base+"abas.html?a")
        conferir(ctx.new_page(),"abas.html?b","SEGUNDA OK")
    assert log.value.text=="ABAS OK"
    ctx.close()
    for legado in args.legado:
        ctx=browser.new_context()
        for phase,origem,marca in [("antiga",legado,"LEGADO OK"),("nova",None,"MIGRACAO OK"),("volta",legado,"RETORNO OK")]:
            montar("migracao",origem)
            conferir(ctx.new_page(),"migracao.html?"+phase,marca)
        ctx.close()
    ctx=browser.new_context()
    page=ctx.new_page()
    page.goto(base+"app/index.html")
    page.evaluate("navigator.serviceWorker.ready")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    ctx.set_offline(True)
    page.goto(base+"app/index.html?offline=4")
    assert page.locator("#aplicar").is_enabled()
    assert page.evaluate("async()=>{const u=await caches.keys();return (await (await caches.open(u[0])).keys()).length}")>=110
    ctx.close()
    browser.close()
    server.shutdown()
