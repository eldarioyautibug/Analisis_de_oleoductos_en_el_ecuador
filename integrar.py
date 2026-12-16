from pathlib import Path
import shutil

base = Path(__file__).parent
leer = lambda n: (base / n).read_text(encoding="utf-8-sig")

html, js, css = leer("index.html"), leer("script.js"), leer("estilos.css")
seccion = """<section class="view herr" id="herramientas" hidden>
  <div class="herr-in">
    <h2 class="titulo rv">Herramientas utilizadas</h2>
    <div class="herr-grid">
      <article class="herr-card rv" style="--d:0ms">
        <span class="herr-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 17V7h4a3 3 0 010 6H9m4 0l3 4"/></svg></span>
        <h3>R Studio</h3>
        <p>Cálculo estadístico, modelos de probabilidad y reportes publicados en RPubs.</p>
        <span class="herr-tag">Estadística</span>
      </article>
      <article class="herr-card rv" style="--d:90ms">
        <span class="herr-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg></span>
        <h3>Visual Studio Code</h3>
        <p>Editor para escribir el HTML, CSS y JavaScript del sitio.</p>
        <span class="herr-tag">Desarrollo web</span>
      </article>
      <article class="herr-card rv" style="--d:180ms">
        <span class="herr-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10M18 9c0 5-6 4-11 8"/></svg></span>
        <h3>GitHub</h3>
        <p>Repositorio para guardar el código y controlar sus versiones.</p>
        <span class="herr-tag">Control de versiones</span>
      </article>
      <article class="herr-card rv" style="--d:270ms">
        <span class="herr-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/></svg></span>
        <h3>QGIS</h3>
        <p>Sistema de información geográfica para crear el mapa de ubicación y el mapa web.</p>
        <span class="herr-tag">Cartografía</span>
      </article>
      <article class="herr-card rv" style="--d:360ms">
        <span class="herr-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a4 4 0 010-8 6 6 0 0111.5 1.5A3.5 3.5 0 0117 18zM10 12l-2 2 2 2M14 12l2 2-2 2"/></svg></span>
        <h3>Google Colab</h3>
        <p>Cuadernos de Python en la nube para procesar datos y entrenar modelos.</p>
        <span class="herr-tag">Machine Learning</span>
      </article>
    </div>
  </div>
</section>
"""
estilos = """/* Herramientas utilizadas */
.herr{position:relative;z-index:1;min-height:100vh;padding:5rem clamp(1rem,4vw,3rem)}
.herr-in{max-width:1100px;margin:0 auto;text-align:center}
.herr-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:1.5rem;margin-top:2.5rem}
.herr-card{flex:1 1 260px;max-width:340px;display:flex;flex-direction:column;align-items:center;
  padding:2rem 1.5rem;border-radius:20px;background:rgba(255,255,255,.045);
  border:1px solid rgba(255,157,46,.14)}
.herr-card:hover{border-color:rgba(255,157,46,.55)}
.herr-ico{display:grid;place-items:center;width:80px;height:80px;border-radius:18px;background:rgba(255,157,46,.1)}
.herr-ico svg{width:44px;height:44px;fill:none;stroke:#ff9d2e;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.herr-card h3{margin:1.25rem 0 .75rem;font-size:1.1rem}
.herr-card p{margin:0 0 1.25rem;color:var(--mut);line-height:1.6}
.herr-tag{margin-top:auto;padding:.35rem 1rem;border-radius:99px;font-size:.85rem;
  color:#ffd08a;border:1px solid rgba(255,208,138,.3);background:rgba(255,157,46,.08)}
"""
marca = '<section class="view obra" id="construccion"'

if 'id="herramientas"' not in html:
    if marca not in html:
        raise SystemExit("No encontré la sección de construcción en index.html")
    html = html.replace(marca, seccion + "\n" + marca, 1)

if "herramientas: 1" not in js:
    if "const views = {" not in js:
        raise SystemExit("No encontré 'const views' en script.js")
    js = js.replace("const views = {", "const views = { herramientas: 1,", 1)

if "/* Herramientas utilizadas */" not in css:
    css += "\n" + estilos

for nombre, texto in (("index.html", html), ("script.js", js), ("estilos.css", css)):
    copia = base / (nombre + ".bak")
    if not copia.exists():
        shutil.copy(base / nombre, copia)
    (base / nombre).write_text(texto, encoding="utf-8")

print("Listo: index.html, script.js y estilos.css actualizados.")
