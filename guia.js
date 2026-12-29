const medicalGuide = [
  {
    id: 'mover',
    name: 'Desplazarme en silla',
    image: 'ca902',
    sub: 'Sillas de ruedas y versiones con freno',
    question: '¿Qué versión buscas?',
    opts: [
      ['base', 'Silla de ruedas estándar', ['ca902']],
      ['freno', 'Silla de ruedas con freno', ['ca902h']],
      ['ambas', 'Quiero ver las dos', ['ca902', 'ca902h']],
    ],
    checks: [
      'Ancho libre de la puerta más estrecha',
      'Ancho y profundidad útiles del asiento',
      'Espacio para girar y acceder a la silla',
    ],
  },
  {
    id: 'caminar',
    name: 'Caminar con apoyo',
    image: 'ca812l',
    sub: 'Andaderas, muletas y bastones',
    question: '¿Qué tipo de apoyo quieres comparar?',
    opts: [
      ['andaderas', 'Andaderas', ['ca812l', 'ca812l-5']],
      ['bastones', 'Bastones', ['ca833l3', 'ca843', 'ca8432']],
      ['axilares', 'Muletas axilares', ['ca801ls', 'ca801lm', 'ca801ll']],
      ['antebrazo', 'Muleta de antebrazo', ['ca851l5']],
      [
        'todos',
        'Explorar todas las ayudas',
        ['ca812l', 'ca812l-5', 'ca833l3', 'ca843', 'ca8432', 'ca801ls', 'ca801lm', 'ca801ll', 'ca851l5'],
      ],
    ],
    checks: [
      'Tipo de apoyo indicado por el profesional',
      'Rango de altura y ajuste del agarre',
      'Espacio de paso y estado del piso',
    ],
  },
  {
    id: 'aseo',
    name: 'Usar el baño',
    image: 'ca355l',
    sub: 'Ducha y sanitario',
    question: '¿Para qué espacio la necesitas?',
    opts: [
      ['ducha', 'Para la ducha', ['ca355l']],
      ['sanitario', 'Para el sanitario', ['ca608', 'ca615l']],
      ['ambos', 'Quiero ver ambas categorías', ['ca355l', 'ca608', 'ca615l']],
    ],
    checks: [
      'Ancho de entrada y espacio donde irá la silla',
      'Uso permitido por el fabricante',
      'Altura del asiento y apoyos disponibles',
    ],
  },
];
let medState = {};
function medChecks(p) {
  const g = medicalGuide[p.cat === 'sillas' ? 0 : ['sanitarias', 'ducha'].includes(p.cat) ? 2 : 1];
  return `Confirma la carga máxima y el ajuste individual con un profesional. Revisa también estos puntos.</p><ul>${g.checks.map((t) => `<li>${t}</li>`).join('')}</ul><p>Las fotos orientan sobre el modelo. Verifica el acabado de la unidad.`;
}
function guidePage() {
  viewHTML(
    'Guía para elegir',
    `<div class="walkthrough"><span class="eyebrow">Paso 1 de 2</span><h3 class="display-sm">¿Qué quieres hacer?</h3><p class="paragraph">Busca un producto para ti, para otra persona o para equipar un centro.</p></div>
 <div class="med-options">${medicalGuide.map((g, i) => B('purpose:' + i, `<span class="thumb">${photo(g.image, '', '', true)}</span><span><strong>${g.name}</strong><small>${g.sub}</small></span>${icon('ChevronRight')}`, 'row-link')).join('')}</div>
 ${notice('Esta guía ordena productos por uso. La valoración y el ajuste corresponden a un profesional. No necesitas compartir datos de salud.')}`,
    shortcut('catalog', 'Explorar la colección'),
  );
}
function guideOptions() {
  const g = medicalGuide[medState.use];
  const opts = medState.use === 1 && medState.pick === 'axilares';
  const extra = opts
    ? field(
        'Talla indicada',
        selectBox(
          'mtalla',
          [
            ['', 'Todas las tallas'],
            ['ca801ls', 'Juvenil'],
            ['ca801lm', 'Adulto'],
            ['ca801ll', 'Adulto alto'],
          ],
          medState.size || '',
        ),
        true,
      )
    : '';
  viewHTML(
    'Guía para elegir',
    `<div class="walkthrough"><span class="eyebrow">Paso 2 de 2 · ${g.name}</span><h3 class="display-sm">${g.question}</h3></div>
 <div class="choice-list">${g.opts.map(([key, label, ids]) => B('medpick:' + key, `<span>${label}</span>${icon(key === medState.pick ? 'CircleCheck' : 'Circle')}`, key === medState.pick ? 'picked' : '', '', `aria-pressed="${key === medState.pick}"`)).join('')}</div>${extra}
 ${field(
   'Tipo de compra',
   selectBox(
     'medbuyer',
     [
       ['hogar', 'Personal o familiar'],
       ['centro', 'Centro de atención o institución'],
     ],
     medState.buyer,
   ),
   true,
 )}
 <p class="note">Puedes comparar sin guardar información personal.</p>`,
    cta('medresult', 'Ver opciones', 'black full', 'ArrowRight', medState.pick ? '' : 'disabled'),
  );
}
function guideResult() {
  const g = medicalGuide[medState.use];
  const ids = selectedMedicalIds();
  const clin = medState.buyer === 'centro';
  const one = !clin && ids.length === 1 && canAddFromList(getP(ids[0])) ? getP(ids[0]) : null;
  const checks = clin ? [...g.checks, 'Cantidad por área y disponibilidad de repuestos'] : g.checks;
  viewHTML(
    'Tu selección',
    `<div class="walkthrough"><span class="eyebrow">${clin ? 'Compra institucional' : 'Uso personal o familiar'}</span><h3 class="display-sm">${g.name}</h3><p class="paragraph">${ids.length === 1 ? 'Una opción' : ids.length + ' opciones'} según tu búsqueda. ${clin ? 'Puedes reunir las cantidades de todo el centro en un solo pedido.' : one ? 'Abre la ficha para ver detalles o agrega una unidad al carrito.' : 'Abre una ficha para revisar las variantes y la presentación.'}</p></div>
 ${clin ? cta('procure', 'Pedir por cantidades', 'black full', 'ClipboardList') : ''}
 <div class="med-results">${ids.map((k) => pRow(getP(k))).join('')}</div>
 ${ids.length > 1 ? shortcut('medcompare:' + ids.slice(0, 2).join(','), 'Comparar las dos primeras opciones', '', 'Columns2') : ''}
 <div class="checks"><h3>Antes de comprar</h3><p>Puedes marcar lo que ya revisaste. Es opcional.</p>${checks.map((t, i) => boxCheck('check' + i, t, medState.checked?.includes(i))).join('')}<div class="progress"><span></span></div><small id="checked" aria-live="polite"></small></div>${notice('Verifica la carga admisible, la talla y el ajuste con un profesional antes de usar el producto.')}`,
    one
      ? `<div class="buy-line">${cta('back', 'Ajustar', 'outline', '')}${cta('single:' + one.id, 'Agregar · ' + usd(one.price), 'primary', 'ShoppingCart')}</div>`
      : shortcut('back', 'Ajustar mi búsqueda', '', 'ArrowLeft'),
  );
  markChecks();
}
function markChecks() {
  const inputs = $$('.checks input');
  medState.checked = inputs.map((el, i) => (el.checked ? i : -1)).filter((i) => i !== -1);
  const n = medState.checked.length;
  $('.progress span').style.width = (100 * n) / inputs.length + '%';
  $('#checked').textContent = `${n} de ${inputs.length} puntos revisados`;
}
function selectedMedicalIds() {
  const g = medicalGuide[medState.use];
  if (!g) return [];
  return medState.size ? [medState.size] : g.opts.find((o) => o[0] === medState.pick)?.[2] || [];
}
function procurementPage() {
  const ids = selectedMedicalIds();
  const lines = ids
    .map((k) => {
      const p = getP(k);
      const label = p.unit === 'Par' ? 'Pares' : 'Unidades';
      const q = medState.bulk?.[k] || 0;
      return `<div class="request-line"><span class="thumb">${visual(p, true)}</span>
   <div><h3>${p.name}</h3><small>${p.code} · ${usd(p.price)} por ${p.unit.toLowerCase()}</small></div>
   <label class="request-q"><span>${label}</span><input aria-label="${label} de ${p.code}" type="number" name="${k}" value="${esc(q)}" min="0" step="1" max="999" inputmode="numeric" placeholder="0"></label></div>`;
    })
    .join('');
  viewHTML(
    'Pedido institucional',
    `<p class="paragraph">Indica las cantidades que necesita el centro. Deja en cero las referencias que vas a omitir.</p><form class="request-list" id="procure-form" autocomplete="off">${lines}<p class="note">Precios de ejemplo en dólares. Confirma existencias y condiciones antes de comprar.</p></form>`,
    `<div class="sum-line"><span id="bulk-label">Subtotal</span><strong id="bulk-total"></strong></div><button class="primary full" type="submit" form="procure-form" id="procure-submit">Agregar al carrito ${icon('ShoppingCart')}</button>`,
    'procurement',
  );
  readProcurement();
}
function readProcurement() {
  const entries = [...new FormData($('#procure-form'))];
  medState.bulk = Object.fromEntries(entries);
  const picked = entries.map(([k, value]) => [getP(k), Number(value)]).filter(([p, n]) => p && n > 0);
  const valid = entries.every(
    ([k, value]) => Number.isSafeInteger(+value) && +value >= 0 && +value <= 999 && getP(k),
  );
  const sum = picked.reduce((s, [p, n]) => s + p.price * n, 0);
  $('#bulk-label').textContent = picked.length === 1 ? '1 referencia' : `${picked.length} referencias`;
  $('#bulk-total').textContent = valid ? usd(sum) : '—';
  $('#procure-submit').disabled = !valid || !picked.length;
  $('.temp-error', panel)?.remove();
  rememberState();
  return valid ? picked : [];
}
function addProcurement() {
  const picked = readProcurement();
  if (!picked.length) return;
  const updated = cart.map((r) => ({ ...r }));
  for (const [p, n] of picked) {
    const old = updated.find((r) => r.id === p.id && !r.settings && !r.note && !r.caption);
    if (old && old.qty + n > 999) {
      alertInside(`El carrito admite hasta 999 por referencia. Revisa la cantidad de ${p.code}.`);
      return;
    }
    if (old) old.qty += n;
    else updated.push({ id: p.id, qty: n, caption: '', note: '' });
  }
  cart = updated;
  sync();
  show('cart', '', 'root');
}
