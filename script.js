(() => {
  const $ = s => document.querySelector(s);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const VARS = [
    ['ID_registro','ID_Registro','id_registro','Código identificador único asignado a cada registro diario de operación de un tramo de oleoducto.','cual','Nominal','D={x/x es un código alfanumérico único ∧ x ∈ EC-PIPE-#####}','R={x/x ∈ Hoja de datos[ID_registro]} (10 000 registros)','Registro administrativo de la base','—','Nominal',false,'Únicamente permite identificar cada registro de forma individual, no aporta información estadística por sí sola.'],
    ['Fecha','Fecha','fecha','Día calendario al que corresponde el registro de operación.','cuan','Discreta','D={x/x ∈ Fechas ∧ 2015-01-01 ≤ x ≤ 2025-12-31}','R={x/x ∈ D ∧ 2015-01-01 ≤ x ≤ 2025-12-28}','Registro cronológico de la base','Día (AAAA-MM-DD)','Intervalo',true,'Permite analizar la evolución temporal del transporte de crudo entre 2015 y 2025.'],
    ['Oleoducto','Oleoducto','oleoducto','Sistema de oleoducto al que pertenece el registro: SOTE (Sistema de Oleoducto Transecuatoriano) u OCP (Oleoducto de Crudos Pesados).','cual','Nominal','D={SOTE, OCP}','R=D','Registro administrativo de la base','—','Nominal',true,'Permite comparar el comportamiento de los dos sistemas de transporte, eje central del estudio.'],
    ['Tramo','Tramo','tramo','Segmento del oleoducto, delimitado por dos estaciones, en el que se registra la operación.','cual','Nominal','D={x/x ∈ Tramos de los oleoductos SOTE y OCP}','R={x/x ∈ Hoja de datos[Tramo]} (8 tramos)','Registro administrativo de la base','—','Nominal',true,'Permite analizar la operación por segmento y definir los estratos del muestreo.'],
    ['Distancia_tramo_km','Distancia_Tramo','distancia_tramo','Longitud del tramo de oleoducto en el que se registra la operación.','cuan','Continua','D={x/x ∈ ℝ ∧ x &gt; 0}','R={x/x ∈ D ∧ 55 ≤ x ≤ 220}','Catálogo de tramos (dato simulado)','Kilómetros (km)','Razón',true,'Permite relacionar la longitud del tramo con el consumo energético, las pérdidas y las condiciones de operación. Toma solo 8 valores, uno por tramo.'],
    ['Caudal_barriles_dia','Caudal_Diario','caudal_diario','Volumen de crudo que circula por el tramo en un día de operación continua (24 h).','cuan','Continua','D={x/x ∈ ℝ ∧ x ≥ 0}','R={x/x ∈ D ∧ 88 713.69 ≤ x ≤ 492 006.12}','Medidor de flujo (dato simulado)','Barriles por día (bbl/día)','Razón',true,'Variable central del estudio: permite estimar el volumen transportado y comparar la capacidad de cada tramo.'],
    ['Presion_operacion_psi','Presión_Operación','presion_operacion','Presión a la que opera el tramo durante el día.','cuan','Continua','D={x/x ∈ ℝ ∧ x ≥ 0}','R={x/x ∈ D ∧ 472.72 ≤ x ≤ 1 436.09}','Transmisor de presión (dato simulado)','Libras por pulgada cuadrada (psi)','Razón',true,'Condición de operación clave para evaluar el esfuerzo del sistema y su relación con las pérdidas y el consumo energético.'],
    ['Temperatura_C','Temperatura','temperatura','Temperatura del crudo durante el transporte en el tramo.','cuan','Continua','D={x/x ∈ ℝ ∧ x &gt; -273.15}','R={x/x ∈ D ∧ 17.98 ≤ x ≤ 54.91}','Sensor de temperatura (dato simulado)','Grados Celsius (°C)','Intervalo',true,'Afecta la viscosidad del crudo y, con ello, la presión y la energía requeridas para bombearlo.'],
    ['Volumen_transportado_barriles','Volumen_Transportado','volumen_transportado','Volumen de crudo transportado en el día, calculado como caudal × horas de operación / 24.','cuan','Continua','D={x/x ∈ ℝ ∧ x ≥ 0}','R={x/x ∈ D ∧ 87 999.44 ≤ x ≤ 481 882.17}','Cálculo a partir de caudal y horas de operación (dato simulado)','Barriles (bbl)','Razón',true,'Mide la cantidad de crudo movida por cada tramo; al derivarse del caudal, se espera una fuerte relación entre ambos.'],
    ['Horas_operacion_dia','Horas_Operación','horas_operacion','Horas del día en las que el tramo estuvo operando.','cuan','Continua','D={x/x ∈ ℝ ∧ 0 ≤ x ≤ 24}','R={x/x ∈ D ∧ 16.61 ≤ x ≤ 24.00}','Registro de operación (dato simulado)','Horas (h)','Razón',true,'Permite medir la disponibilidad del tramo y su efecto sobre el volumen transportado.'],
    ['Horas_interrupcion_dia','Horas_Interrupción','horas_interrupcion','Horas del día en las que el tramo estuvo detenido o interrumpido.','cuan','Continua','D={x/x ∈ ℝ ∧ 0 ≤ x ≤ 24}','R={x/x ∈ D ∧ 0.00 ≤ x ≤ 7.39}','Registro de operación (dato simulado)','Horas (h)','Razón',true,'Permite identificar interrupciones y analizar su relación con el mantenimiento y la eficiencia.'],
    ['Consumo_energetico_estimado_kWh','Consumo_Energético','consumo_energetico','Energía eléctrica estimada que consume el tramo en el día para bombear el crudo.','cuan','Continua','D={x/x ∈ ℝ ∧ x ≥ 0}','R={x/x ∈ D ∧ 49.19 ≤ x ≤ 1 179.47}','Medidor de energía (dato simulado)','Kilovatios hora (kWh)','Razón',true,'Permite evaluar la eficiencia energética del transporte y compararla entre tramos y oleoductos.'],
    ['Perdida_estimada_pct','Pérdida_Porcentaje','perdida_porcentaje','Porcentaje estimado del volumen transportado que se pierde en el tramo.','cuan','Continua','D={x/x ∈ ℝ ∧ 0 ≤ x ≤ 100}','R={x/x ∈ D ∧ 0.005 ≤ x ≤ 0.2095}','Balance de volúmenes (dato simulado)','Porcentaje (%)','Razón',true,'Permite comparar el nivel de pérdidas entre tramos independientemente del volumen movido.'],
    ['Perdida_estimada_barriles','Pérdida_Barriles','perdida_barriles','Volumen estimado de crudo perdido en el día, calculado como volumen transportado × porcentaje de pérdida / 100.','cuan','Continua','D={x/x ∈ ℝ ∧ x ≥ 0}','R={x/x ∈ D ∧ 5.55 ≤ x ≤ 754.08}','Cálculo a partir del volumen y el porcentaje de pérdida (dato simulado)','Barriles (bbl)','Razón',true,'Cuantifica el impacto de las pérdidas en barriles; al ser derivada, depende del volumen y del porcentaje de pérdida.'],
    ['Volumen_entregado_estimado_barriles','Volumen_Entregado','volumen_entregado','Volumen estimado de crudo que llega al destino, calculado como volumen transportado − pérdida estimada.','cuan','Continua','D={x/x ∈ ℝ ∧ x ≥ 0}','R={x/x ∈ D ∧ 87 926.92 ≤ x ≤ 481 511.29}','Cálculo a partir del volumen y las pérdidas (dato simulado)','Barriles (bbl)','Razón',true,'Representa el resultado útil del transporte y permite estimar la eficiencia de entrega.'],
    ['Gravedad_API_crudo','Gravedad_API','gravedad_api','Medida de la densidad del crudo transportado respecto del agua; a menor valor, más pesado es el crudo.','cuan','Continua','D={x/x ∈ ℝ ∧ x &gt; 0}','R={x/x ∈ D ∧ 11.22 ≤ x ≤ 33.54}','Densímetro (dato simulado)','Grados API (°API)','Intervalo',true,'Permite diferenciar crudos livianos y pesados y analizar su efecto en la presión y el consumo energético.'],
    ['Mantenimiento','Tipo_Mantenimiento','tipo_mantenimiento','Tipo de mantenimiento realizado en el tramo durante el día, ordenado según el grado de intervención: sin mantenimiento, preventivo (planificado) y correctivo (por falla).','cual','Ordinal','D={No &lt; Preventivo &lt; Correctivo}','R=D','Registro de mantenimiento (dato simulado)','—','Ordinal',true,'Permite relacionar las intervenciones de mantenimiento con las interrupciones y la eficiencia. Se ordena de menor a mayor intervención (No &lt; Preventivo &lt; Correctivo).'],
    ['Incidentes_reportados_simulados','Incidentes','incidentes','Número de incidentes reportados en el tramo durante el día.','cuan','Discreta','D={x/x ∈ ℕ ∧ x ≥ 0}','R={x/x ∈ D ∧ 0 ≤ x ≤ 2}','Registro de incidentes (dato simulado)','Incidentes por registro','Razón',true,'Permite analizar la frecuencia de incidentes y su relación con la presión, la temperatura y el mantenimiento.'],
    ['Eficiencia_operativa_estimada_pct','Eficiencia_Operativa','eficiencia_operativa','Indicador no oficial de eficiencia que considera las horas de operación y las pérdidas.','cuan','Continua','D={x/x ∈ ℝ ∧ 0 ≤ x ≤ 100}','R={x/x ∈ D ∧ 69.09 ≤ x ≤ 100.00}','Cálculo a partir de horas de operación y pérdidas (dato simulado)','Porcentaje (%)','Razón',true,'Resume el desempeño de cada tramo en una sola medida y sirve como variable respuesta en modelos de regresión.'],
    ['Estado_operacion','Estado_Operación','estado_operacion','Condición general de funcionamiento del tramo en el día.','cual','Nominal','D={Operativo, Intermitente}','R=D','Registro de operación (dato simulado)','—','Nominal',true,'Permite comparar la proporción de días con operación normal frente a intermitente.'],
    ['Clase_Gravedad_API','Clase_API','clase_api','Clase del crudo según su gravedad API: Pesado (menos de 22,3 °API), Mediano (de 22,3 a menos de 31,1 °API) y Liviano (31,1 °API o más). Variable derivada de Gravedad_API_crudo.','cual','Ordinal','D={Pesado &lt; Mediano &lt; Liviano}','R=D','Cálculo a partir de Gravedad_API_crudo (dato simulado)','—','Ordinal',true,'Agrupa la gravedad API en clases de uso común en la industria, lo que permite comparar crudos pesados, medianos y livianos y su efecto en la presión y el consumo energético.']
  ];

  const lista = $('#tv-list');
  if (lista) {
    const campo = (k, v, extra = '') => `<div class="${extra}"><dt>${k}</dt><dd${extra.includes('mm') ? ' class="mm"' : ''}>${v}</dd></div>`;
    lista.innerHTML = VARS.map(v => {
      const [o, c, r, d, t, sub, dom, rg, ins, uni, esc, st, j] = v;
      const tipo = t === 'cual' ? 'Cualitativa' : 'Cuantitativa';
      return `<details class="vr" data-t="${t}">
        <summary><span class="vr-n">${c.replace(/_/g, ' ')}</span><span><span class="chip ${t}">${tipo}</span></span><span class="vr-u">${uni}</span></summary>
        <div class="vr-b"><dl class="vr-d">
          ${campo('Descripción', d, 'full')}
          ${campo('Nombre original', o)}
          ${campo('Nombre en R', r)}
          ${campo('Subtipo', sub)}
          ${campo('Escala de medición', esc)}
          ${campo('Instrumento de medida', ins)}
          ${campo('Variable estadística', `<span class="chip ${st ? 'si' : 'no'}">${st ? 'True' : 'False'}</span>`)}
          ${campo('Dominio', dom, 'mm')}
          ${campo('Rango', rg, 'mm')}
          ${campo('Justificación', j, 'full')}
        </dl></div>
      </details>`;
    }).join('');

    const filas = [...lista.querySelectorAll('.vr')];
    const textos = filas.map(f => norm(f.textContent));
    const q = $('#tv-q'), out = $('#tv-n'), vacio = $('#tv-vacio'), tog = $('#tv-toggle');
    const btns = [...document.querySelectorAll('[data-tv]')];
    let tipo = 'todas', abiertas = false;

    const visibles = () => filas.filter(f => !f.hidden);
    function filtrar() {
      const t = norm(q.value.trim());
      let n = 0;
      filas.forEach((f, i) => {
        const ok = (tipo === 'todas' || f.dataset.t === tipo) && (!t || textos[i].includes(t));
        f.hidden = !ok; if (ok) n++;
      });
      out.textContent = n + (n === 1 ? ' variable' : ' variables');
      vacio.hidden = n > 0;
    }
    q.addEventListener('input', filtrar);
    btns.forEach(b => b.addEventListener('click', () => {
      tipo = b.dataset.tv;
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      filtrar();
    }));
    tog.addEventListener('click', () => {
      abiertas = !abiertas;
      visibles().forEach(f => (f.open = abiertas));
      tog.textContent = abiertas ? 'Cerrar todas' : 'Abrir todas';
    });
  }

  const IC = {
    oleoducto: '<path d="M3 9h18M3 15h18M7 6v12M17 6v12"/>',
    estado: '<path d="M12 3v8M6.3 6.3a8 8 0 1011.4 0"/>',
    tramo: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M7.5 16.5l9-9"/>',
    mant: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    api: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
    anio: '<path d="M4 7h16v13H4zM4 11h16M8 3v4M16 3v4"/>',
    inc: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
    dist: '<path d="M3 12h18M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
    caudal: '<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>',
    presion: '<path d="M4 17a8 8 0 1116 0M12 17l4-5"/>',
    temp: '<path d="M10 14V5a2 2 0 114 0v9a4 4 0 11-4 0z"/>',
    vol: '<path d="M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>',
    hop: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    hint: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    cons: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    perp: '<path d="M18 6L6 18"/><circle cx="7.5" cy="7.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/>',
    perb: '<path d="M12 3s5 5.5 5 9.5a5 5 0 01-10 0C7 8.5 12 3 12 3zM9.5 13.5h5"/>',
    ent: '<path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10"/>',
    efi: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>'
  };
  const RP = [
    ['Variable cualitativa', [
      ['Nominal', [['Oleoducto', 1481664, 'oleoducto'], ['Estado de operación', 1481668, 'estado'], ['Tramo', 1481666, 'tramo']]],
      ['Ordinal', [['Mantenimiento', 1481689, 'mant'], ['Clase de gravedad API', 1481690, 'api']]]
    ]],
    ['Variable cuantitativa', [
      ['Discreta', [['Año de registro', 1481683, 'anio'], ['Incidentes', 1481684, 'inc']]],
      ['Continua', [['Distancia del tramo', 1481669, 'dist'], ['Caudal', 1481670, 'caudal'], ['Presión', 1481671, 'presion'], ['Temperatura', 1481672, 'temp'], ['Volumen transportado', 1481673, 'vol'], ['Horas de operación', 1481674, 'hop'], ['Horas de interrupción', 1481675, 'hint'], ['Consumo energético', 1481677, 'cons'], ['Pérdida (%)', 1481678, 'perp'], ['Pérdida estimada (bbl)', 1481679, 'perb'], ['Volumen entregado', 1481680, 'ent'], ['Eficiencia operativa', 1481682, 'efi']]]
    ]]
  ];
  const sec = $('#analisis-variables');
  if (sec) {
    const flecha = '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
    sec.innerHTML = RP.map(([titulo, grupos]) =>
      `<h3 class="vtitulo rv">${titulo}</h3>` +
      grupos.map(([sub, items]) =>
        `<h4 class="vsub rv">${sub}<small>${items.length}</small></h4>
        <div class="vl">${items.map(([n, id, ic], i) =>
          `<a class="vrow rv" style="--d:${(i % 3) * 70}ms" href="https://rpubs.com/anonimo/${id}" target="_blank" rel="noopener" aria-label="${n}: ver en RPubs (pestaña nueva)"><span class="vi"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[ic]}</svg></span>${n}${flecha}</a>`).join('')}</div>`
      ).join('')
    ).join('');
  }
})();

(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ICONS = {
    inicio: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
    introduccion: 'M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z',
    mapa: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
    descriptiva: 'M5 20V10M12 20V4M19 20v-8',
    inferencial: 'M18 5H6l6 7-6 7h12',
    regresion: 'M3 17l6-6 4 4 8-9M15 6h6v6',
    ml: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
    mas: 'M5 12h.01M12 12h.01M19 12h.01'
  };
  const links = $$('[data-route]');
  const views = { /* ml: 1, */ herramientas: 1, inicio: 1, introduccion: 1, descriptiva: 1, inferencial: 1, mapa: 1, nosotros: 1 };
  const side = $('#side'), burger = $('#burger');
  const moreBtn = $('#more-btn'), moreList = $('#more-list');
  const icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  links.forEach(a => { const p = ICONS[a.dataset.route]; if (p) a.insertAdjacentHTML('afterbegin', icon(p)); });
  moreBtn.insertAdjacentHTML('afterbegin', icon(ICONS.mas));

  const setMore = o => { moreList.hidden = !o; moreBtn.setAttribute('aria-expanded', o); };
  const setSide = o => { side.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };

  function route() {
    const id = (location.hash || '#inicio').slice(1);
    const link = links.find(a => a.dataset.route === id);
    const known = id in views;
    $$('.view').forEach(v => (v.hidden = true));
    document.getElementById(known ? id : 'construccion').hidden = false;
    if (!known) $('#c-nombre').textContent = link ? link.textContent.trim() : 'Esta sección';
    links.forEach(a => a.removeAttribute('aria-current'));
    if (link) link.setAttribute('aria-current', 'page');
    moreBtn.classList.toggle('on', !!link && moreList.contains(link));
    if (link && moreList.contains(link)) setMore(true);
    setSide(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    watch();
  }
  window.addEventListener('hashchange', route);
  burger.addEventListener('click', () => setSide(!side.classList.contains('open')));
  moreBtn.addEventListener('click', () => setMore(moreList.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setSide(false); });
  $$('[data-go]').forEach(b => b.addEventListener('click', () =>
    document.getElementById(b.dataset.go).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })));

  const aviso = $('#aviso'), fuentes = $('#fuentes');
  try { if (!sessionStorage.getItem('aviso') && aviso.showModal) aviso.showModal(); } catch (e) {}
  $('#aviso-ok').addEventListener('click', () => { aviso.close(); try { sessionStorage.setItem('aviso', '1'); } catch (e) {} });
  $('#ver-fuentes').addEventListener('click', () => fuentes.showModal());
  $('#fuentes-ok').addEventListener('click', () => fuentes.close());

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    if (e.target.id === 'mapa-box') e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  function watch() { $$('.rv:not(.on), #mapa-box:not(.in)').forEach(el => io.observe(el)); }
  const prog = $('#prog');
  addEventListener('scroll', () => {
    const h = document.documentElement;
    prog.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`;
  }, { passive: true });

  const h1 = $('#titulo');
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = h1.textContent.split(' ').map((w, i) =>
    `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  const hero = $('#hero'), bg = $('#bg');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', e.clientX - r.left + 'px');
    hero.style.setProperty('--my', e.clientY - r.top + 'px');
    if (!reduce) bg.style.transform = `translate(${-((e.clientX - r.left) / r.width - .5) * 36}px,${-((e.clientY - r.top) / r.height - .5) * 24}px)`;
  });

  $$('.tilt, .cc').forEach(c => {
    c.addEventListener('pointermove', e => {
      if (reduce) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(8px)`;
    });
    c.addEventListener('pointerleave', () => (c.style.transform = ''));
  });

  const cv = $('#fx'), c2 = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let CW, CH, dots = [], mx = -999, my = -999, corriendo = false;
  function fit() {
    CW = innerWidth; CH = innerHeight;
    cv.width = CW * dpr; cv.height = CH * dpr; c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(80, Math.round(CW * CH / 20000));
    dots = Array.from({ length: n }, () => ({ x: Math.random() * CW, y: Math.random() * CH, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.5 + .6 }));
  }
  function frame() {
    c2.clearRect(0, 0, CW, CH);
    for (const d of dots) {
      if (!reduce) { d.x += d.vx; d.y += d.vy; if (d.x < 0 || d.x > CW) d.vx *= -1; if (d.y < 0 || d.y > CH) d.vy *= -1; }
    }
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      c2.fillStyle = 'rgba(255,157,46,.55)';
      c2.beginPath(); c2.arc(a.x, a.y, a.r, 0, 6.283); c2.fill();
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) { c2.strokeStyle = `rgba(255,157,46,${(1 - d / 140) * .22})`; c2.beginPath(); c2.moveTo(a.x, a.y); c2.lineTo(b.x, b.y); c2.stroke(); }
      }
      const dm = Math.hypot(a.x - mx, a.y - my);
      if (dm < 190) { c2.strokeStyle = `rgba(255,208,138,${(1 - dm / 190) * .5})`; c2.beginPath(); c2.moveTo(a.x, a.y); c2.lineTo(mx, my); c2.stroke(); }
    }
    if (!reduce && !document.hidden) requestAnimationFrame(frame); else corriendo = false;
  }
  function arrancar() { if (corriendo) return; corriendo = true; frame(); }
  fit(); arrancar();
  addEventListener('resize', () => { fit(); if (reduce) frame(); });
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduce) arrancar(); });

  const K = 110, LON0 = -81.2, LAT0 = 1.7;
  const P = ([lo, la]) => [(lo - LON0) * K, (LAT0 - la) * K];
  const D = a => a.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('');
  const ZP = a => D(a.map(P)) + 'Z';

  const paisLL = [[-78.87,1.45],[-78.4,1.2],[-77.9,.85],[-77.5,.55],[-77,.35],[-76.2,.2],[-75.3,-.1],[-75.3,-.9],[-75.6,-1.6],[-76.4,-2.5],[-77.6,-3],[-78.2,-3.4],[-78.4,-4.1],[-78.7,-4.5],[-79,-4.95],[-79.5,-4.6],[-80.2,-4.4],[-80.45,-4.2],[-80.3,-3.55],[-79.95,-3.3],[-79.85,-2.5],[-80.3,-2.7],[-80.9,-2.2],[-80.85,-1.7],[-80.75,-1],[-80.5,-.4],[-80.05,.05],[-80.05,.55],[-79.8,.95],[-79.2,1.1]];
  const WE = [[-78.9,1.6],[-79,0],[-79.45,-1.5],[-79.6,-3],[-79.8,-5.2]];
  const EE = [[-77.7,1.6],[-77.7,0],[-78,-1.5],[-78.4,-3],[-78.6,-5.2]];
  const costa = [[-81.4,1.7], ...WE, [-81.4,-5.2]];
  const sierra = [...WE, ...[...EE].reverse()];
  const oriente = [...EE, [-74.8,-5.2], [-74.8,1.7]];
  const andes = [[-77.9,.8],[-78.1,-.4],[-78.7,-1.7],[-79,-3],[-79.3,-4.3]].map(P);
  const montes = [[-77.95,.6],[-78.5,-1],[-78.75,-1.8],[-78.9,-2.5],[-79.1,-3.2],[-79.2,-3.9]].map(P);

  const PIPES = {
    sote: {
      t: 'SOTE', s: 'Sistema de Oleoducto Transecuatoriano',
      p: 'Opera desde 1972. Lleva el crudo del Oriente hasta la costa de Esmeraldas, cruzando la cordillera de los Andes.',
      pts: [[-76.9,.08],[-77.35,-.08],[-77.9,-.46],[-78.15,-.4],[-78.5,-.3],[-78.95,-.2],[-79.17,-.25],[-79.45,.2],[-79.66,.97]].map(P),
      alts: [300,700,1900,4060,2800,3600,550,120,5],
      names: ['Lago Agrio','Lumbaqui','Baeza','Papallacta','Quito','Cordillera Occidental','Santo Domingo','Quinindé','Esmeraldas']
    },
    ocp: {
      t: 'OCP', s: 'Oleoducto de Crudos Pesados',
      p: 'Opera desde 2003. Transporta crudo pesado con un trazado propio que también termina en la costa de Esmeraldas.',
      pts: [[-76.9,.1],[-77.5,.02],[-77.95,-.35],[-78.25,-.2],[-78.55,0],[-78.9,.02],[-79.3,.35],[-79.6,.7],[-79.72,.99]].map(P)
    }
  };
  Object.values(PIPES).forEach(p => {
    p.cum = [0];
    for (let i = 1; i < p.pts.length; i++) p.cum.push(p.cum[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1]));
    p.total = p.cum[p.cum.length - 1];
  });
  const posAt = (p, t) => {
    const L = t * p.total; let i = 1;
    while (i < p.cum.length - 1 && p.cum[i] < L) i++;
    const f = (L - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1]);
    return { i, f, x: p.pts[i - 1][0] + (p.pts[i][0] - p.pts[i - 1][0]) * f, y: p.pts[i - 1][1] + (p.pts[i][1] - p.pts[i - 1][1]) * f };
  };

  const EST = [
    ['Lago Agrio', [-76.9,.09], 'Inicio del trazado en el Oriente amazónico, donde se reúne el crudo de la región.', 14, 'start', 4],
    ['Baeza', [-77.9,-.46], 'Comienza el ascenso fuerte hacia la cordillera oriental.', 14, 'start', 4],
    ['Papallacta', [-78.15,-.4], 'Punto más alto del recorrido, cerca de 4 060 m según el perfil esquemático.', 0, 'middle', -30],
    ['Quito', [-78.5,-.3], 'El trazado pasa cerca de la capital antes de cruzar la cordillera occidental.', -10, 'end', 26],
    ['Santo Domingo', [-79.17,-.25], 'Descenso hacia la llanura costera.', -14, 'end', 4],
    ['Esmeraldas', [-79.66,.97], 'Terminal marítimo donde el crudo se embarca hacia los mercados.', -14, 'end', 4]
  ].map(e => ({ n: e[0], xy: P(e[1]), txt: e[2], dx: e[3], an: e[4], dy: e[5] }));
  const SIDX = { 'Lago Agrio': 0, Baeza: 2, Papallacta: 3, Quito: 4, 'Santo Domingo': 6, Esmeraldas: 8 };

  const CIU = [['Guayaquil',[-79.9,-2.2]],['Cuenca',[-79,-2.9]],['Ibarra',[-78.12,.35]]].map(([n,l]) => [n, ...P(l)]);
  const grat = [];
  for (let lo = -81; lo <= -75; lo++) {
    const x = (lo - LON0) * K;
    grat.push(`<path class="grat" d="M${x},-14V762"/><text class="tick" x="${x}" y="-18" text-anchor="middle">${-lo}°O</text>`);
  }
  for (let la = 1; la >= -5; la--) {
    const y = (LAT0 - la) * K;
    grat.push(`<path class="grat" d="M-60,${y}H700"/><text class="tick" x="-20" y="${y + 3}" text-anchor="end">${Math.abs(la)}°${la > 0 ? 'N' : la < 0 ? 'S' : ''}</text>`);
  }

  $('#mapa-box').innerHTML = `
  <span class="etiqueta">Ecuador continental, vista esquemática</span>
  <div class="barrido" aria-hidden="true"></div>
  <svg viewBox="-70 -30 790 812" role="group" aria-label="Mapa esquemático de Ecuador con los trazados del SOTE y del OCP">
    <defs>
      <filter id="bl"><feGaussianBlur stdDeviation="14"/></filter>
      <pattern id="pt" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#ff9d2e" opacity=".25"/></pattern>
      <linearGradient id="oc" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ff9d2e" stop-opacity=".18"/><stop offset="1" stop-color="#ff9d2e" stop-opacity="0"/></linearGradient>
      <clipPath id="cp"><path d="${D(paisLL.map(P))}Z"/></clipPath>
    </defs>
    <rect x="-70" y="-30" width="790" height="812" fill="url(#pt)"/>
    <rect x="-70" y="-30" width="260" height="812" fill="url(#oc)"/>
    ${grat.join('')}
    <path class="pais" pathLength="1" d="${D(paisLL.map(P))}Z"/>
    <g clip-path="url(#cp)" class="zonas">
      <path class="zona-costa" d="${ZP(costa)}"/><path class="zona-sierra" d="${ZP(sierra)}"/><path class="zona-oriente" d="${ZP(oriente)}"/>
      <path class="andes" d="${D(andes)}" filter="url(#bl)"/>
    </g>
    ${montes.map(([x, y]) => `<path class="monte" d="M${x - 11},${y + 7}l11,-17l7,10l5,-6l9,13"/>`).join('')}
    <text class="zona-t" x="72" y="352">Costa</text>
    ${CIU.map(([n, x, y]) => `<g class="ciu"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"/><text x="${(x + 7).toFixed(1)}" y="${(y + 4).toFixed(1)}">${n}</text></g>`).join('')}
    <text class="zona-t" x="345" y="590" transform="rotate(72 345 590)">Sierra</text>
    <text class="zona-t" x="470" y="600">Oriente</text>
    <text x="42" y="170" class="mar" text-anchor="middle" transform="rotate(-90 42 170)">Océano Pacífico</text>
    <text x="300" y="30" class="mar">Colombia</text>
    <text x="520" y="725" class="mar">Perú</text>
    <g class="rosa" transform="translate(640,52)"><circle r="24"/><path d="M0,-20L6,0L0,-5L-6,0Z" class="n"/><path d="M0,20L6,0L0,5L-6,0Z"/><text y="-30" text-anchor="middle">N</text></g>
    ${Object.entries(PIPES).map(([id, p]) => `
    <g class="pipe" id="${id}" data-id="${id}">
      <path class="halo" d="${D(p.pts)}"/>
      <path class="tubo" pathLength="1" d="${D(p.pts)}"/>
      <path class="flujo" pathLength="1" d="${D(p.pts)}"/>
      <path class="hit" d="${D(p.pts)}"/>
      <circle class="gota" data-p="${id}" data-o="0" r="4.5"/><circle class="gota" data-p="${id}" data-o=".5" r="4.5"/>
    </g>`).join('')}
    ${[EST[0], EST[5]].map(e => `<circle class="onda" cx="${e.xy[0].toFixed(1)}" cy="${e.xy[1].toFixed(1)}" r="16"/>`).join('')}
    ${EST.map((e, i) => {
      const w = e.n.length * 7.4 + 16;
      const x0 = e.an === 'start' ? e.dx - 8 : e.an === 'end' ? e.dx - w + 8 : e.dx - w / 2;
      return `
    <g transform="translate(${e.xy[0].toFixed(1)},${e.xy[1].toFixed(1)})">
      <g class="est" tabindex="0" role="button" aria-label="${e.n}" data-i="${i}" style="--k:${i}">
        <circle class="anillo" r="7"/>
        <rect class="pill" x="${x0.toFixed(1)}" y="${e.dy - 14}" width="${w.toFixed(1)}" height="22" rx="11"/>
        <circle class="nodo" r="5"/>
        <text x="${e.dx}" y="${e.dy + 1}" text-anchor="${e.an}">${e.n}</text>
      </g>
    </g>`;
    }).join('')}
    <circle class="marca" id="marca" r="8"/>
  </svg>
  <ul class="leyenda"><li><i class="l sote"></i>SOTE</li><li><i class="l ocp"></i>OCP</li><li><i class="e"></i>Estación</li><li><i class="g"></i>Crudo en movimiento</li></ul>`;

  const tit = $('#p-tit'), sub = $('#p-sub'), txt = $('#p-txt');
  const modoBtns = $$('[data-modo]');
  const pipes = $$('.pipe'), ests = $$('.est');
  const swap = () => [tit, sub, txt].forEach(n => { n.classList.remove('swap'); void n.offsetWidth; n.classList.add('swap'); });

  function modo(m) {
    modoBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m));
    pipes.forEach(p => p.classList.toggle('dim', m !== 'todos' && p.dataset.id !== m));
    ests.forEach(e => e.classList.remove('sel'));
    if (m === 'todos') {
      tit.textContent = 'Dos rutas, un mismo destino'; sub.textContent = 'SOTE y OCP';
      txt.textContent = 'Ambos llevan el crudo del Oriente amazónico hasta la costa de Esmeraldas.';
    } else {
      tit.textContent = PIPES[m].t; sub.textContent = PIPES[m].s; txt.textContent = PIPES[m].p;
    }
    swap();
  }
  modoBtns.forEach(b => b.addEventListener('click', () => modo(b.dataset.modo)));
  pipes.forEach(p => p.addEventListener('click', () => modo(p.dataset.id)));

  function estacion(i) {
    ests.forEach(e => e.classList.toggle('sel', +e.dataset.i === i));
    tit.textContent = EST[i].n; sub.textContent = 'Estación del recorrido'; txt.textContent = EST[i].txt;
    swap();
    const idx = SIDX[EST[i].n];
    if (idx !== undefined) { stop(); rec.value = S.cum[idx] / S.total * 1000; mover(rec.value / 1000); }
  }
  ests.forEach(e => {
    e.addEventListener('click', () => estacion(+e.dataset.i));
    e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); estacion(+e.dataset.i); } });
  });

  const gotas = $$('.gota');
  const moverGotas = now => gotas.forEach(g => {
    const q = posAt(PIPES[g.dataset.p], ((now / 11000) + +g.dataset.o) % 1);
    g.setAttribute('cx', q.x.toFixed(1)); g.setAttribute('cy', q.y.toFixed(1));
  });
  if (reduce) moverGotas(0);
  else { const bucle = now => { if (!document.hidden) moverGotas(now); requestAnimationFrame(bucle); }; requestAnimationFrame(bucle); }

  const S = PIPES.sote;
  const rec = $('#rec'), marca = $('#marca'), alt = $('#alt'), lugar = $('#lugar');
  const pf = $('#perfil'), PB = 100;
  const px = S.cum.map(c => 8 + (c / S.total) * 384);
  const py = S.alts.map(a => PB - (a / 4100) * 80);
  pf.innerHTML = `<path class="pa" d="M8,${PB}${px.map((x, i) => `L${x.toFixed(1)},${py[i].toFixed(1)}`).join('')}L392,${PB}Z"/>
    <path class="pl" d="${D(px.map((x, i) => [x, py[i]]))}"/>
    <line class="pg" id="pg" y1="10" y2="${PB}"/><circle class="pm" id="pm" r="5"/>
    <text x="8" y="115">Lago Agrio</text><text x="392" y="115" text-anchor="end">Esmeraldas</text>
    <text x="${px[3].toFixed(1)}" y="${(py[3] - 7).toFixed(1)}" text-anchor="middle">Papallacta</text>`;
  const pg = $('#pg'), pm = $('#pm');
  function mover(t) {
    const q = posAt(S, t), i = q.i;
    const a = Math.round((S.alts[i - 1] + (S.alts[i] - S.alts[i - 1]) * q.f) / 10) * 10;
    marca.setAttribute('cx', q.x.toFixed(1)); marca.setAttribute('cy', q.y.toFixed(1));
    alt.textContent = `≈ ${a.toLocaleString('es-EC')} m`;
    lugar.textContent = S.names[q.f < .5 ? i - 1 : i];
    const X = 8 + t * 384, Y = PB - (a / 4100) * 80;
    pg.setAttribute('x1', X); pg.setAttribute('x2', X); pm.setAttribute('cx', X.toFixed(1)); pm.setAttribute('cy', Y.toFixed(1));
  }
  rec.addEventListener('input', () => { stop(); mover(rec.value / 1000); });
  mover(0);

  const play = $('#play');
  let raf = 0;
  function stop() { cancelAnimationFrame(raf); raf = 0; play.textContent = 'Reproducir recorrido'; }
  play.addEventListener('click', () => {
    if (raf) return stop();
    play.textContent = 'Pausar recorrido';
    if (+rec.value >= 1000) rec.value = 0;
    let last = performance.now();
    const paso = now => {
      rec.value = Math.min(1000, +rec.value + (now - last) * 0.07);
      last = now;
      mover(rec.value / 1000);
      if (+rec.value >= 1000) return stop();
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
  });

  const vp = $('#visor-vp');
  if (vp) {
    const im = $('#mapa-img'), fig = $('#visor'), val = $('#z-val');
    const exts = ['jpg', 'jpeg', 'webp', 'avif', 'gif'];
    let k = 0;
    const siguiente = () => {
      if (k < exts.length) im.src = 'img/mapa_qgsi_img.' + exts[k++];
      else fig.classList.add('sin-imagen');
    };
    im.addEventListener('error', siguiente);
    if (im.complete && im.naturalWidth === 0) siguiente();

    let esc = 1, tx = 0, ty = 0;
    const aplicar = () => {
      const mx2 = (esc - 1) * vp.clientWidth / 2, my2 = (esc - 1) * vp.clientHeight / 2;
      tx = Math.max(-mx2, Math.min(mx2, tx));
      ty = Math.max(-my2, Math.min(my2, ty));
      im.style.transform = `translate(${tx}px, ${ty}px) scale(${esc})`;
      val.textContent = Math.round(esc * 100) + '%';
      vp.classList.toggle('zoom', esc > 1);
    };
    const zoom = f => {
      esc = Math.max(1, Math.min(6, esc * f));
      if (esc === 1) { tx = 0; ty = 0; }
      aplicar();
    };
    $('#z-mas').addEventListener('click', () => zoom(1.35));
    $('#z-menos').addEventListener('click', () => zoom(1 / 1.35));
    $('#z-reset').addEventListener('click', () => { esc = 1; tx = 0; ty = 0; aplicar(); });
    $('#z-full').addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (fig.requestFullscreen) fig.requestFullscreen();
      else window.open(im.currentSrc || im.src, '_blank');
    });
    document.addEventListener('fullscreenchange', () => aplicar());
    window.addEventListener('resize', aplicar);

    let drag = null;
    vp.addEventListener('pointerdown', e => {
      if (esc === 1) return;
      drag = { x: e.clientX - tx, y: e.clientY - ty };
      vp.setPointerCapture(e.pointerId);
      vp.classList.add('arrastrando');
    });
    vp.addEventListener('pointermove', e => {
      if (!drag) return;
      tx = e.clientX - drag.x; ty = e.clientY - drag.y; aplicar();
    });
    const soltar = () => { drag = null; vp.classList.remove('arrastrando'); };
    vp.addEventListener('pointerup', soltar);
    vp.addEventListener('pointercancel', soltar);
    vp.addEventListener('wheel', e => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15);
    }, { passive: false });
    vp.addEventListener('keydown', e => {
      if (e.key === '+' || e.key === '=') zoom(1.35);
      else if (e.key === '-') zoom(1 / 1.35);
      else if (e.key === '0') { esc = 1; tx = 0; ty = 0; aplicar(); }
      else if (esc > 1 && e.key.startsWith('Arrow')) {
        const p = 40;
        if (e.key === 'ArrowLeft') tx += p;
        if (e.key === 'ArrowRight') tx -= p;
        if (e.key === 'ArrowUp') ty += p;
        if (e.key === 'ArrowDown') ty -= p;
        aplicar();
      } else return;
      e.preventDefault();
    });
  }

  route();
})();