"""Adaptador opcional para PyQt5 e PyQtWebEngine em instalações convencionais.
Execute na raiz com python tests/qt.py. Cada grupo tem um perfil temporário.
"""
import pathlib
import sys
import tempfile
from PyQt5.QtCore import QEventLoop, QTimer, QUrl
from PyQt5.QtWidgets import QApplication
from PyQt5.QtWebEngineWidgets import QWebEnginePage, QWebEngineProfile, QWebEngineView

root = pathlib.Path(__file__).resolve().parents[1]
app = QApplication(sys.argv)
app.setQuitOnLastWindowClosed(False)
html = (root/"dist/Ritmo_Local.html").read_text(encoding="utf8")


class Page(QWebEnginePage):
    def javaScriptConsoleMessage(self, level, message, line, source):
        print(message, flush=True)
        if message.startswith((self.target, "FALHA")):
            self.result = message
            self.loop.quit()


def run(folder, name, width, steps):
    runner = folder / (name+".html")
    code = (root/"tests"/(name+".js")).read_text(encoding="utf8")
    runner.write_text(html+"<script>"+code+"</script>", encoding="utf8")
    profile = QWebEngineProfile(app)
    for index, target in enumerate(steps, 1):
        view = QWebEngineView()
        page = Page(profile, view)
        view.setPage(page)
        view.resize(width,900)
        view.show()
        page.loop = QEventLoop()
        page.target = target
        page.result = ""
        url = QUrl.fromLocalFile(str(runner))
        url.setQuery(str(index))
        timer = QTimer()
        timer.setSingleShot(True)
        timer.timeout.connect(page.loop.quit)
        timer.start(60000)
        view.load(url)
        page.loop.exec_()
        timer.stop()
        assert page.result.startswith(target), (width, name, target, page.result)
        view.close()
        view.deleteLater()
        app.processEvents()
    profile.deleteLater()


with tempfile.TemporaryDirectory() as temp:
    folder = pathlib.Path(temp)
    for w in (320,390,1440):
        run(folder,"lancamento",w,["LANCAMENTO OK"])
        run(folder,"seguranca",w,["SEGURANCA OK"])
        run(folder,"revisao",w,["REVISAO OK"])
        run(folder,"nutricao",w,["NUTRI OK"])
        run(folder,"casos",w,["ROTACAO OK","REABERTURA OK","FIM OK","BACKUP OK"])
        run(folder,"regressao",w,["ANTERIOR OK","REGRESSAO OK"])
    run(folder,"matriz",390,["MATRIZ 19800 erros 0"])
    run(folder,"arquivo",390,["ARQUIVO OK"])
    run(folder,"desempenho",390,["INDICES OK"])
