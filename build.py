"""Compila a versão para Pages e o HTML offline com Python 3.9+."""
import base64
import hashlib
import json
from pathlib import Path
import re
import shutil
import zipfile

VERSION = "8.1"
ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
MODULES = """dados imagens interface perfil impressao diario detalhes sessao treino
historico execucao seguranca porcoes alimentacao backup persistencia semana trocasMenu
treinador painel equilibrio inicio instalacao baixar""".split()


def read(path):
    return (ROOT / path).read_text(encoding="utf8")


def write(path, data):
    (OUT / path).write_bytes(data.encode("utf8"))


def embed(match):
    path = ROOT / match[1]
    raw = path.read_bytes()
    if path.stem != hashlib.sha256(raw).hexdigest()[:24] or raw[4:8] != b"ftyp":
        raise ValueError(path)
    shutil.copyfile(path, OUT / match[1])
    return "data:video/mp4;base64," + base64.b64encode(raw).decode("ascii")


def build():
    (OUT / "media").mkdir(parents=True, exist_ok=True)
    apk = ROOT / "assets/RITMO_Android_Previa.apk"
    shutil.copyfile(apk,OUT/apk.name)
    layout = read("src/layout.html").replace("{{PESO_APK}}",("%.2f"%(apk.stat().st_size/1e6)).replace(".",",")).replace("{{VERSAO}}", VERSION)
    layout = layout.replace("/* ESTILOS */", read("src/estilos.css"))
    js = "".join("// " + m + ".js\n" + read("src/" + m + ".js") + "\n" for m in MODULES)
    if "</script" in js.lower():
        raise ValueError("Fechamento de script em módulo")
    page = layout + "<script>\n" + js + "</script></html>\n"
    local, count = re.subn(r"\./(media/[a-f0-9]{24}\.mp4)", embed, page)
    if count != 69 or local.count("data:image/webp;base64,") != 138:
        raise ValueError("Catálogo incompleto")
    local=local.replace("{{APK_LOCAL}}",base64.b64encode(apk.read_bytes()).decode("ascii"))
    page=page.replace("{{APK_LOCAL}}","")
    write("Ritmo_Local.html", local)
    links = '<link rel="manifest" href="app.webmanifest"><link rel="icon" href="192.png"><link rel="apple-touch-icon" href="192.png">'
    web = page.replace("<title>", links + "<title>").replace("connect-src 'none'", "connect-src 'self'")
    write("index.html", web.replace(" · local</strong>", "</strong>"))
    shutil.copyfile(OUT / "index.html", OUT / f"RITMO_{VERSION}.html")
    files = ["index.html", "app.webmanifest", "192.png", "512.png"]
    for name in files[1:]:
        shutil.copyfile(ROOT / "assets" / name, OUT / name)
    worker = read("assets/sw.js").replace("ALIAS_BUILD",f"RITMO_{VERSION}.html").replace("/* FILES */", json.dumps(files))
    digest = hashlib.sha256(worker.encode())
    for name in files:
        digest.update((OUT / name).read_bytes())
    write("sw.js", worker.replace("CACHE_VERSION", digest.hexdigest()[:16]))
    with zipfile.ZipFile(OUT / f"RITMO_Build_{VERSION}.zip", "w") as archive:
        for name, data in [("Ritmo_Local.html",local),("CREDITOS.md",read("CREDITOS.md"))]:
            archive.writestr(zipfile.ZipInfo(name),data.encode(),compress_type=zipfile.ZIP_DEFLATED)



    # Fim da geração. O pacote distribuído pela página mantém o ZIP original.
    data = (OUT / f"RITMO_Build_{VERSION}.zip").read_bytes()
    pivot = (len(data) + 5999) // 6000 * 3000
    for i, part in enumerate((data[:pivot], data[pivot:]), 1):
        (OUT / f"RITMO_Build_{VERSION}.part{i}").write_bytes(part)
    page = read("assets/download.html").replace("{{VERSAO}}", VERSION)
    write(f"RITMO_Build_{VERSION}.html", page.replace("{{TAMANHO}}",("%.2f"%(len(data)/1e6)).replace(".",",")).replace("{{SHA256}}", hashlib.sha256(data).hexdigest()))

if __name__ == "__main__":
    build()
