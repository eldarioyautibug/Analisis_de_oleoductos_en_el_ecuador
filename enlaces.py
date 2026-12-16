from pathlib import Path
import shutil

ruta = Path(__file__).parent / "index.html"
html = ruta.read_text(encoding="utf-8-sig")
COLAB = "https://colab.research.google.com/drive/1PtwNiR5DZ37pqsN-1E_xEWEmrbj0soMp?usp=sharing"
MODELOS = {
    "Consumo energético": ("c007", "regresión"),
    "Pérdida en barriles": ("c013", "regresión"),
    "Tramo del oleoducto": ("c018", "clasificación"),
    "Estado de operación": ("c024", "clasificación"),
}
ini = html.find('id="ml"')
if ini < 0:
    raise SystemExit("Primero ejecuta: python ml.py")

shutil.copy(ruta, ruta.with_name("index.html.bak"))
for titulo, (celda, tipo) in MODELOS.items():
    url = f"{COLAB}#scrollTo={celda}"
    if url in html:
        continue
    pos = html.find(f"<h4>{titulo}</h4>", ini)
    fin = html.find("</article>", pos)
    if pos < 0 or fin < 0:
        print("No encontré la tarjeta:", titulo)
        continue
    enlace = f'  <a class="btn" href="{url}" target="_blank" rel="noopener">Ver modelo de {tipo}</a>\n      '
    html = html[:fin] + enlace + html[fin:]
ruta.write_text(html, encoding="utf-8")
print("Listo: enlaces agregados.")
