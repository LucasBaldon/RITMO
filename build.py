"""Gera a versão avulsa e a versão web. Requer Python 3.9+."""
import base64
import json
import re
from hashlib import sha256
from pathlib import Path
from shutil import copyfile

VERSION = "2026.12.30.8"
ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
OUT.mkdir(exist_ok=True)
MODULES = ("dados imagens interface treino historico execucao seguranca "
           "alimentacao backup persistencia inicio").split()


def read(name):
    return (ROOT / "src" / name).read_text(encoding="utf-8")


def write(name, text):
    (OUT / name).write_bytes(text.encode("utf-8"))


def replace_once(text, marker, replacement):
    if text.count(marker) != 1:
        raise ValueError(f"Marcador ausente ou repetido {marker}")
    return text.replace(marker, replacement)


layout = replace_once(read("layout.html").replace("{{VERSAO}}", VERSION), "/* ESTILOS */", read("estilos.css"))
code = "\n".join(f"// {m}.js\n{read(m+'.js')}" for m in MODULES)
if "</script" in code.lower():
    raise ValueError("Fechamento de script indevido")
end = "\n</script></html>\n"
local = re.sub('<link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>', '', layout)
local = replace_once(local, "connect-src 'self'", "connect-src 'none'")
write("Ritmo_Local.html", local + "<script>\n" + code + end)

# O pacote instalável evita transferir a mídia em Base64 no HTML.
media = OUT / "media"
media.mkdir(exist_ok=True)
files = ["index.html", "app.webmanifest", "192.png", "512.png"]


def extract(match):
    raw = base64.b64decode(match[1], validate=True)
    if raw[8:12] != b"WEBP":
        raise ValueError("Ilustração inválida")
    name = "media/" + sha256(raw).hexdigest()[:24] + ".webp"
    if name not in files:
        files.append(name)
        (OUT / name).write_bytes(raw)
    return "./" + name


web, count = re.subn(r"data:image/webp;base64,([a-zA-Z0-9+/=]+)", extract, code)
if count != 110:
    raise ValueError(f"Conferir catálogo, encontradas {count} imagens")
for old in media.glob("*.webp"):
    if old.relative_to(OUT).as_posix() not in files:
        old.unlink()
register = """
if ('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Offline indisponível'));
}"""
web_layout = replace_once(layout, " · local</strong>", "</strong>")
write("index.html", web_layout + "<script>\n" + web + register + end)
for name in files[1:4]:
    copyfile(ROOT / 'assets' / name, OUT / name)
worker = (ROOT / "assets/sw.js").read_text(encoding="utf-8")
worker = replace_once(worker, "/* FILES */", json.dumps(files))
digest = sha256(worker.encode())
for name in files:
    digest.update((OUT / name).read_bytes())
write("sw.js", replace_once(worker, "CACHE_VERSION", digest.hexdigest()[:16]))
