'use strict';
const dialog = $('#panel');
const activeView = () => stack[stack.length - 1];
let stack = [],
  origin = null;
const cta = (text, act, symbol = 'ArrowRight', style = 'dark-button', attributes = '') =>
  `<button data-act="${act}" class="${style}" ${attributes}>${text}${symbol ? icon(symbol, 20) : ''}</button>`;
const subButton = (text, act, extras = '') =>
  `<button class="sub-button" data-act="${act}" ${extras}>${text}</button>`;
const counter = (qty, act, key = '', max = 9) => `<div class="tech-quantity" aria-label="Cantidad">
  <button data-act="${act}" data-step="-1" data-key="${key}" aria-label="Reducir cantidad" ${qty <= 1 ? 'disabled' : ''}>${icon('Minus', 16)}</button>
  <b aria-live="polite">${qty}</b>
  <button data-act="${act}" data-step="1" data-key="${key}" aria-label="Aumentar cantidad" ${qty >= max ? 'disabled' : ''}>${icon('Plus', 16)}</button>
</div>`;
function frame(title, body, foot = '', klass = '', extras = '') {
  const back = stack.length > 1 && !['done', 'requested'].includes(activeView().type);
  return `<div class="frame ${klass}">
    <div class="panel-top">
      ${back ? `<button class="round" data-act="back" aria-label="Volver">${icon('ArrowLeft')}</button>` : ''}
      <h2 id="panel-title" tabindex="-1">${title}</h2>
      ${extras}<button data-act="close" class="round" aria-label="Cerrar">${icon('X')}</button>
    </div>
    <div class="panel-body">${body}</div>
    ${foot ? `<div class="panel-foot">${foot}</div>` : ''}
  </div>`;
}
function destinationCard() {
  const z = currentZone();
  return `<button data-act="location" class="destination-card">${icon(isPickup() ? 'Store' : 'Motorbike', 24)}
    <span><strong>${isPickup() ? 'Retiro en tienda' : 'Delivery en moto'}</strong>
      <small>${z ? z.name + ' · ' + z.region + ' · ' + (isPickup() ? 'Sin costo' : priceText(z.fee)) : 'Elige tu zona para ver las opciones'}</small>
    </span>${icon('ChevronRight', 18)}</button>`;
}
function renderProduct(state) {
  const { id, v, view, qty } = state,
    p = catalog.get(id),
    o = p.variants[v],
    order = p.price == null;
  const key = sku(id, v),
    totalInCart = bag.cart[key] || 0;
  const selected = o.views[view] || o.image,
    alt = photoName(p, v);
  const thumb = (key, i) =>
    `<button class="thumb ${scenes.has(key) ? 'scene' : ''}" data-act="view" data-i="${i}" aria-pressed="${i === view}" aria-label="${i === 0 ? 'Ver producto' : scenes.has(key) ? 'Ver foto de uso ' + i : 'Ver ángulo ' + (i + 1)}">${img(key, '', '', true)}</button>`;
  const gallery = `<div class="gallery">
    <div class="photo-wrap ${scenes.has(selected) ? 'scene' : ''}">
      <button data-act="zoom" class="photo-open" aria-label="Ampliar foto de ${html(alt)}">${img(selected, alt, '', true)}<span>${icon('ZoomIn', 20)}</span></button>
      ${o.views.length > 1 ? `<div class="photo-index">${view + 1} / ${o.views.length}</div>` : ''}
    </div>
    ${o.views.length > 1 ? `<div class="thumbs">${o.views.map(thumb).join('')}</div>` : ''}
  </div>`;
  const specs = Object.entries(p.specs)
    .map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`)
    .join('');
  const details = `<div class="info-product">
    <div class="eyebrow">${p.brand} &nbsp; / &nbsp; ${category(p.category).name}</div>
    <h3>${p.name}</h3><p class="subtitle">${p.description}</p>
    <div class="cost">${order ? 'Precio a cotizar' : money(p.price)} <small>${order ? 'Solo por encargo' : 'Precio de ejemplo'}</small></div>
    <div class="finish"><div><small>Color</small> <b>${o.name}</b></div>
      ${p.variants.length > 1 ? `<span class="swatches">${p.variants.map((a, i) => swatch(p, i, v, 'variant')).join('')}</span>` : ''}
    </div>
    <p class="summary">${p.detail}</p>
    ${!order ? destinationCard() : ''}
    <details class="specs" ${state.expanded ? 'open' : ''}><summary>Características ${icon('ChevronDown', 18)}</summary><dl>${specs}</dl></details>
    ${p.category === 'celulares' ? `<button class="compare-link" data-act="compare" data-id="${p.id}">${icon('Columns2', 18)} Comparar con otro celular ${icon('ArrowRight', 17)}</button>` : ''}
  </div>`;
  const related = `<div class="related"><h4>${p.category === 'celulares' && !order ? 'Para tu ' + p.name : 'También te puede interesar'}</h4>
    <div class="pairs">${p.pair.map((x) => lineItem(catalog.get(x))).join('')}</div></div>`;
  const foot = order
    ? cta('Simular consulta', 'request', 'ArrowRight')
    : totalInCart >= 9
      ? cta('Ver carrito · Límite de 9 unidades', 'cart', 'ShoppingCart', 'buy-button')
      : `<div class="add-row">${counter(qty, 'detail-qty', '', 9 - totalInCart)}<button class="buy-button" data-act="add"><span>Agregar <span class="wide">al carrito</span></span> ${money(qty * p.price)} ${icon('ShoppingCart', 20)}</button></div>`;
  return frame(
    'Ficha de producto',
    `<div class="pdp">${gallery}${details}${related}</div>`,
    foot,
    'product-panel',
    favorite(p, v, 'header-fav'),
  );
}
function renderZoom(state) {
  const { id, v, view } = state,
    p = catalog.get(id),
    o = p.variants[v];
  return frame(
    p.name,
    `<div class="zoom-zone">${img(o.views[view], photoName(p, v), '', true)}</div>`,
    o.views.length > 1
      ? `<div class="zoom-controls"><button aria-label="Foto anterior" data-act="view-step" data-step="-1" class="round">${icon('ArrowLeft')}</button><span>${view + 1} / ${o.views.length} · ${o.name}</span><button aria-label="Foto siguiente" data-act="view-step" data-step="1" class="round">${icon('ArrowRight')}</button></div>`
      : '',
    'zoom-panel',
  );
}
function renderStory({ i, index }) {
  const s = stories[i],
    p = catalog.get(s.id),
    [key, ttl, caption] = s.frames[index];
  return frame(
    s.title,
    `<div class="story-view">
  <div class="story-image" data-key="${key}">${img(key, ttl, '', true)}
    <div class="mini-progress">${s.frames.map((f, n) => `<i class="${n === index ? 'active' : ''}"></i>`).join('')}</div>
    <button class="story-hotspot" aria-label="Ver ${displayName(p)}" data-act="story-product"><span class="target">${icon('Plus', 20)}</span></button>
    <div class="caption"><span class="eyebrow">${digits(index + 1)} / ${digits(s.frames.length)}</span><h3>${ttl}</h3><p>${caption}</p></div>
    <button data-act="frame" data-step="-1" aria-label="Foto anterior" class="round left">${icon('ChevronLeft', 20)}</button>
    <button data-act="frame" data-step="1" aria-label="Foto siguiente" class="round right">${icon('ChevronRight', 20)}</button>
  </div></div>`,
    `<button class="story-product" data-act="story-product"><span class="mini-pic">${img(p.variants[0].image, '', '', true)}</span><span><small>${p.brand}</small><b>${p.name}</b></span><strong>Ver producto</strong><i>${icon('ArrowRight', 20)}</i></button>`,
    'story-panel',
  );
}
function renderCompare(s) {
  const pair = s.pair.map((id) => catalog.get(id));
  const cards = pair
    .map(
      (p, i) => `<div class="compare-item">
    <div>${img(p.variants[0].image, p.name, '', true)}</div>
    <strong class="eyebrow">${p.brand}</strong>
    <label class="compare-select"><select aria-label="Celular ${i + 1}" data-slot="${i}">${phones.map((o) => `<option value="${o.id}" ${o.id === p.id ? 'selected' : ''} ${o.id === pair[1 - i].id ? 'disabled' : ''}>${o.name}</option>`).join('')}</select>${icon('ChevronDown', 16)}</label>
    <strong>${money(p.price)}</strong></div>`,
    )
    .join('');
  const rows = ['Pantalla', 'Almacenamiento', 'Cámara principal', 'Red', 'Conector']
    .map(
      (k) =>
        `<tr><th colspan="2">${k}</th></tr><tr>${pair.map((p) => `<td>${p.specs[k]}</td>`).join('')}</tr>`,
    )
    .join('');
  const actions = pair
    .map((p) =>
      cta(
        'Ver ficha',
        'product',
        'ArrowRight',
        'dark-button',
        `data-id="${p.id}" aria-label="Ver ficha de ${p.name}"`,
      ),
    )
    .join('');
  return frame(
    'Comparar celulares',
    `<div class="compare-grid">${cards}</div><table class="compare-table" aria-label="Características de cada celular"><tbody>${rows}</tbody></table><p class="micro">Precios de ejemplo. Las pulgadas corresponden a la diagonal de la pantalla completa.</p>`,
    `<div class="compare-grid">${actions}</div>`,
    'compare-panel',
  );
}
function renderFilters(s) {
  const f = s.draft;
  const group = (title, type, items, all) =>
    `<fieldset class="group"><legend>${title}</legend><div class="chips">${[['', all], ...items].map(([key, name]) => `<button class="chip" data-act="filter-option" data-key="${type}" data-value="${key}" aria-pressed="${key === f[type]}">${name}</button>`).join('')}</div></fieldset>`;
  const qty = selectProducts(f).length;
  return frame(
    'Filtros',
    `${f.q ? `<button class="filter-token" data-act="filter-option" data-key="q" data-value=""><span>${html(f.q)}</span>${icon('X', 16)}</button>` : ''}
  ${group(
    'Categoría',
    'cat',
    categories.map((c) => [c.id, c.name]),
    'Todas',
  )}
  ${group(
    'Marca',
    'brand',
    brands.map((b) => [b, b]),
    'Todas',
  )}
  ${group('Precio de ejemplo', 'price', bands, 'Cualquiera')}`,
    `<div class="filter-footer">${subButton('Limpiar', 'clear-draft')}${cta(qty === 0 ? 'Sin resultados' : `Ver ${qty} producto${qty !== 1 ? 's' : ''}`, 'apply', null, 'dark-button', qty ? '' : 'disabled')}</div>`,
    'filters-panel',
  );
}
function renderSaved() {
  const n = bag.favorites.length;
  const rows = bag.favorites
    .map((key) => {
      let { p, v } = identify(key);
      return `<div class="save-item">${lineItem(p, v)}${favorite(p, v)}</div>`;
    })
    .join('');
  return frame(
    `Mis favoritos (${n})`,
    n
      ? rows +
          `<p class="micro">Precios de ejemplo. ${memoryOnly ? 'Guardados solo en esta sesión.' : 'Tus favoritos se guardan en este navegador.'}</p>`
      : empty(
          'Heart',
          'Tu lista está vacía',
          'Toca el corazón de un producto para tenerlo a mano.',
          'browse',
          'Explorar catálogo',
        ),
    n ? cta('Seguir explorando', 'close', 'ArrowRight') : '',
  );
}
function renderLocation(s) {
  const pick = s.mode === 'pickup';
  const modes = [
    ['delivery', 'Delivery en moto', 'Motorbike'],
    ['pickup', 'Retiro', 'Store'],
  ];
  const buttons = modes
    .map(
      ([id, t, symbol]) =>
        `<button data-act="mode" data-mode="${id}" aria-pressed="${id === s.mode}">${icon(symbol, 20)}${t}</button>`,
    )
    .join('');
  const list = [...new Set(zones.map((z) => z.region))]
    .map(
      (region) => `<div class="zone-group"><h3>${region}</h3>
   ${zones
     .filter((z) => z.region === region)
     .map(
       (z) =>
         `<button data-act="zone" data-zone="${z.id}" aria-pressed="${s.zone === z.id}"><i></i><span>${pick ? 'Punto de retiro · ' : ''}${z.name}</span><b>${pick ? 'Sin costo' : priceText(z.fee)}</b></button>`,
     )
     .join('')}</div>`,
    )
    .join('');
  return frame(
    'Elige tu entrega',
    `<div class="modes">${buttons}</div>
    <p class="muted">Zonas y tarifas de ejemplo. ${pick ? 'Elige un punto para simular el retiro.' : 'Selecciona una zona para calcular el delivery.'}</p>${list}
    <p class="micro">No necesitas ingresar una dirección. Para un envío real, la tienda debe confirmar la cobertura y el tamaño del paquete.</p>`,
    cta(
      'Confirmar ' + (pick ? 'retiro' : 'zona'),
      'select-zone',
      'Check',
      'dark-button',
      !s.zone ? 'disabled' : '',
    ),
  );
}
function totals() {
  const fee = shipping();
  return `<dl class="totals"><div><dt>Subtotal</dt><dd>${money(subtotal())}</dd></div><div><dt>${isPickup() ? 'Retiro' : 'Delivery en moto'}</dt><dd>${fee === undefined ? 'Por calcular' : fee === 0 ? 'Sin costo' : money(fee)}</dd></div>
    <div><dt>${fee === undefined ? 'Total sin delivery' : 'Total estimado'}</dt><dd>${money(subtotal() + (fee || 0))}</dd></div></dl>`;
}
function cartRows(edit) {
  return Object.entries(bag.cart)
    .map(([key, n]) => {
      const { p, v } = identify(key),
        o = p.variants[v];
      return `<div class="cart-line">
    <button aria-label="Ver ${html(photoName(p, v))}" data-act="product" data-id="${p.id}" data-v="${v}" class="mini-pic">${img(o.image, '', '', true)}</button>
    <div class="cart-text">
      <div class="cart-head"><h3>${displayName(p)}</h3>${!edit ? '' : `<button aria-label="Eliminar ${html(photoName(p, v))}" data-act="remove" data-key="${key}">${icon('Trash2', 17)}</button>`}</div>
      <small>${lineDescription(p, v)}</small>
      <div class="cart-bottom">${edit ? counter(n, 'cart-qty', key) : `<span>${n} × ${money(p.price)}</span>`}<b>${money(n * p.price)}</b></div>
    </div></div>`;
    })
    .join('');
}
function renderCart() {
  const n = count();
  return frame(
    'Carrito' + (n ? ' (' + n + ')' : ''),
    !n
      ? empty(
          'ShoppingCart',
          'Tu carrito está vacío',
          'Agrega un producto para simular tu pedido.',
          'browse',
          'Ver catálogo',
        )
      : `<p class="notice">${icon('Info', 17)} Precios de ejemplo. No se realizarán cobros.</p>${cartRows(true)}${destinationCard()}${totals()}`,
    n
      ? cta(
          currentZone() ? 'Revisar pedido' : 'Elegir entrega',
          'checkout',
          'ArrowRight',
          'buy-button',
        ) + subButton('Seguir comprando', 'close')
      : '',
    'cart-panel',
  );
}
function renderReview() {
  if (!count()) return renderCart();
  return frame(
    'Revisa tu pedido',
    `<p class="notice">${icon('Info', 18)} Esta simulación no reserva productos ni genera cobros o entregas.</p>
  ${destinationCard()}${cartRows(false)}${totals()}`,
    cta('Simular pedido', 'finish', 'Check', 'buy-button') + subButton('Editar carrito', 'edit-cart'),
    'cart-panel',
  );
}
function renderRequest(s) {
  const p = catalog.get(s.id);
  return frame(
    'Consulta por encargo',
    `<div class="special">${img(p.variants[0].image, p.name, '', true)}
    <span class="eyebrow">Samsung</span><h3>${p.name}</h3><p>${p.description} · ${p.variants[0].name}</p></div>
    <p class="muted">En una consulta real, la tienda confirmaría precio, disponibilidad y fecha de entrega. Esta prueba no envía mensajes ni añade el equipo al carrito.</p>`,
    cta('Simular consulta', 'simulate-request', 'ArrowRight'),
  );
}
function renderDone(s) {
  const request = s.type === 'requested';
  return frame(
    'GUUAO TECH',
    `<div class="done">
  <span>${icon('Check', 40)}</span>
  <h3>${request ? 'Consulta simulada' : 'Prueba completada'}</h3>
  <p>${request ? 'Galaxy S26 Ultra · 256 GB. No se enviaron mensajes ni se agregó el celular al carrito.' : 'El pedido es de ejemplo. No se ha realizado ningún cobro, reserva ni envío.'}</p>
  ${request ? '' : `<div class="receipt"><b>${s.units} ${s.units === 1 ? 'artículo' : 'artículos'} · ${money(s.total)}</b><span>${s.where}</span></div>`}
  </div>`,
    cta('Volver a la tienda', 'close', 'ArrowRight'),
  );
}
function renderInformation() {
  return frame(
    'Sobre la demo',
    `<div class="explain"><h3>GUUAO TECH</h3><p>Explora la tienda, compara celulares y prueba el carrito. Las fotos de ambiente pueden incluir accesorios que se venden aparte.</p>
 <h4>Entrega y precios</h4><p>Los precios, el surtido, las zonas y las tarifas son ilustrativos. No hay conexión a inventario, pagos ni despacho. Los equipos por encargo tienen su propia consulta simulada.</p>
 <h4>En este dispositivo</h4><p>${memoryOnly ? 'Los datos están en memoria y se pierden al recargar.' : 'Tu carrito, favoritos y zona se guardan en este navegador.'} No pedimos tus datos personales.</p></div>`,
    cta('Entendido', 'close', 'Check'),
  );
}
const views = {
  product: renderProduct,
  zoom: renderZoom,
  story: renderStory,
  compare: renderCompare,
  filter: renderFilters,
  saved: renderSaved,
  location: renderLocation,
  cart: renderCart,
  review: renderReview,
  request: renderRequest,
  done: renderDone,
  requested: renderDone,
  info: renderInformation,
};
