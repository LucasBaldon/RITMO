"""Validação estática e recompilação em um diretório temporário."""
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]


class Estrutura(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if "id" in props:
            assert props["id"] not in self.ids, props["id"]
            self.ids.add(props["id"])
        assert not (tag == "script" and "src" in props)


def resumo(pasta):
    return {x.relative_to(pasta): sha256(x.read_bytes()).hexdigest()
            for x in pasta.rglob("*") if x.is_file()}


with tempfile.TemporaryDirectory() as d:
    tmp = Path(d)
    for folder in ["src", "assets"]:
        shutil.copytree(root / folder, tmp / folder)
    shutil.copyfile(root / "build.py", tmp / "build.py")
    subprocess.run([sys.executable, str(tmp/"build.py")], check=True)
    assert resumo(root/"dist") == resumo(tmp/"dist")
for source in [*root.glob("src/*.js"), *root.glob("tests/*.js"), *root.glob("tests/*.cjs"), root/"dist/sw.js"]:
    subprocess.run(["node", "--check", str(source)], check=True)
for name in ["Ritmo_Local.html", "index.html"]:
    page = (root/"dist"/name).read_text(encoding="utf8")
    parser = Estrutura()
    parser.feed(page)
    assert "aplicar" in parser.ids
    assert "{{VERSAO}}" not in page
    versions=re.findall(r"Build (\d+\.\d+\.\d+\.\d+)",page)
    assert len(versions)==2 and versions[0]==versions[1]
    script=page.split("<script>",1)[1].split("</script>",1)[0]
    subprocess.run(["node","--check"],input=script.encode(),check=True)
    if name=="Ritmo_Local.html":
        assert not re.search(r'<link[^>]+href=', page)
        assert "connect-src 'none'" in page
    refs = re.findall(r'\./media/[a-z0-9]+\.webp', page)
    if name == "index.html":
        assert len(refs) == 110
        assert all((root/"dist"/url).is_file() for url in refs)
    else:
        assert not refs and page.count("data:image/webp;base64,") == 110
    print(name, len(parser.ids), "IDs únicos", len(page.encode()), "bytes")
print("Integridade OK",len(resumo(root/"dist")),"arquivos")
