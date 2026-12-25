/* Carga térmica. El rango es un ejercicio orientativo para una zona ordinaria. */
const TR_W = 3516.853,
  TR_BTU = 12000;
const defaults = [
  [10, 10, 2.7, 4, 'intenso'],
  [12, 10, 2.8, 12, 'intenso'],
  [20, 12, 2.8, 28, 'intenso'],
  [30, 20, 6, 32, 'normal'],
];
const loadLabels = [
  'Envolvente y sol',
  'Personas',
  'Luces y equipos',
  'Ventilación e infiltración',
  'Otras cargas',
];
let space = {},
  report = {},
  loadOutput = null;
function initSpace(i) {
  const [l, w, h, n, sun] = defaults[i] || defaults[0];
  return {
    room: i,
    length: l,
    width: w,
    areaMode: 'dims',
    sqm: l * w,
    height: h,
    people: n,
    solar: sun,
    special: false,
    schedule: 'Jornada diurna',
    process: 'Almacenamiento',
    zone: city || '',
    ceiling: false,
  };
}
const newReport = () => ({
  method: 'total',
  amount: 60000,
  scale: 'BTU/h',
  k0: 10,
  k1: 2,
  k2: 4,
  k3: 1.5,
  k4: 0,
});
function beginCalc(i = 0) {
  space = initSpace(i);
  report = newReport();
  show('calc');
}
function readSpace() {
  const form = $('#ac-form');
  if (!form) return;
  const x = Object.fromEntries(new FormData(form).entries());
  Object.assign(space, x, { special: !!$('#special')?.checked || space.room === 3 });
}
function readReport() {
  const form = $('#report-form');
  if (form) Object.assign(report, Object.fromEntries(new FormData(form).entries()));
}
function methodInfo() {
  return `<details class="details"><summary>Cómo se obtiene la estimación</summary><p>Adaptación de una guía residencial y comercial de Bosch España para una sola zona. La referencia no está calibrada para el clima de Venezuela.</p>
 ${table([
   ['Casa', '63–94 W/m²'],
   ['Comercio u oficina', '94–126 W/m²'],
   ['Por persona', '80–120 W'],
   ['Sol intenso', '+10–20 % sobre el área'],
 ])}
 <p>En cada extremo multiplicamos el área por el factor correspondiente, aplicamos el ajuste solar y sumamos la carga de las personas. El rango refleja dos escenarios de referencia. No es un intervalo estadístico.</p>
 <p>1 TR equivale a 12.000 BTU/h o aproximadamente 3,517 kW térmicos. El calor, la humedad, los materiales, la ventilación y el uso real requieren un cálculo local. El límite de 3 m de altura es un criterio conservador de esta demo para solicitar revisión.</p>
 <div class="source-line">${external('https://www.bosch-homecomfort.com/es/es/conocimiento/aire-acondicionado/calculadora-de-carga-termica/', 'Bosch · Carga térmica')}${external('https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8', 'NIST · Conversión de unidades')}${external('https://handbook.ashrae.org/Handbooks/F25/SI/F25_Ch18/F25_Ch18_si.aspx', 'ASHRAE · Cargas en edificios')}</div></details>`;
}
const loadTabs = (k) =>
  subnav(
    [
      ['estimate', 'Mi espacio'],
      ['report', 'Tengo un cálculo'],
    ],
    k,
    'loadtab',
    'loadtab',
  );
const areaOf = (s) => (s.areaMode === 'area' ? +s.sqm : s.length * s.width);
const isSpecial = (s) => +s.room === 3 || s.special || +s.height > 3;
function updateArea() {
  readSpace();
  const a = areaOf(space),
    h = +space.height;
  const metric =
    a > 0 && h > 0
      ? `${num(+a.toFixed(2), a % 1 > 0.001 ? 2 : 0)} m² · ${num(a * h, 1)} m³`
      : 'Revisa las dimensiones';
  const meter = $('#ac-meter');
  if (meter && meter.textContent !== metric) meter.textContent = metric;
  const submit = $('#ac-form button[type=submit]'),
    caption = isSpecial(space) ? 'Preparar evaluación' : 'Estimar carga térmica';
  if (submit.textContent?.trim() !== caption) submit.innerHTML = caption + icon('ArrowRight');
  $('#technical-note').hidden = !isSpecial(space);
}
function loadPage() {
  const s = space,
    industrial = +s.room === 3;
  const spaces = `<div class="space-picker">${SPACES.map((n, i) => B('space:' + i, `${sprite('edificios', i, n)}<span>${['Casa', 'Local', 'Oficina', 'Industria'][i]}</span>`, i === s.room ? 'picked' : '', n, `aria-pressed="${s.room === i}"`)).join('')}</div>`;
  const area =
    s.areaMode === 'area'
      ? field('Área total', numeric('sqm', s.sqm, 0.01, 1000000, 'm²', 0.0001), true)
      : field('Largo', numeric('length', s.length, 0.1, 1000, 'm', 0.01)) +
        field('Ancho', numeric('width', s.width, 0.1, 1000, 'm', 0.01));
  const controls = `<div class="inline-between"><h3>Dimensiones</h3>${B('areaMode', s.areaMode === 'area' ? 'Usar largo y ancho' : 'Ya tengo los m²', 'link-small')}</div><div class="forms">${area}
 ${field('Altura del techo', numeric('height', s.height, 1, 100, 'm', 0.01))}
 ${field('Personas habituales', numeric('people', s.people, 0, 10000))}
 ${field(
   'Sol directo',
   selectBox(
     'solar',
     [
       ['normal', 'Normal o sombra'],
       ['intenso', 'Intenso'],
     ],
     s.solar,
   ),
 )}
 ${field('Ciudad', selectBox('zone', [['', 'Por definir'], ...CITIES], s.zone))}
 ${industrial ? field('Actividad', selectBox('process', ['Almacenamiento', 'Producción', 'Logística', 'Otra actividad'], s.process)) + field('Horario', selectBox('schedule', ['Jornada diurna', 'Jornada nocturna', 'Dos turnos', '24 horas'], s.schedule)) : ''}
 </div><div class="area-total"><span>Área y volumen</span><b id="ac-meter"></b></div>
 ${industrial ? '' : boxCheck('special', 'Hay varias zonas, maquinaria, cocina, puertas abiertas o ventilación especial.', s.special)}
 <div id="technical-note" ${isSpecial(s) ? '' : 'hidden'}>${notice('Este espacio requiere evaluación técnica. Puedes preparar la solicitud o ingresar las cargas de un informe.')}</div>`;
  viewHTML(
    'Carga térmica',
    loadTabs('estimate') +
      spaces +
      `<div class="inline-between example-note"><span>Valores de ejemplo editables</span>${B('acReset', 'Restablecer', 'link-small')}</div>` +
      buildForm('ac-form', controls, 'Estimar carga térmica', 'black') +
      `<p class="note">Orientación preliminar para una sola zona. La ciudad se incluye en la solicitud. El cálculo requiere validación climática local.</p>` +
      methodInfo(),
    '',
    'calculator',
  );
  updateArea();
}
function converterPage() {
  const r = report;
  const split = r.method === 'parts';
  const project = r.withSpace
    ? notice(
        `${SPACES[space.room]} · ${num(areaOf(space), 2)} m². Se adjuntarán los datos del espacio a tu informe.`,
      )
    : '';
  const fields = split
    ? `<p class="paragraph">Usa aportes térmicos simultáneos del mismo informe en kW. Evita duplicar partidas o sumar picos de horas distintas.</p>
 <div class="forms">${loadLabels.map((name, i) => field(name, numeric('k' + i, r['k' + i], 0, 100000, 'kW', 0.000001), i === 4)).join('')}</div>
 <p class="note">Ingresa 0 solo cuando la partida no aplique o su valor sea cero. Sin estos datos, solicita una evaluación.</p>`
    : `<div class="forms">${field('Carga térmica', numeric('amount', r.amount, 0.000001, 100000000, '', 0.000001))}${field('Unidad', selectBox('scale', ['BTU/h', 'kW térmicos', 'TR'], r.scale))}</div>
 <p class="note">Usa la potencia de enfriamiento del informe, sin separador de miles. Los kW eléctricos de consumo no son equivalentes.</p>`;
  viewHTML(
    'Carga térmica',
    loadTabs('report') +
      project +
      `<h3 class="display-sm">Compara tu informe</h3><p class="paragraph">Carga total o desglose por conceptos, incluso para espacios industriales.</p>` +
      subnav(
        [
          ['total', 'Carga total'],
          ['parts', 'Por partidas'],
        ],
        r.method,
        'method',
        'report-method',
      ) +
      `<div class="inline-between example-note"><span>Valores de ejemplo editables</span>${B('reportReset', 'Restablecer', 'link-small')}</div>` +
      buildForm('report-form', fields, 'Comparar capacidades', 'black') +
      methodInfo(),
    '',
    'calculator',
  );
}
const exactTR = (tr) => (Math.abs(tr - Math.round(tr)) < 1e-12 ? Math.round(tr) : tr);
function estimate(s) {
  const a = areaOf(s),
    volume = a * +s.height,
    n = +s.people,
    hot = s.solar === 'intenso';
  if (isSpecial(s)) return { a, volume, special: true };
  const lo = a * (s.room === 0 ? 63 : 94) * (hot ? 1.1 : 1) + 80 * n;
  const hi = a * (s.room === 0 ? 94 : 126) * (hot ? 1.2 : 1) + 120 * n;
  return { a, volume, lo: exactTR(lo / TR_W), hi: exactTR(hi / TR_W), special: false };
}
function convertReport(r) {
  const x = +r.amount;
  const tr =
    r.method === 'parts'
      ? (loadLabels.reduce((v, k, i) => v + Number(r['k' + i]), 0) * 1000) / TR_W
      : r.scale === 'TR'
        ? x
        : r.scale === 'BTU/h'
          ? x / TR_BTU
          : (x * 1000) / TR_W;
  const load = exactTR(tr);
  return { lo: load, hi: load, special: false };
}
function candidates(result) {
  return result.special ? [] : AIRS.filter((p) => p.tr >= result.lo && p.tr <= result.hi);
}
function gaugeHTML(r, options) {
  const cap = Math.max(22, Math.min(33, r.hi * 1.08)),
    start = Math.min(99, (r.lo * 100) / cap),
    end = Math.min(100, (r.hi * 100) / cap);
  return `<div class="gauge" aria-hidden="true"><div class="range-line"><em style="left:${start}%;width:${Math.max(end - start, 0.7)}%"></em>${AIRS.map((p) => `<span class="${options.includes(p) ? 'lit' : ''}" style="left:${(p.tr / cap) * 100}%"><b>${p.tr}</b></span>`).join('')}</div><small>Capacidades NEX en TR</small></div>`;
}
function resultText(r, ps, known) {
  if (r.lo > 20)
    return 'La carga supera los 20 TR de la colección. Requiere diseño por zonas o evaluación de otra solución.';
  if (r.hi < 3)
    return 'La carga queda por debajo de 3 TR. No se propone sobredimensionar con el equipo más pequeño.';
  if (!ps.length)
    return known
      ? 'La carga no coincide con una capacidad nominal de la colección. Solicita revisión antes de elegir.'
      : 'Ninguna capacidad de la colección está dentro de este rango. Conviene revisar el proyecto.';
  if (r.hi > 20)
    return 'El extremo alto supera 20 TR. Esta referencia podría ser insuficiente y su modelo está por confirmar.';
  return known
    ? 'Coincidencia nominal con el valor ingresado. Confirma la capacidad efectiva en las condiciones de tu proyecto.'
    : 'Solo se muestran los equipos cuyo valor nominal cae en el rango sin redondear. El cálculo final lo realiza un técnico.';
}
function loadResult() {
  const r = loadOutput.calc,
    known = loadOutput.known,
    s = space,
    ps = candidates(r);
  const withSpace = known && report.withSpace;
  const type = known
    ? withSpace
      ? SPACES[s.room] + ' · Informe de carga'
      : 'Informe de carga'
    : SPACES[s.room];
  const metrics = withSpace ? { a: areaOf(s), volume: areaOf(s) * s.height } : r;
  const dims =
    known && !withSpace
      ? []
      : [
          ['Espacio', SPACES[s.room]],
          ['Área', num(metrics.a, metrics.a % 1 > 0.001 ? 2 : 0) + ' m²'],
          ['Volumen', num(metrics.volume, 1) + ' m³'],
          ['Altura', num(+s.height, 2) + ' m'],
          ['Personas', num(+s.people)],
          ['Exposición solar', s.solar === 'intenso' ? 'Intensa' : 'Normal o sombra'],
          ['Ciudad', esc(s.zone) || 'Por definir'],
          ...(s.room === 3
            ? [
                ['Actividad', s.process],
                ['Horario', s.schedule],
              ]
            : s.special
              ? [['Condiciones especiales', 'Sí']]
              : []),
        ];
  let body = '',
    txt = '',
    selection = '';
  if (r.special) {
    body = `<div class="inspection">${sprite('edificios', s.room, type)}<div><span class="eyebrow">Proyecto especial</span><h3>${num(r.a, r.a % 1 > 0.001 ? 2 : 0)} m²</h3><p>${num(r.volume, 1)} m³ por evaluar</p></div></div>
  ${notice('El área sola no determina la capacidad en este caso. Prepara un estudio de las cargas sin asignar todavía un equipo.')}
  ${table(dims)}<h3>Qué revisar en la visita</h3><ul class="task-list"><li>Planos, materiales y orientación de fachadas.</li><li>Humedad, aire exterior y apertura de puertas.</li><li>Cargas simultáneas de personas, procesos, iluminación y maquinaria.</li></ul>
  ${shortcut('convert', 'Ya tengo el cálculo de ingeniería')}`;
    txt = 'Estudio de carga térmica pendiente, sin capacidad asignada.';
  } else {
    const tr = known ? `${num(r.lo, 2)} TR` : `${num(r.lo, 1)} – ${num(r.hi, 1)} TR`;
    const btu = known
      ? num(r.lo * TR_BTU) + ' BTU/h'
      : `${num(r.lo * TR_BTU)} – ${num(r.hi * TR_BTU)} BTU/h`;
    const kw = known
      ? num((r.lo * TR_W) / 1000, 2) + ' kW térmicos'
      : `${num((r.lo * TR_W) / 1000, 2)} – ${num((r.hi * TR_W) / 1000, 2)} kW térmicos`;
    const results = ps.length
      ? `<h3>${ps.length === 1 ? 'Capacidad para comparar' : 'Capacidades para comparar'}</h3>${ps.map((p) => pRow(p)).join('')}`
      : '';
    const reportRows = known
      ? report.method === 'parts'
        ? loadLabels.map((t, i) => [
            t,
            Number(report['k' + i]).toLocaleString('de-DE', { maximumFractionDigits: 6 }) + ' kW',
          ])
        : [['Valor del informe', `${esc(report.amount)} ${esc(report.scale)}`]]
      : dims;
    const why = resultText(r, ps, known);
    body =
      summary(known ? 'Equivalencia térmica' : 'Rango preliminar', tr, `${btu}<br>${kw}`) +
      (r.hi >= 0.1 && r.lo <= 22 ? gaugeHTML(r, ps) : '') +
      `${results}${notice(why, ps.length && r.hi <= 20 ? 'Info' : 'TriangleAlert')}${ps.some((p) => p.tr === 20) && r.hi <= 20 ? notice('20 TR · modelo y disponibilidad por confirmar.') : ''}
   ${!known ? '<p class="note">Referencia general de Bosch España. Sin ajuste climático para Venezuela. Antes de comprar, valida humedad, ventilación, materiales y ganancias de calor.</p>' : ''}
   ${table(reportRows)}${withSpace ? table(dims) : ''}${methodInfo()}`;
    txt = [
      tr + ' · ' + btu + ' · ' + kw,
      known
        ? 'Carga ingresada desde informe.'
        : 'Estimación orientativa para una zona, sin ajuste local.',
      why,
    ].join('\n');
    if (known && s.zone && !withSpace) txt += '\nCiudad del proyecto · ' + s.zone;
    if (known) txt += '\n' + reportRows.map(([a, b]) => a + ' · ' + b).join('\n');
    selection = ps.length
      ? ps.map((p) => p.tr + ' TR' + (p.tr === 20 ? ' (por confirmar)' : '')).join(', ')
      : '';
  }
  const dataString = dims.map(([a, b]) => a + ' · ' + b).join('\n');
  loadOutput.line = {
    id: 'consulta',
    caption: 'Evaluación · ' + type,
    qty: 1,
    note: [dataString, txt, selection ? 'Comparar NEX ' + selection : ''].filter(Boolean).join('\n'),
  };
  viewHTML(
    r.special ? 'Evaluación técnica' : known ? 'Comparación de carga' : 'Tu estimación',
    body,
    `<div class="buy-line">${cta('back', 'Editar', 'outline', '')}${cta('addLoad', 'Añadir evaluación', 'primary', 'Plus')}</div>`,
    'calculated',
  );
}
function estimateSubmit(known = false) {
  if (known) readReport();
  else readSpace();
  const c = known ? convertReport(report) : estimate(space);
  if (!c.special && (!Number.isFinite(c.lo) || c.lo <= 0 || c.hi <= 0))
    return alertInside('Revisa los valores. La carga total debe ser mayor que cero.');
  loadOutput = { calc: c, known };
  show('result');
}
