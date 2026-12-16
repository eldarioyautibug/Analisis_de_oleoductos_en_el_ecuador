from pathlib import Path
import shutil

base = Path(__file__).parent
leer = lambda n: (base / n).read_text(encoding="utf-8-sig")
html, js, css = leer("index.html"), leer("script.js"), leer("estilos.css")

def card(titulo, objetivo, entradas, modelos, hallazgo):
    return f'''      <article class="ml-card rv">
        <h4>{titulo}</h4>
        <p>{objetivo}</p>
        <dl><dt>Variables de entrada</dt><dd>{entradas}</dd>
        <dt>Modelos comparados</dt><dd>{modelos}</dd></dl>
        <p class="ml-nota">{hallazgo}</p>
      </article>
'''

REG = "Regresión lineal, Ridge, árbol de decisión, bosque aleatorio y Gradient Boosting."
libros = sorted(base.glob("modelos_machine_learning_oleoductos*.ipynb"))
boton = f'<a class="btn" href="{libros[0].name}" download>Descargar notebook</a>' if libros else ""

seccion = f'''<section class="view ml" id="ml" hidden>
  <div class="ml-in">
    <h2 class="titulo rv">Machine Learning</h2>
    <p class="lead rv">Modelos entrenados con los 10 000 registros simulados de SOTE y OCP. El 80 % se usa para entrenar y el 20 % para probar.</p>
    <h3 class="rv">Modelos de regresión</h3>
    <div class="ml-grid">
{card("Consumo energético", "Predice el consumo estimado en kWh.", "Distancia del tramo, caudal, presión y temperatura.", REG, "Se compara cada modelo con el promedio y con la regresión lineal. Métricas: R², RMSE y MAE.")}{card("Pérdida en barriles", "Predice los barriles perdidos.", "Volumen transportado, porcentaje de pérdida, caudal y horas de operación.", REG, "La pérdida es una multiplicación (volumen × porcentaje): al añadir ese producto, el modelo lineal puede captarla.")}    </div>
    <h3 class="rv">Modelos de clasificación</h3>
    <div class="ml-grid">
{card("Tramo del oleoducto", "Identifica a cuál de los 8 tramos pertenece un registro.", "Caudal, presión, temperatura, gravedad API y consumo energético.", "Regresión logística, KNN, árbol de decisión y bosque aleatorio, entre otros.", "No se usa la distancia porque revelaría el tramo (fuga de datos).")}{card("Estado de operación", "Clasifica un registro como Operativo o Intermitente.", "Horas de interrupción, pérdida, caudal, presión, temperatura y consumo.", "Regresión logística y árbol de decisión, entre otros.", "Solo cerca del 10 % es Intermitente, por eso se evalúan sensibilidad, precisión, F1 y AUC.")}    </div>
    <p class="ml-pie">{boton}</p>
  </div>
</section>
'''

estilos = '''
/* Machine Learning */
.ml{position:relative;z-index:1;min-height:100vh;padding:5rem clamp(1rem,4vw,3rem)}
.ml-in{max-width:1100px;margin:0 auto}
.ml-in h3{margin:2.5rem 0 1rem;font-size:1.3rem;color:#ffd08a}
.ml-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:1.5rem}
.ml-card{padding:1.75rem;border-radius:20px;background:rgba(255,255,255,.045);border:1px solid rgba(255,157,46,.18);line-height:1.6}
.ml-card h4{margin:0 0 .5rem;font-size:1.1rem}
.ml-card dt{margin-top:1rem;font-weight:700;color:#ff9d2e}
.ml-card dd{margin:0;color:var(--mut)}
.ml-nota{margin-top:1rem;padding-top:1rem;border-top:1px solid rgba(255,157,46,.18)}
.ml-pie{margin-top:2.5rem;text-align:center}
'''

marca = '<section class="view obra" id="construccion"'
if 'id="ml"' not in html:
    if marca not in html or "const views = {" not in js:
        raise SystemExit("No encontré los puntos de inserción en index.html o script.js")
    html = html.replace(marca, seccion + "\n" + marca, 1)
if "ml: 1" not in js:
    js = js.replace("const views = {", "const views = { ml: 1,", 1)
if "/* Machine Learning */" not in css:
    css += estilos

for nombre, texto in (("index.html", html), ("script.js", js), ("estilos.css", css)):
    shutil.copy(base / nombre, base / (nombre + ".bak"))
    (base / nombre).write_text(texto, encoding="utf-8")
print("Listo: sección Machine Learning agregada." + ("" if libros else " (No encontré el notebook: sin botón de descarga)"))
