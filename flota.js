/* La medida se consulta por versión. Una coincidencia es una preselección comercial. */
let finderText = '',
  transport = '',
  fleet = {},
  fleetOutput = null,
  replaceAt = -1;
const featured = ['v25', 'v10', 'v3', 'v23', 'v15', 'v38'];
function startFinder(kind = '', text = '') {
  transport = kind;
  finderText = text;
  show('finder');
}
function vehicleChoices() {
  const permitted = VEHICLES.filter(
    (v) => (!transport || v.kind === transport) && (!finderText || vMatches(v, finderText)),
  );
  const ordered = permitted
    .slice()
    .sort((a, b) => (a.name + a.version).localeCompare(b.name + b.version, 'es', { numeric: true }));
  const highlighted = finderText || transport ? [] : featured.map(getV);
  const rest = ordered.filter((v) => !highlighted.includes(v));
  const block = (title, arr) =>
    arr.length ? `<h4 class="list-caption">${title}</h4>${arr.map(vRow).join('')}` : '';
  $('#vehicle-list').innerHTML = permitted.length
    ? block('Accesos rápidos', highlighted) + block('Modelos y versiones', rest)
    : `<div class="none-found">${icon('Search')}<h3>No encontramos esa versión</h3><p>Puedes buscar sin el año o por la medida indicada en tu manual.</p></div>`;
  $('#vcount').textContent = permitted.length === 1 ? '1 resultado' : permitted.length + ' resultados';
}
function finderPage() {
  const instant = `<div class="search-inner">${icon('Search')}<input type="search" id="find-truck" value="${esc(finderText)}" placeholder="Prueba con FVR, Chuto o ENT-3300" aria-label="Buscar marca o modelo" maxlength="70" autocomplete="off" enterkeyhint="search"></div>`;
  viewHTML(
    'Buscar por vehículo',
    `<p class="paragraph">Escribe la marca o el modelo y elige la versión que coincide con tu unidad.</p>
 <div class="finder-sticky">${instant}${subnav(
   [
     ['', 'Todos'],
     ['camión', 'Camiones'],
     ['chuto', 'Chutos'],
     ['autobús', 'Autobuses'],
   ],
   transport,
   'kind',
 )}</div>
 <div class="inline-between"><span class="muted" id="vcount"></span>${shortcut('measures', 'Sé la medida', '', 'Ruler')}</div><div id="vehicle-list"></div>`,
    shortcut('fleet:otro', 'Mi modelo no aparece', '', 'ArrowRight'),
    'finder',
  );
  vehicleChoices();
}
function measuresPage() {
  viewHTML(
    'Buscar por medida',
    `<p class="paragraph">Usa la medida completa de la placa o el manual. La inscripción del caucho actual puede diferir.</p>
 <div class="tyre-map"><div><span>295</span>/<span>80</span><span>R</span><span>22.5</span></div><small>Ancho en mm · Perfil en % · Radial · Rin en pulgadas</small></div>
 ${['16', '17.5', '22.5']
   .map((r) =>
     group(
       `Rin ${r}″`,
       products
         .filter((p) => p.cat === r)
         .map(pRow)
         .join(''),
     ),
   )
   .join('')}
 ${notice('No sustituyas una medida por otra cercana. Confirma rin, eje, carga, velocidad y construcción.')}`,
    shortcut('fleet:otro', 'Quiero consultar otra medida'),
  );
}
const FLEET_SPECS = {
  axle: ['Dirección', 'Tracción', 'Eje libre', 'Remolque', 'Por confirmar'],
  mounting: ['Sencillo', 'Dual', 'Por confirmar'],
  road: ['Carretera pavimentada', 'Ciudad', 'Ruta mixta', 'Obra o mina', 'Por confirmar'],
};
function startFleet(id, seed = '') {
  const v = getV(id);
  fleet = {
    id,
    plate: '',
    axle: 'Dirección',
    mounting: 'Sencillo',
    road: v?.name.includes('Minero')
      ? 'Obra o mina'
      : v?.kind === 'autobús'
        ? 'Ciudad'
        : 'Carretera pavimentada',
    vehicles: 1,
    per: 2,
    manual: '',
    model: '',
  };
  if (id === 'otro' && seed) {
    const looksLikeSize = /^\s*\d{1,3}(?:[,.]\d+)?(?:\/\d+)?\s*(?:r|-)\s*\d{2}/i.test(seed);
    fleet[looksLikeSize ? 'manual' : 'model'] = seed.trim().slice(0, 60);
  }
  show('fleet');
}
function readFleet() {
  if (!$('#fleet-form')) return;
  Object.assign(fleet, Object.fromEntries(new FormData($('#fleet-form')).entries()));
}
function fleetPage() {
  const v = getV(fleet.id),
    other = !v;
  const banner = v
    ? `<div class="v-title"><div class="thumb">${v.art ? photo(v.art, '', '', true) : icon(v.kind === 'autobús' ? 'BusFront' : 'Truck')}</div><div><h3>${v.name}</h3><p>${v.version}</p>${sourceLink(v)}</div>${IB('changeCar', 'RefreshCw', 'Cambiar vehículo')}</div>`
    : `<p class="paragraph">Indica el modelo y la medida autorizada. Quedarán como consulta para revisar, sin asumir una equivalencia.</p>`;
  const sizeBlock = v
    ? `<div class="plate"><small>Medida de la ficha</small><h3>${v.size}${v.pr ? ' · ' + v.pr + ' PR' : ''}</h3></div>
 ${field(
   '¿Coincide con la placa o el manual de esta unidad?',
   selectBox(
     'plate',
     [
       ['', 'Selecciona una opción'],
       ['ok', 'Sí, coincide'],
       ['diff', 'Indica otra medida o grado PR'],
       ['unknown', 'Quiero confirmarlo'],
     ],
     fleet.plate,
     'required',
   ),
   true,
 )}`
    : field(
        'Marca y modelo',
        textField('model', fleet.model, 'Solo modelo, sin placa ni datos personales'),
        true,
      );
  const manual = `<div class="optional-size" ${!other && fleet.plate !== 'diff' ? 'hidden' : ''}>${field('Medida y PR del manual, si los conoces', textField('manual', fleet.manual, 'Ej. 11R22.5  16 PR'), true)}</div>`;
  const spec = `${group('Uso del vehículo', `<div class="forms">${field('Eje', selectBox('axle', FLEET_SPECS.axle, fleet.axle))}${field('Montaje', selectBox('mounting', FLEET_SPECS.mounting, fleet.mounting))}${field('Ruta habitual', selectBox('road', FLEET_SPECS.road, fleet.road), true)}</div>`)}
 ${group('Cantidad para la flota', `<div class="forms">${field('Vehículos iguales', numeric('vehicles', fleet.vehicles, 1, 999))}${field('Por vehículo y eje', numeric('per', fleet.per, 1, 40))}</div>`)}
 <div class="total-rule"><span>Cauchos a reponer</span><strong id="fleet-total">${fleet.vehicles * fleet.per}</strong></div>`;
  viewHTML(
    'Configura tu flota',
    banner +
      buildForm(
        'fleet-form',
        `${sizeBlock}${manual}${spec}`,
        other ? 'Preparar consulta' : 'Ver resultado',
        'black',
      ),
    '',
    'fleet-view',
  );
}
function updateFleet() {
  readFleet();
  const v = +fleet.vehicles,
    p = +fleet.per;
  $('.optional-size').hidden = !!getV(fleet.id) && fleet.plate !== 'diff';
  $('#fleet-total').textContent =
    Number.isInteger(v) && v > 0 && v <= 999 && Number.isInteger(p) && p > 0 && p <= 40
      ? num(v * p)
      : '—';
}
function evaluateFleet(f) {
  const v = getV(f.id),
    q = +f.per * +f.vehicles;
  let choice = v && TIRES.find((p) => p.size === v.size);
  let reason = '',
    mode = 'candidate';
  if (!v)
    reason =
      'El modelo requiere su propia ficha técnica. Deja la medida indicada para que se pueda verificar.';
  else if (f.axle === 'Remolque')
    reason =
      'El remolque tiene una ficha independiente. La medida de la unidad tractora no permite elegir la de sus ejes.';
  else if (f.plate === 'diff')
    reason = 'Lo indicado en tu unidad difiere de esta ficha. No proponemos una medida alternativa.';
  else if (f.plate !== 'ok')
    reason = 'Primero hay que verificar la medida y el grado en la placa o el manual del vehículo.';
  else if (v.size.includes(' LT') || v.size.includes(' rin '))
    reason =
      'La designación de la ficha requiere confirmar el marcaje completo y la construcción. No asumimos una equivalencia.';
  else if (!choice)
    reason = 'La medida exacta no figura en esta colección. No se propone otra como sustituta.';
  else if (v.pr && v.pr !== choice.pr)
    reason = `Esta versión especifica ${v.pr} PR y el caucho de la misma medida en la colección es de ${choice.pr} PR. No se propone como equivalente.`;
  else if (['Obra o mina', 'Ruta mixta'].includes(f.road) || v.name.includes('Minero'))
    reason =
      'Para este uso se debe comprobar la resistencia y el dibujo específico de la banda. El tamaño por sí solo no basta.';
  else if (f.road === 'Por confirmar' || f.mounting === 'Por confirmar' || f.axle === 'Por confirmar')
    reason =
      'Faltan datos del montaje o del servicio. Confirma eje, montaje y recorrido para evaluar la referencia.';
  else if (f.axle === 'Dirección' && f.mounting === 'Dual')
    reason =
      'El montaje dual en dirección requiere revisar la configuración directamente con el especialista.';
  else if (v.id === 'v1' && (f.axle === 'Eje libre' || (f.axle === 'Tracción' && f.mounting !== 'Dual')))
    reason =
      'El diagrama de esta versión del FVR muestra ruedas delanteras sencillas y traseras duales. Confirma si tu unidad tiene otra configuración.';
  else if (+f.per > (f.mounting === 'Dual' ? 4 : 2))
    reason =
      'La cantidad supera los puestos habituales en un solo eje de este montaje. Divide el pedido por eje o confirma si incluyes repuestos.';
  else if (choice.id === 't11')
    reason =
      'La ficha disponible de Aulice no confirma el AW767 en 11R22.5 de 18 PR. Antes de proponerlo hay que verificar el marcaje de la unidad y el lote.';
  if (reason) {
    mode = 'review';
    choice = null;
  } else if (
    !v.pr ||
    !['t295', 't315'].includes(choice.id) ||
    f.road === 'Ciudad' ||
    f.axle !== 'Dirección'
  ) {
    mode = 'size';
    reason =
      'Esta opción coincide por medida. Falta validar la aplicación para el eje, el recorrido y la carga de tu unidad.';
  } else
    reason =
      'Coinciden medida y grado PR para esta versión. Antes de montar, un especialista debe validar la carga por eje y las condiciones de servicio.';
  const title = v ? v.name + ' · ' + v.version : f.model.trim() || 'Vehículo por confirmar';
  const size =
    (v ? `Ficha ${v.size}${v.pr ? ' · ' + v.pr + ' PR' : ''}` : '') +
    ((!v || f.plate === 'diff') && f.manual ? `${v ? ' · ' : ''}Medida indicada ${f.manual.trim()}` : '');
  const text = [
    size || 'Medida por confirmar',
    `${f.axle} · ${f.mounting} · ${f.road}`,
    `${f.vehicles} ${+f.vehicles === 1 ? 'vehículo' : 'vehículos'} × ${f.per} ${+f.per === 1 ? 'caucho' : 'cauchos'}`,
    reason,
  ].join('\n');
  return { choice, mode, reason, q, title, size, text };
}
function fleetResult() {
  const f = fleet,
    r = evaluateFleet(f),
    p = r.choice,
    v = getV(f.id);
  fleetOutput = {
    id: p ? p.id : 'consulta',
    caption: p ? r.title : 'Revisión · ' + r.title,
    note: r.text,
    qty: r.q,
  };
  const card = p
    ? `<div class="candidate"><div class="thumb">${visual(p, true)}</div><div><small>${p.brand} · ${p.code}</small><h3>${p.size}</h3><b>${p.pr} PR · ${p.unit}</b></div></div>`
    : '';
  const data = [
    ['Vehículo', esc(r.title)],
    ['Medida de ficha', v ? esc(v.size) + (v.pr ? ' · ' + v.pr + ' PR' : '') : 'Por confirmar'],
    ...((!v || f.plate === 'diff') && f.manual ? [['Medida indicada', esc(f.manual)]] : []),
    ['Eje y montaje', f.axle + ' · ' + f.mounting],
    ['Recorrido', f.road],
  ];
  const details = `<div class="details-note">${icon('ShieldCheck')}<span>Antes del montaje, valida el rin, los índices de carga y velocidad, el grado PR, la carga real por eje y la configuración sencilla o dual.</span></div>`;
  viewHTML(
    p ? (r.mode === 'size' ? 'Opción por medida' : 'Opción para tu flota') : 'Revisión necesaria',
    `${card}${notice(esc(r.reason), p ? 'Info' : 'TriangleAlert')}${summary('Total para la flota', num(r.q) + ' ' + (r.q === 1 ? 'caucho' : 'cauchos'), `${f.vehicles} ${+f.vehicles === 1 ? 'vehículo' : 'vehículos'} × ${f.per} por vehículo`)}
  ${table(data)}${p ? details + '<details class="details"><summary>Ver datos del caucho</summary>' + table(specificData(p)) + '<p>La imagen muestra el dibujo de referencia. La foto exacta del lote y su marcaje quedan por confirmar.</p></details>' : ''}
  <div class="source-line">${v ? sourceLink(v) : ''}${p && p.code === 'AW767' ? auliceSheet(p) : ''}</div>`,
    `<div class="buy-line">${cta('back', 'Ajustar', 'outline', '')}${cta('addFleet', p ? 'Agregar a cotización' : 'Agregar consulta', 'primary', 'Plus')}</div>`,
    'fleet-result',
  );
}
function addConfiguration(result, info) {
  if (!result || result.qty < 1 || result.qty > 99999 || !Number.isSafeInteger(result.qty)) return;
  const newRow = { ...result, settings: JSON.parse(JSON.stringify(info)) };
  if (replaceAt >= 0 && replaceAt < cart.length) cart.splice(replaceAt, 1, newRow);
  else cart.push(newRow);
  replaceAt = -1;
  sync();
  show('cart', '', 'root');
}
/* El resumen separa los cauchos por referencia y los pendientes de identificación. */
function groupFleetLines(rows) {
  const byCode = new Map();
  let unassigned = 0,
    all = 0;
  for (const row of rows) {
    all += row.qty;
    if (row.id === 'consulta' || row.id === 't11') {
      unassigned += row.qty;
      continue;
    }
    byCode.set(row.id, (byCode.get(row.id) || 0) + row.qty);
  }
  const lines = [...byCode.entries()].map(([key, units]) => {
    const p = getP(key);
    return [`${p.size} · ${p.pr} PR`, num(units)];
  });
  if (unassigned) lines.push(['En consulta técnica', num(unassigned)]);
  return { all, lines };
}
function fleetTotalsView(rows) {
  if (!isTire || rows.length < 2) return '';
  const { all, lines } = groupFleetLines(rows);
  return `<section class="fleet-summary" aria-label="Consolidado de flota"><div><h3>Total de la flota</h3><b>${num(all)} cauchos</b></div>${table(lines)}<p>Incluye las consultas pendientes. Revisa el detalle por vehículo antes del montaje.</p></section>`;
}
function fleetTotalsText(rows) {
  if (!isTire || rows.length < 2) return [];
  const { all, lines } = groupFleetLines(rows);
  return [
    `Total de la flota · ${num(all)} cauchos`,
    ...lines.map((r) => r.join(' × ')),
    'Incluye las consultas pendientes.',
    '',
    'Detalle de la cotización',
  ];
}
let cutCounter = 0;
function tireVisual(p, card = false) {
  const shapes = {
    aw767: [
      '328 40 390 ' + (card ? 370 : 722),
      800,
      800,
      'M 336 398 C 336 214 391 91 451 67 C 477 56 536 44 613 50 C 650 50 706 180 709 382 C 710 579 656 738 608 751 C 563 756 471 745 421 716 C 359 660 335 492 336 398 Z',
    ],
    ar113: ['0 0 175 174', 190, 174, 'M0 0 H150 L168 122 L175 174 H0 Z'],
    tw616: ['0 0 282 171', 293, 171, 'M0 0 H282 L281 171 H0 Z'],
    hl100: ['0 0 183 171', 183, 171, 'M0 0 H183 V171 H0 Z'],
  };
  const [view, w, h, d] = shapes[p.photo];
  const id = 'fotoproducto' + ++cutCounter,
    detail = card || p.code !== 'AW767';
  return `<svg class="vis tire-art ${detail ? 'rubber' : ''} art-${p.photo}" viewBox="${view}" role="img" aria-label="${detail ? 'Detalle del dibujo' : 'Foto del modelo'} ${p.code} de referencia" preserveAspectRatio="xMidY${detail ? 'Max' : 'Mid'} meet"><defs><clipPath id="${id}" clipPathUnits="userSpaceOnUse"><path d="${d}"></path></clipPath></defs><image clip-path="url(#${id})" href="${media(p.photo)}" width="${w}" height="${h}"/></svg>`;
}
function auliceSheet(p) {
  return external(
    p.id === 't315'
      ? 'https://www.aulicetyre.com/truck-and-bus-tyre/315-80r22-5/aw767-315-80r22-5.html'
      : 'https://www.aulicetyre.com/products/aw767-295/80r22.5.html',
    'Aulice · AW767',
  );
}
