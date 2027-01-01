"""Valida o conteúdo das duas distribuições e das mídias."""
from hashlib import sha256
from pathlib import Path
import re
import subprocess
import zipfile
import io

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
for name in ("192.png", "512.png", "app.webmanifest"):
    assert (root/"assets"/name).read_bytes() == (dist/name).read_bytes(), name
assert (dist/"index.html").read_bytes()==(dist/"RITMO_8.1.html").read_bytes()
assert "RITMO_8.1.html" in (dist/"sw.js").read_text()
for name in ("index.html", "Ritmo_Local.html"):
    page = (dist/name).read_text(encoding="utf8")
    assert "Build 8.1" in page and "ritmo.portfolio.v2" in page
    assert "ritmo.teste82" not in page and "Compras para um dia" not in page
    assert page.count("data:image/webp;base64,") == 138
    script = page.split("<script>")[1].split("</script>")[0]
    subprocess.run(["node","--check"],input=script.encode(),check=True)
    paths = set(re.findall(r"\./media/[0-9a-f]{24}\.mp4",page))
    if name == "index.html":
        assert len(paths) == 69
        for path in paths:
            assert sha256((dist/path).read_bytes()).hexdigest()[:24] == Path(path).stem
    else:
        assert not paths and page.count("data:video/mp4;base64,") == 69
        parts = [(dist/f"RITMO_Build_8.1.part{i}").read_bytes() for i in (1,2)]
        with zipfile.ZipFile(io.BytesIO(b"".join(parts))) as z:
            assert z.read(name) == page.encode()
print("Integridade OK")
