const panel = $('#panel');
let stack = [],
  activeView = null,
  returnTo = null,
  comparePair = [],
  quantity = 1,
  completed = null;
const pairFor = (p) =>
  isMed
    ? products.filter((x) => x.family === p.family)
    : isTire
      ? products.filter((x) => x.code === p.code)
      : products;
const notice = (txt, type = 'Info') =>
  `<div class="hint ${type === 'TriangleAlert' ? 'warm' : ''}">${icon(type)}<span>${txt}</span></div>`;
const table = (rows) =>
  `<dl class="data-list">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const field = (label, content, wide = false) =>
  `<label class="field ${wide ? 'wide' : ''}"><span>${label}</span>${content}</label>`;
const selectBox = (name, options, value, attrs = '') =>
  `<span class="select"><select name="${name}" id="${name}" ${attrs}>${options
    .map((o) => {
      const [k, t] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(k)}" ${String(k) === String(value) ? 'selected' : ''}>${esc(t)}</option>`;
    })
    .join('')}</select>${icon('ChevronDown')}</span>`;
const numeric = (name, v, min, max, unit = '', step = 1) =>
  `<div class="control"><input type="number" id="${name}" name="${name}" required min="${min}" max="${max}" value="${esc(v)}" step="${step}" inputmode="${step === 1 ? 'numeric' : 'decimal'}">${unit ? `<small>${unit}</small>` : ''}</div>`;
const boxCheck = (name, text, checked = false) =>
  `<label class="check"><input name="${name}" id="${name}" type="checkbox" ${checked ? 'checked' : ''}><span>${text}</span></label>`;
const group = (label, content) => `<div class="form-group"><h3>${label}</h3>${content}</div>`;
const textField = (name, value, ph = '') =>
  `<input type="text" id="${name}" name="${name}" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${esc(ph)}" value="${esc(value)}">`;
const buildForm = (id, body, btn, kind = 'primary', ico = 'ArrowRight') =>
  `<form id="${id}" class="wizard">${body}<div class="form-error" role="alert" hidden></div><button type="submit" class="${kind} full">${btn} ${icon(ico)}</button></form>`;
const external = (url, title) =>
  `<a class="outbound" href="${esc(url)}" target="_blank" rel="noreferrer noopener">${title}${icon('ArrowUpRight')}</a>`;
const rowCity = () =>
  B(
    'city',
    `${icon('MapPin')}<span><small>${isMed ? 'Entrega' : 'Proyecto'} · Ciudad opcional</small><strong>${esc(city) || 'Elegir ciudad'}</strong></span>${icon('ChevronRight')}`,
    'row-link city-row',
  );
const summary = (top, x, foot = '') =>
  `<div class="summary"><p>${top}</p><strong>${x}</strong>${foot ? `<small>${foot}</small>` : ''}</div>`;
const sourceLink = (v) => external(v.ref, `Ficha de ${v.name}${v.page ? ' · pág. ' + v.page : ''}`);
const subnav = (arr, selected, act, cls = '') =>
  `<div class="seg ${cls}">${arr.map(([id, title]) => B(act + ':' + id, title, String(id) === String(selected) ? 'active' : '', '', `aria-pressed="${String(id) === String(selected)}"`)).join('')}</div>`;
function rememberState() {
  if (!activeView) return;
  activeView.previous = JSON.parse(
    JSON.stringify({
      space,
      report,
      loadOutput,
      fleet,
      fleetOutput,
      replaceAt,
      medState,
      quantity,
      comparePair,
      finderText,
      transport,
    }),
  );
}
function viewHTML(title, body, bottom = '', classes = '') {
  panel.className = classes;
  panel.innerHTML = `<div class="shell"><div class="panel-head">${stack.length ? IB('back', 'ArrowLeft', 'Volver') : ''}<h2 id="view-title" tabindex="-1">${title}</h2>${IB('close', 'X', 'Cerrar')}</div><div class="scroller">${body}</div>${bottom ? `<div class="panel-end">${bottom}</div>` : ''}</div>`;
  if (!panel.open) panel.showModal();
  $('#view-title').focus({ preventScroll: true });
  $('.scroller').scrollTop = activeView.scroll || 0;
  sync();
  rememberState();
}
function getAnchor(name, arg) {
  const simple = {
    finder: 'flota',
    guide: 'guia',
    calc: 'calculo',
    convert: 'convertir',
    cart: 'lista',
    measures: 'medidas',
    saved: 'favoritos',
    compare: 'comparar',
  };
  return name === 'p'
    ? 'producto/' + arg
    : name === 'story'
      ? 'historia/' + (+arg + 1)
      : simple[name] || 'tienda';
}
// El historial interno guarda las respuestas y la posición dentro de cada panel.
let returningToStore = false;
function markPanel(push = false) {
  if (!activeView) return;
  const anchor = [activeView, ...stack.slice().reverse()]
    .map((v) => getAnchor(v.name, v.arg))
    .find((x) => x !== 'tienda') || 'tienda';
  try {
    history[push ? 'pushState' : 'replaceState'](
      { panel: true }, '', location.pathname + location.search + '#' + anchor,
    );
  } catch {}
}
function show(name, arg = '', how = 'push') {
  hideSuggest();
  if (activeView && how === 'push') {
    activeView.scroll = $('.scroller')?.scrollTop || 0;
    stack.push(activeView);
  }
  if (how === 'root') stack = [];
  if (!activeView) {
    returnTo = document.activeElement;
    if (returnTo?.closest('#matches')) returnTo = $('#search');
    if (returnTo?.tagName === 'INPUT') returnTo.blur();
    if (how === 'load' && !history.state?.panel) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
  }
  const opening = !activeView && !history.state?.panel;
  activeView = { name, arg, scroll: 0 };
  markPanel(opening);
  renderView();
}
function closeView(pop = false) {
  if (!activeView) return;
  activeView = null;
  stack = [];
  panel.close();
  panel.innerHTML = '';
  if (!pop) {
    try {
      if (history.state?.panel) {
        returningToStore = true;
        history.back();
      }
      else history.replaceState(null, '', location.pathname + location.search);
    } catch {}
  }
  if (returnTo && returnTo.isConnected && returnTo.tagName !== 'INPUT')
    returnTo.focus({ preventScroll: true });
  returnTo = null;
}
function backView() {
  if (stack.length) {
    activeView = stack.pop();
    if (activeView.previous)
      ({
        space,
        report,
        loadOutput,
        fleet,
        fleetOutput,
        replaceAt,
        medState,
        quantity,
        comparePair,
        finderText,
        transport,
      } = activeView.previous);
    markPanel(!history.state?.panel);
    renderView();
  } else closeView();
}
function renderView() {
  if (!activeView) return;
  const { name, arg } = activeView;
  switch (name) {
    case 'p':
      return productPage(getP(arg));
    case 'story':
      return storyPage(+arg);
    case 'city':
      return cityPage();
    case 'saved':
      return savedPage();
    case 'cart':
      return cartPage();
    case 'thanks':
      return thanksPage();
    case 'compare':
      return comparePage();
    case 'filtermenu':
      return filtersPage();
    case 'about':
      return aboutPage();
    case 'finder':
      return finderPage();
    case 'measures':
      return measuresPage();
    case 'fleet':
      return fleetPage();
    case 'fleetresult':
      return fleetResult();
    case 'guide':
      return guidePage();
    case 'guideoptions':
      return guideOptions();
    case 'guideresult':
      return guideResult();
    case 'procure':
      return procurementPage();
    case 'calc':
      return loadPage();
    case 'convert':
      return converterPage();
    case 'result':
      return loadResult();
    default:
      closeView();
  }
}
function stepper(id, qty, max = 999) {
  const suffix = id === 'product' ? '' : ' · ' + esc(lineName(cart[Number(id.split('-')[1])]));
  return `<div class="stepper">${B('less:' + id, icon('Minus'), '', 'Restar una unidad', qty === 1 ? 'disabled' : '')}<input aria-label="Cantidad${suffix}" type="number" data-qty="${id}" min="1" max="${max}" inputmode="numeric" step="1" value="${qty}">${B('more:' + id, icon('Plus'), '', 'Sumar una unidad', qty >= max ? 'disabled' : '')}</div>`;
}
function variantGroup(p) {
  const variants = pairFor(p);
  if (variants.length < 2) return '';
  return `<div class="variant"><span>${isTire ? 'Medida' : isMed ? 'Versión' : 'Capacidad'}</span><div class="choices">${variants.map((v) => B('switch:' + v.id, isTire ? v.name : isMed ? v.detail : v.tr + ' TR', 'chip' + (v === p ? ' selected' : ''), '', `aria-pressed="${v === p}"`)).join('')}</div></div>`;
}
function specificData(p) {
  if (isAir)
    return [
      ['Capacidad nominal', p.tr + ' TR'],
      ['Potencia térmica', p.detail],
      ['Equivalencia', num(p.tr * 3.516853, 2) + ' kW térmicos'],
      ['Configuración', p.tr < 10 ? 'Split · solo frío' : 'Por confirmar'],
    ];
  if (isTire) {
    const data = { t295: ['152/149', 'M'], t315: ['157/154', 'L'] }[p.id];
    return [
      ['Medida', p.size],
      ['Rin', p.cat + ' pulgadas'],
      ['Grado', p.pr + ' PR'],
      ['Presentación', p.unit],
      ['Índice de carga sencillo/dual', data?.[0] || 'Por validar'],
      ['Símbolo de velocidad', data?.[1] || 'Por validar'],
    ];
  }
  return [
    ['Modelo', p.code],
    ['Variante', p.detail],
    ['Presentación', p.unit],
    ['Familia', catName(p.cat)],
  ];
}
function productPage(p) {
  if (!p) return closeView();
  const txt = isTire
    ? `<p class="paragraph">Comprueba la medida y el grado PR de la versión que necesitas. Confirma rin, carga, velocidad, eje y tipo de vía antes del montaje.</p>`
    : `<p class="paragraph">${p.desc}</p>`;
  const warning = isTire
    ? p.id === 't11'
      ? 'La variante de 18 PR requiere comprobar el marcaje y la ficha del fabricante. Solo se añade como consulta.'
      : p.id === 't750'
        ? 'El set se considera una unidad. Confirma su contenido y recuerda que 14 PR y 16 PR son distintos.'
        : ''
    : isAir
      ? p.tr === 20
        ? 'La opción de 20 TR sirve para explorar el proyecto. No se ha confirmado el modelo comercial.'
        : 'La capacidad nominal no establece cuántos metros cuadrados puede enfriar.'
      : p.id === 'ca812l-5'
        ? 'Foto del modelo con ruedas pendiente. Verifica la ficha antes de pedir.'
        : '';
  const label = isMed
    ? p.photo
      ? p.id === 'ca608'
        ? 'Foto del proveedor · confirmar acabado'
        : 'Foto de referencia · confirmar acabado'
      : ''
    : isAir
      ? 'Ilustración de la categoría · foto del modelo pendiente'
      : p.code === 'AW767'
        ? 'Foto de referencia del AW767 en 295/80R22.5 · verificar variante'
        : 'Detalle ilustrativo del dibujo ' + p.code + ' · foto pendiente de esta marca';
  const pic = `<div class="product-focus"><div class="p-visual">${visual(p)}</div>${heart(p)}${label ? `<small>${label}</small>` : ''}</div>`;
  const ribbon = `<div class="detail-top"><span class="eyebrow">${isAir ? 'NEX · Climatización' : p.brand + ' · ' + p.code}</span><h3>${p.name}</h3><strong>${cardPrice(p)}</strong>${isMed ? `<small>Precio de ejemplo por ${p.unit.toLowerCase()}</small>` : ''}</div>`;
  const go = isTire ? 'finder' : isAir ? 'calc' : 'guide';
  const content = `${pic}${ribbon}${variantGroup(p)}${txt}${warning ? notice(warning, isTire || p.tr === 20 ? 'TriangleAlert' : 'Info') : ''}${table(specificData(p))}
 ${isTire && p.code === 'AW767' ? `<p class="note">Marcaje de referencia del fabricante. Confirma la variante y los índices en la unidad. ${auliceSheet(p)}</p>` : ''}
 ${isMed ? `<details class="details"><summary>Antes de elegir</summary><p>${medChecks(p)}</p></details>` : ''}
 <div class="extras">${shortcut(go, C.guide)}${shortcut('compare:' + p.id, 'Comparar', '', 'Columns2')}</div>`;
  const hasLoad = isAir && stack.at(-1)?.name === 'result' && loadOutput && !loadOutput.calc.special;
  if (hasLoad && candidates(loadOutput.calc).some((x) => x.id === p.id)) {
    const addFromResult = `<div class="buy-line">${cta('back', 'Ver cálculo', 'outline', '')}${cta('addLoad', 'Añadir evaluación', 'primary', 'Plus')}</div>`;
    viewHTML(
      'Ficha del producto',
      content +
        notice(
          'La evaluación incluye la carga y esta capacidad nominal para comparar. El técnico confirmará el modelo y la cantidad de equipos.',
        ),
      addFromResult,
      'product-page',
    );
    return;
  }
  const btn = isMed ? 'Agregar' : p.id === 't11' || p.tr === 20 ? 'Consultar' : 'Cotizar';
  const footer = `<div class="buy-line">${stepper('product', quantity)}${cta('add:' + p.id, btn, 'primary', isMed ? 'ShoppingCart' : 'Plus')}</div>`;
  viewHTML(
    'Ficha del producto',
    content +
      (hasLoad
        ? notice(
            'Esta capacidad queda fuera del resultado. Si la incluyes como consulta separada, revisa el proyecto antes de comprar.',
            'TriangleAlert',
          )
        : ''),
    footer,
    'product-page',
  );
}
function storyPage(n) {
  const [title, body, sub, more, ctaTitle, action] = C.stories[n];
  const [pic, , , , pin, pinlab, pinact, alt] = C.slides[n];
  const content = `<div class="story-main">${photo(pic, alt, '', true)}${B(pinact, `<span class="pin-plus">${icon('Plus')}</span>${pinlab}`, 'story-pin')}</div><h3 class="display-sm">${title}</h3><p class="paragraph">${body}</p><h3>${sub}</h3><p class="paragraph">${more}</p>
 <div class="source-line">${isTire ? external('https://pro.michelin.es/ayuda-y-asesoramiento/camion/neumaticos-que-dimension-neumatico-para-camion', 'Guía de Michelin') : isAir ? external('https://www.bosch-homecomfort.com/es/es/conocimiento/aire-acondicionado/calculadora-de-carga-termica/', 'Guía de Bosch') : n === 0 ? external('https://www.who.int/es/publications/i/item/9789240074521', 'Guía de la OMS') : ''}</div>`;
  viewHTML(
    'Historias · ' + z(n + 1) + ' / 03',
    content,
    `<div class="buy-line story-nav">${IB('prevStory', 'ArrowLeft', 'Historia anterior', 'outline')}${cta(action, ctaTitle, 'black', '')}${IB('nextStory', 'ArrowRight', 'Historia siguiente', 'outline')}</div>`,
    'story-page',
  );
}
function filtersPage() {
  viewHTML(
    'Filtros y orden',
    buildForm(
      'filter-form',
      `<div class="forms">${field(
        C.chip,
        selectBox(
          'category',
          [
            ['', 'Todos'],
            ...C.sections,
            ...(isMed
              ? [
                  ['walk', 'Apoyo al caminar'],
                  ['bath', 'Ayudas para el baño'],
                ]
              : []),
          ],
          filter,
        ),
        true,
      )}
 ${field(
   'Ordenar por',
   selectBox(
     'sort',
     [
       ['standard', 'Selección de la tienda'],
       ['az', 'Nombre de A a Z'],
       ...(isMed
         ? [
             ['low', 'Precio menor primero'],
             ['high', 'Precio mayor primero'],
           ]
         : [['desc', 'Orden inverso']]),
     ],
     order,
   ),
   true,
 )}</div>${query ? notice('Al aplicar un filtro se quitará la búsqueda actual.') : ''}`,
      'Ver productos',
    ) + shortcut('resetFilter', 'Quitar filtros'),
    '',
    'small',
  );
}
function cityPage() {
  viewHTML(
    'Elige tu ciudad',
    `<p class="paragraph">Se usará en el resumen de esta demostración. La cobertura está por confirmar.</p>
 <div class="cities">${CITIES.map((c, i) => B('chooseCity:' + i, c + icon(city === c ? 'CircleCheck' : 'ChevronRight'), city === c ? 'on' : '')).join('')}</div>`,
    city ? shortcut('chooseCity:-1', 'Quitar ciudad') : '',
  );
}
function savedPage() {
  viewHTML(
    'Mis favoritos',
    saved.length
      ? `<p class="paragraph">Guardados en este navegador para esta tienda.</p>${saved.map((id) => `<div class="favorite-row">${pRow(getP(id))}${heart(getP(id))}</div>`).join('')}`
      : empty(
          'Tus favoritos aparecerán aquí',
          'Toca el corazón de un producto para guardarlo.',
          'catalog',
          'Ver catálogo',
          'Heart',
        ),
    saved.length > 1 ? cta('compareSaved', 'Comparar favoritos', 'black full', 'Columns2') : '',
  );
}
function comparePage() {
  const [a, b] = comparePair.map(getP);
  if (!a || !b) return closeView();
  const ds = specificData(a),
    dt = specificData(b);
  const unit = (p, other, i) =>
    `<div class="compare-item"><div class="cmp-art">${visual(p)}</div>${field(
      'Opción ' + (i + 1),
      selectBox(
        'cmp' + i,
        products.filter((v) => v !== other).map((v) => [v.id, v.name]),
        p.id,
      ),
    )}<small>${p.brand}${isAir ? '' : ' · ' + p.code}</small></div>`;
  const tableRow = (label, x, y) => `<div><span>${label}</span><div><b>${x}</b><b>${y}</b></div></div>`;
  viewHTML(
    'Comparar',
    `<div class="compare-head">${unit(a, b, 0)}${unit(b, a, 1)}</div><div class="compare-body">${ds.map(([label, x], i) => tableRow(label, x, dt[i][1])).join('')}${isMed ? tableRow('Precio de ejemplo', usd(a.price), usd(b.price)) : ''}</div>
 ${notice(isTire ? 'Las medidas y los grados PR no son intercambiables. Verifica la placa, el eje y la carga.' : isAir ? 'Las imágenes son ilustrativas. El cálculo técnico determina la capacidad necesaria.' : 'La comparación describe productos. Revisa ajuste y uso con un profesional.')}`,
    `<div class="buy-line">${cta('p:' + a.id, 'Ver opción 1', 'secondary', 'ArrowRight')}${cta('p:' + b.id, 'Ver opción 2', 'black', 'ArrowRight')}</div>`,
    'compare-view',
  );
}
function beginCompare(id, second) {
  const a = getP(id) || getFiltered()[0] || products[0];
  const b =
    getP(second) ||
    pairFor(a).find((x) => x !== a) ||
    getFiltered().find((x) => x !== a) ||
    products.find((x) => x !== a);
  comparePair = [a.id, b.id];
  show('compare');
}
function addLine(id, qty, caption = '', note = '') {
  if (!Number.isInteger(qty) || qty < 1 || qty > 99999 || (!getP(id) && id !== 'consulta')) return;
  const old = cart.find((x) => x.id === id && !note && !x.note && x.caption === caption);
  if (old) {
    if (old.qty + qty > 999) {
      alertInside('Puedes agregar hasta 999 por referencia.');
      return;
    }
    old.qty += qty;
  } else cart.push({ id, qty, caption, note });
  sync();
  show('cart', '', 'root');
}
function alertInside(t) {
  const n = $('.form-error', panel) || $('.temp-error', panel) || document.createElement('p');
  n.hidden = false;
  n.textContent = t;
  if (!n.parentElement) {
    n.className = 'temp-error';
    n.setAttribute('role', 'alert');
    ($('.panel-end', panel) || $('.scroller', panel)).prepend(n);
  }
  n.scrollIntoView({ block: 'nearest' });
}
function smallIcon(row) {
  const p = getP(row.id);
  return `<span class="thumb">${p ? visual(p, true) : icon(isAir ? 'ClipboardList' : 'Truck')}</span>`;
}
const lineName = (r) => (r.id === 'consulta' ? r.caption : prodName(getP(r.id)));
const lineExtra = (r) => (r.id === 'consulta' ? r.note : [r.caption, r.note].filter(Boolean).join('\n'));
function rowHTML(r, i, edit = true) {
  const p = getP(r.id),
    content = `<span class="cart-desc"><strong>${esc(lineName(r))}</strong>
 ${p ? `<small>${p.detail}${isMed ? ' · ' + p.unit : ''}</small>` : ''}</span>`;
  return `<div class="basket-entry"><div class="cart-item">${smallIcon(r)}${p && edit ? B('p:' + p.id, content, 'line-name') : content}${edit ? IB('remove:' + i, 'Trash2', 'Quitar ' + lineName(r)) : ''}</div>
 ${lineExtra(r) ? `<p class="entry-details">${esc(lineExtra(r))}</p>` : ''}
 <div class="cart-row">${edit && !r.settings ? stepper('line-' + i, r.qty) : `<span>${r.id === 'consulta' && isAir ? '1 evaluación' : 'Cantidad · ' + num(r.qty)}</span>`}
 ${isMed ? `<strong>${usd(p.price * r.qty)}</strong>` : r.settings && edit ? B('redo:' + i, icon('RefreshCw') + ' Revisar', 'revisit') : ''}</div></div>`;
}
function cartPage() {
  const head = isMed ? 'Mi carrito' : 'Mi cotización';
  const undo = activeView.removed
    ? `<div class="removed"><span role="status">Quitaste ${esc(lineName(activeView.removed.row))}</span>${B('undo', 'Deshacer')}</div>`
    : '';
  if (!cart.length)
    return viewHTML(
      head,
      undo + empty(
        isMed ? 'Tu carrito está vacío' : 'Tu lista está vacía',
        isMed
          ? 'Elige un producto de la colección para empezar.'
          : 'Agrega productos o prepara una consulta para tu proyecto.',
        'browse',
        isMed ? 'Ver productos' : isTire ? 'Ver cauchos' : 'Ver equipos',
        isMed ? 'ShoppingCart' : 'ClipboardList',
      ) + (isMed ? '' : shortcut(isTire ? 'finder' : 'calc', C.guide)),
      '',
      'basket',
    );
  const more = isMed
    ? shortcut('continue', 'Seguir comprando', '', 'Plus')
    : shortcut(isTire ? 'finder' : 'calc', isTire ? 'Agregar otro vehículo' : 'Agregar otro espacio', '', 'Plus');
  const note = isMed
    ? 'Verifica el ajuste con un profesional.'
    : isTire
      ? 'Confirma medida, rin, índices y carga por eje antes del montaje.'
      : 'El equipo y la instalación requieren revisión técnica.';
  viewHTML(
    head,
    `<div class="cart-edit">${fleetTotalsView(cart)}${cart.map((r, i) => rowHTML(r, i)).join('')}
 <div class="basket-more">${more}</div>${rowCity()}
 <p class="note">${note} ${isMed ? '' : 'Precio y disponibilidad por confirmar.'}</p></div>`,
    `${undo}${isMed ? `<div class="sum-line">Total de ejemplo<strong>${usd(total())}</strong></div>` : ''}
 <div class="buy-line review-tools">${IB('download', 'Download', 'Descargar resumen', 'outline')}${IB('print', 'Printer', 'Imprimir resumen', 'outline')}${cta('confirm', isMed ? 'Simular pedido' : 'Simular solicitud', 'primary', 'ArrowRight')}</div>
 <p class="no-send">Demo sin envío de datos ni cobros.</p>`,
    'basket printable',
  );
}
function reviewHTML(data) {
  return `<div class="print-head">${storeTitle}</div><p class="paragraph"><b>${esc(data.city) || 'Ciudad por definir'}</b> · ${data.rows.length} ${data.rows.length === 1 ? 'línea' : 'líneas'}</p>
 ${fleetTotalsView(data.rows)}${data.rows.map((r, i) => rowHTML(r, i, false)).join('')}${isMed ? `<div class="sum-line">Total de ejemplo <strong>${usd(data.total)}</strong></div>` : ''}
 <p class="note">Importa Nexa Trade · Comercializa GUUAO. ${isMed ? 'Verifica presentación, ajuste, precio y entrega.' : isTire ? 'Confirmar medida, rin, servicio, índices y carga por eje antes del montaje.' : 'Requiere revisión técnica y confirmación de equipo e instalación.'} Demostración sin validez comercial.</p>`;
}
function previewPrint() {
  const scroller = $('.scroller', panel);
  if (activeView?.name !== 'cart' || !cart.length || !scroller) return;
  $('.print-copy', scroller)?.remove();
  const copy = document.createElement('div');
  copy.className = 'print-copy';
  copy.innerHTML = $('[data-qty][aria-invalid="true"]', panel)
    ? '<p>Corrige la cantidad antes de imprimir el resumen.</p>'
    : reviewHTML({ city, rows: cart, total: total() });
  scroller.append(copy);
}
function finish() {
  if (!cart.length || activeView?.name !== 'cart' || $('[data-qty][aria-invalid="true"]', panel)) return;
  completed = { rows: cart, total: total(), city };
  cart = [];
  sync();
  show('thanks', '', 'root');
}
function thanksPage() {
  viewHTML(
    'Simulación completa',
    `<div class="completed">${icon('CircleCheck')}<h3>${isMed ? 'Pedido de ejemplo listo' : 'Solicitud de ejemplo lista'}</h3><p>Nada fue enviado. Puedes guardar el resumen para revisarlo.</p></div>${reviewHTML(completed)}`,
    `<div class="buy-line">${cta('download', 'Descargar', 'outline', 'Download')}${cta('close', 'Volver a la tienda', 'black', '')}</div>`,
    'basket printable',
  );
}
function downloadSummary() {
  const d = activeView.name === 'thanks' ? completed : { city, rows: cart, total: total() };
  const text = [
    storeTitle,
    'Demostración sin validez comercial',
    'Importa Nexa Trade · Comercializa GUUAO',
    'Ciudad · ' + (d.city || 'Por definir'),
    '',
    ...fleetTotalsText(d.rows),
    ...d.rows.map(
      (r, i) =>
        [
          `${i + 1}. ${lineName(r)} × ${r.qty}`,
          getP(r.id)
            ? getP(r.id).detail +
              (isMed ? ' · ' + getP(r.id).unit + ' · ' + usd(getP(r.id).price * r.qty) : '')
            : '',
          lineExtra(r),
        ]
          .filter(Boolean)
          .join('\n') + '\n',
    ),
    isMed ? 'Total de ejemplo · ' + usd(d.total) : 'Precio y disponibilidad por confirmar.',
    isTire
      ? 'Antes del montaje, verifica placa, medida, rin, uso, eje, montaje, carga, velocidad y grado PR.'
      : isAir
        ? 'La selección final requiere cálculo técnico local, condiciones de instalación y validación de los equipos.'
        : 'Ajuste y uso sujetos a valoración profesional.',
    'Sin envíos, pagos ni reservas.',
  ].join('\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'GUUAO-' + C.name + '-ejemplo.txt';
  panel.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
function aboutPage() {
  viewHTML(
    'Acerca de esta demo',
    `<p class="eyebrow">${storeTitle}</p><h3 class="display-sm">Tienda oficial de demostración</h3><p class="paragraph">La propuesta presenta a Nexa Trade como importador y a GUUAO como comercializador. Las escenas son ilustrativas. Productos, precios y ciudades son ejemplos para probar el recorrido.</p>
 <p class="paragraph">No se gestionan compras, pagos ni despachos. La lista, la ciudad y tus favoritos se guardan en este navegador si lo permite. Puedes vaciar la lista y quitar tus favoritos en cualquier momento.</p>
 ${isTire ? `<h3>Selección de flotas</h3><p class="paragraph">Cada versión tiene un enlace a su ficha. El selector cruza medidas y, cuando consta, el grado PR. La confirmación del montaje requiere un especialista. Las imágenes de las bandas son orientativas.</p>${external('https://pro.michelin.es/ayuda-y-asesoramiento/camion/neumaticos-que-dimension-neumatico-para-camion', 'Michelin · Dimensiones y uso')}` : isMed ? `<h3>Uso y ajuste</h3><p class="paragraph">La guía organiza productos por uso. Consulta a un profesional para valorar necesidades, medidas y ajuste. No ingreses datos de salud.</p>${external('https://www.who.int/es/publications/i/item/9789240074521', 'OMS · Provisión de sillas de ruedas')}` : `<h3>Equipos NEX</h3><p class="paragraph">Las imágenes representan tipos de equipos. La capacidad por sí sola no determina la configuración ni el consumo. La opción de 20 TR está por confirmar.</p>${methodInfo()}`}
 <p class="note">Versión 1.2.0 · 29 de diciembre de 2026</p>`,
    shortcut('home', 'Ver todas las tiendas'),
  );
}
