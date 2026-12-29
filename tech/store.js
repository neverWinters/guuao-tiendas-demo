'use strict';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const escapeText = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );
const html = escapeText;
const fold = (value) =>
  String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^0-9a-z]+/g, ' ')
    .trim();
const icon = (name, size = 22) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
const priceText = (n) =>
  n == null ? 'Por encargo' : 'US$ ' + n.toLocaleString('es-VE', { maximumFractionDigits: 2 });
const money = (n) => `<span class="money">${priceText(n)}</span>`;
const digits = (n) => String(n).padStart(2, '0');
const img = (key, alt, classes = '', eager = false) =>
  `<img src="media/${key}.webp" alt="${html(alt)}" class="${classes}" ${eager ? 'loading="eager"' : 'loading="lazy"'} decoding="async" draggable="false">`;
const category = (id) => categories.find((c) => c.id === id);
const sku = (id, v = 0) => id + ':' + v;
const identify = (key) => {
  let [id, index] = key.split(':');
  return { p: catalog.get(id), v: Number(index) };
};
const photoName = (p, v = 0) => p.brand + ' ' + p.name + ' · ' + p.variants[v].name;
const lineDescription = (p, v) =>
  [...new Set([p.variants[v].name, ...p.description.split(' · ')])].join(' · ');
const displayName = (p) =>
  p.brand === 'JBL' || p.name.startsWith('Watch SE') ? p.brand + ' ' + p.name : p.name;
const storeKey = 'guuao-tech:demo-v1';
let memoryOnly = false;
function readBag() {
  let data;
  try {
    data = JSON.parse(localStorage.getItem(storeKey)) || {};
  } catch {
    data = {};
    memoryOnly = true;
  }
  const valid = (key) => {
    if (typeof key !== 'string') return false;
    const { p, v } = identify(key);
    return !!(p?.variants[v] && sku(p.id, v) === key);
  };
  const favorites = Array.isArray(data?.favorites) ? [...new Set(data.favorites.filter(valid))] : [];
  const cart = {};
  for (const [key, qty] of Object.entries(data?.cart || {})) {
    if (valid(key) && identify(key).p.price !== null && Number.isInteger(qty) && qty > 0 && qty <= 9)
      cart[key] = qty;
  }
  return {
    cart,
    favorites,
    zone: zones.find((z) => z.id === data.zone)?.id || '',
    mode: data.mode === 'pickup' ? 'pickup' : 'delivery',
  };
}
let bag = readBag();
const currentZone = () => zones.find((z) => z.id === bag.zone);
const isPickup = () => bag.mode === 'pickup';
const count = () => Object.values(bag.cart).reduce((a, b) => a + b, 0);
const subtotal = () =>
  Object.entries(bag.cart).reduce((sum, [key, n]) => sum + n * identify(key).p.price, 0);
const shipping = () => (isPickup() ? 0 : currentZone()?.fee);
const isSaved = (id, v = 0) => bag.favorites.includes(sku(id, v));
const shortName = (id, v = 0) => photoName(catalog.get(id), v);
let scene = 0;
const defaults = () => ({ cat: '', q: '', brand: '', price: '', order: 'featured', limit: 8 });
let filter = defaults();
let messageTimer;
const selections = {};
const manualChoice = {};
function syncCard(id, v) {
  selections[id] = v;
  manualChoice[id] = fold(filter.q);
  const par = $('[data-pid="' + id + '"]');
  if (!par) return;
  const active = par.contains(origin) ? origin?.className : null;
  par.outerHTML = card(catalog.get(id), v);
  if (active) origin = $('[data-pid="' + id + '"] .' + String(active).split(' ')[0]);
}
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function announce(text) {
  $('#live').textContent = text;
}
function note(text) {
  const parent = $('#panel').open ? $('#panel') : document.body;
  let n = parent.querySelector('.message');
  if (!n) {
    n = document.createElement('div');
    n.className = 'message';
    n.setAttribute('role', 'status');
    parent.append(n);
  }
  $$('.message').forEach((el) => el.classList.remove('visible'));
  clearTimeout(messageTimer);
  n.textContent = text;
  n.classList.add('visible');
  messageTimer = setTimeout(() => n.classList.remove('visible'), 2400);
}
function save() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(bag));
  } catch {
    memoryOnly = true;
  }
  renderNav();
}
function syncHeader() {
  window.GuuaoHeader.sync({
    saved: bag.favorites.length,
    cart: count(),
    filtered: !!(filter.cat || filter.q || filter.brand || filter.price || filter.order !== 'featured'),
    point: currentZone()?.name || '',
    pickup: isPickup(),
  });
}
function renderNav() {
  syncHeader();
  const n = count();
  $('.cart-mobile').dataset.act = n ? 'cart' : 'browse';
  $('#cart-label').textContent = n ? `Ver carrito (${n})` : 'Ver productos';
  $('#cart-mobile-total').textContent = n ? priceText(subtotal()) : '';
  $('#cart-mobile-icon').innerHTML = icon(n ? 'ShoppingCart' : 'ArrowDown');
  $$('[data-act="favorite"]').forEach((el) => {
    const id = el.dataset.id,
      v = Number(el.dataset.v),
      active = isSaved(id, v);
    el.setAttribute('aria-pressed', String(active));
    el.setAttribute(
      'aria-label',
      (active ? 'Quitar de favoritos ' : 'Guardar en favoritos ') + shortName(id, v),
    );
  });
}
const arrowLink = (label, act, dir = 'ArrowRight', attrs = '') =>
  `<button class="action-link" data-act="${act}" ${attrs}><span>${label}</span><i>${icon(dir, 21)}</i></button>`;
const hotspot = (s, label) =>
  `<button data-act="product" data-id="${s.id}" data-v="0" class="spot" aria-label="Ver ${html(label)}"><span class="target">${icon('Plus', 19)}</span><strong>${html(label)}</strong></button>`;
function renderHero(change = false) {
  const s = slides[scene],
    p = catalog.get(s.id),
    h = $('#hero');
  h.dataset.slide = scene;
  $('#hero-content').innerHTML = `<div class="art art-${scene} ${change ? 'fade-in' : ''}">
    <button class="hero-visual" tabindex="-1" data-act="product" data-id="${s.id}" aria-label="Ver ${html(p.name)}"><img src="media/${s.img}.webp" fetchpriority="high" draggable="false" alt="${html(s.alt)}"></button></div>
    <div class="wrap hero-inner ${change ? 'fade-in' : ''}">
      <div class="hero-copy">
        <div class="kicker${scene === 0 ? ' tech-kicker' : ''}">${scene === 0
          ? `<img class="tech-brand" src="media/guuao-tech.webp" alt="GUUAO TECH" width="898" height="138">${icon('BadgeCheck', 18)}<span class="tech-official">${s.tag}</span><small class="demo-label">Demo</small>`
          : `<i></i>${s.tag}`}</div>
        <h1>${s.title[0]}<br>${s.title[1]}<span>.</span></h1>
        <p>${s.text}</p>
        ${arrowLink(s.action, s.category ? 'category' : 'all', 'ArrowDown', s.category ? 'data-cat="' + s.category + '"' : '')}
      </div>
      ${hotspot(s, displayName(p))}
    </div>`;
  const progress = $('#progress');
  if (!progress.children.length) {
    // Los cuatro indicadores conservan el mismo tamaño visual. En móvil se toca o
    // desliza el conjunto con un único control nativo de 53 × 44 px.
    progress.innerHTML = `<span></span><div class="tracks">${slides.map((sl, i) =>
      `<button data-act="slide" data-i="${i}" aria-label="Portada ${i + 1}. ${sl.title.join(' ')}"><i></i></button>`,
    ).join('')}<div class="touch-track">
      ${slides.map(() => '<i aria-hidden="true"></i>').join('')}
      <input id="scene-range" type="range" min="1" max="${slides.length}" step="1" aria-label="Portada">
    </div></div><span>${digits(slides.length)}</span>`;
  }
  progress.firstElementChild.textContent = digits(scene + 1);
  $$('.tracks button').forEach((btn, i) => btn.setAttribute('aria-pressed', String(scene === i)));
  $$('.touch-track i').forEach((mark, i) => mark.classList.toggle('active', i === scene));
  const slider = $('#scene-range');
  slider.value = String(scene + 1);
  slider.setAttribute('aria-valuetext', `${scene + 1} de ${slides.length}. ${s.title.join(' ')}`);
  if (change) announce(`Portada ${scene + 1} de ${slides.length}. ${s.title.join(' ')}`);
}
function renderCategories() {
  $('#category-list').innerHTML = categories
    .map(
      (
        c,
      ) => `<button class="category c-${c.id}" data-act="category" data-cat="${c.id}" aria-pressed="${filter.cat === c.id}">
    <span class="category-img">${img(c.image, '', '', true)}</span><b>${c.name}</b></button>`,
    )
    .join('');
}
function favorite(p, v, extra = '') {
  const active = isSaved(p.id, v);
  return `<button class="fav ${extra}" data-act="favorite" data-id="${p.id}" data-v="${v}" aria-pressed="${active}" aria-label="${active ? 'Quitar de favoritos' : 'Guardar en favoritos'} ${html(photoName(p, v))}">${icon('Heart', 20)}</button>`;
}
function card(p, v = 0) {
  const opt = p.variants[v],
    order = p.price === null,
    attrs = `data-act="product" data-id="${p.id}" data-v="${v}"`;
  return `<article class="product-card" data-pid="${p.id}">
    <div class="stage">
      <button ${attrs} class="card-img" aria-label="Abrir ${html(photoName(p, v))}">${img(opt.image, photoName(p, v))}</button>
      ${favorite(p, v)}
      ${p.variants.length > 1 ? `<div class="swatches">${p.variants.map((o, i) => swatch(p, i, v, 'pick')).join('')}</div>` : ''}
    </div>
    <div class="product-data">
      <span class="eyebrow">${p.brand}</span>
      <h3><button ${attrs}>${p.name}</button></h3>
      <p>${p.description}${p.variants.length > 1 ? ' · ' + opt.name : ''}</p>
    </div>
    <div class="card-foot">
      <b>${order ? 'A cotizar' : money(p.price)}</b>
      <button class="card-button" ${attrs} aria-label="${order ? 'Consultar' : 'Ver más'} · ${html(photoName(p, v))}">${order ? 'Consultar' : 'Ver más'}${icon('ArrowRight', 16)}</button>
    </div>
  </article>`;
}
function swatch(p, i, v, act) {
  let o = p.variants[i];
  return `<button data-act="${act}" data-id="${p.id}" data-v="${i}" class="swatch" title="${o.name}" aria-label="${p.name}, ${o.name}" aria-pressed="${i === v}"><i style="background:${o.color}"></i></button>`;
}
let feature = 0;
const pairs = [
  { i: 1, frame: 1, label: 'Graba al caminar', copy: 'Una cámara de bolsillo con pantalla giratoria.' },
  {
    i: 0,
    frame: 1,
    label: 'Lleva tu música',
    copy: 'Solo 9,4 cm de ancho y un asa para llevarla contigo.',
  },
  { i: 2, frame: 1, label: 'Sal de ruta', copy: 'Dos pantallas para encuadrar desde cualquier lado.' },
  { i: 3, frame: 0, label: 'Viaja con carga', copy: 'Dos puertos USB-C para cargar tus equipos.' },
];
function editorial() {
  const f = pairs[feature],
    s = stories[f.i],
    p = catalog.get(s.id),
    o = p.variants[0],
    frame = s.frames[f.frame];
  return `<aside class="duo" aria-label="En uso y en estudio" aria-roledescription="carrusel">
    <div class="duo-images">
      <button class="duo-photo" data-act="story" data-i="${f.i}" data-frame="${f.frame}" aria-label="En uso · Ver historia de ${html(displayName(p))}">
        ${img(frame[0], frame[1])}<span>En uso</span><i>${icon('GalleryHorizontal', 19)}</i></button>
      <button class="duo-product" data-act="product" data-id="${p.id}" aria-label="Producto · Ver ${html(displayName(p))} en estudio">
        ${img(o.image, photoName(p))}<span>Producto</span><i>${icon('Plus', 18)}</i></button>
    </div>
    <div class="duo-details">
      <div class="duo-head">
        <span class="kicker"><i></i>${f.label}</span>
        <div class="duo-nav"><button data-act="pair" data-step="-1" aria-label="Destacado anterior">${icon('ChevronLeft', 18)}</button><span>${feature + 1} / ${pairs.length}</span><button data-act="pair" data-step="1" aria-label="Destacado siguiente">${icon('ChevronRight', 18)}</button></div>
      </div>
      <div class="duo-copy"><h3>${p.brand} ${p.name}</h3><p>${f.copy}</p></div>
      ${arrowLink('Ver producto', 'product', 'ArrowRight', 'data-id="' + p.id + '"')}
    </div>
  </aside>`;
}
const bands = [
  ['under', 'Hasta US$ 50', (n) => n !== null && n <= 50],
  ['middle', 'Más de US$ 50 a US$ 250', (n) => n > 50 && n <= 250],
  ['over', 'Más de US$ 250', (n) => n > 250],
];
const brands = [...new Set(products.map((p) => p.brand))].sort((a, b) => a.localeCompare(b));
const searchTerms = {
  'apple-20w': 'cargador 20w pared adaptador',
  'samsung-25w': 'cargador 25w pared adaptador',
  'cable-usb-c': 'usb c usb c',
  'cable-usb-a': 'usb a usb c',
  'powerstation-10k': 'cargador portatil batería externa usb c',
  'powerstation-20k': 'cargador portatil batería externa usb c',
  'go-4': 'go4',
  'clip-5': 'clip5',
  'watch-se-3': 'reloj se3',
  'airpods-4': 'air pods',
  'galaxy-s26-ultra': 's26ultra',
};
const connectors = {
  'apple-20w': 'iphone 17 pro max ipad',
  'samsung-25w': 'galaxy a57 a37 s26 ultra',
  'cable-usb-c': 'iphone 17 pro max ipad samsung galaxy a57 a37',
  'cable-usb-a': 'redmi note 15',
};
function tokenize(s) {
  return fold(s)
    .replace(/\busb\s*([ac])\b/g, 'usb$1')
    .replace(/\b(iphone|ipad|galaxy|note|redmi|airpods|go|clip)(?=\d)/g, '$1 ')
    .replace(/\b(\d+)\s*(gb|mah|w|mp)\b/g, '$1$2')
    .replace(/\b(10|20) 000\s*(?:mah)?\b/g, (_, num) => num + '000mah')
    .replace(/\b(?:de|el|mi|con|la|los|las|del|para|un|una|y|en|a|al)\b/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}
const aliases = {
  charger: 'cargador',
  cargadores: 'cargador',
  telefonos: 'telefono',
  celulares: 'celular',
  cables: 'cable',
  speakers: 'speaker',
  fundas: 'funda',
  protectores: 'protector',
  cornetas: 'corneta',
  parlantes: 'parlante',
  cases: 'case',
  camaras: 'camara',
  relojes: 'reloj',
  headphones: 'audifonos',
  earphones: 'audifonos',
  earbuds: 'audifonos',
  powerbank: 'powerbank',
  forros: 'forro',
  adaptadores: 'adaptador',
  baterias: 'bateria',
  bocinas: 'corneta',
  bocina: 'corneta',
};
const words = (s) => tokenize(s).map((w) => aliases[w] || w);
const searchIndex = new Map(
  products.map((p) => {
    const c = category(p.category);
    const line = [
      p.brand,
      p.name,
      p.description,
      p.tags,
      c.name,
      c.terms,
      p.variants.map((v) => v.name).join(' '),
      searchTerms[p.id] || '',
      p.category === 'forros' ? 'estuche protector funda' : '',
      p.category === 'carga' ? 'usb' : '',
      p.price === null ? 'encargo' : '',
      p.name.replaceAll(' ', ''),
      p.brand + ' ' + p.name,
      p.specs.Red || '',
      p.specs.Almacenamiento || '',
    ].join(' ');
    return [p.id, words(line)];
  }),
);
function matches(p, q) {
  if (!q.trim()) return true;
  const tokens = words(q),
    hay = [...searchIndex.get(p.id)];
  if (
    connectors[p.id] &&
    tokens.some((t) => ['cable', 'cargador', 'adaptador', 'accesorios', 'carga'].includes(t))
  )
    hay.push(...words(connectors[p.id]));
  if (!tokens.length) return false;
  if (
    p.id === 'forro-max' &&
    tokens.includes('17') &&
    !tokens.includes('max') &&
    !tokens.includes('pro') &&
    tokens.some((t) => ['forro', 'case', 'protector', 'funda', 'estuche'].includes(t))
  )
    return false;
  if (p.id === 'cable-usb-a' && tokens.filter((t) => t === 'usbc').length > 1) return false;
  return tokens.every((w) =>
    hay.some((t) => (w.length <= 2 || /^usb[ac]$/.test(w) ? t === w : t.startsWith(w))),
  );
}
function matchedVariant(p, q) {
  const term = fold(q);
  if (manualChoice[p.id] === term && p.variants[selections[p.id]]) return selections[p.id];
  const v = p.variants.findIndex((o) =>
    fold(o.name)
      .split(' ')
      .some((c) => c.length >= 3 && term.split(' ').includes(c)),
  );
  return v >= 0 ? v : selections[p.id] || 0;
}
function selectProducts(f = filter) {
  const band = bands.find((b) => b[0] === f.price);
  const res = products.filter(
    (p) =>
      (!f.cat || p.category === f.cat) &&
      (!f.brand || p.brand === f.brand) &&
      (!band || band[2](p.price)) &&
      matches(p, f.q),
  );
  if (f.order === 'name') res.sort((x, y) => x.name.localeCompare(y.name, 'es'));
  if (['low', 'high'].includes(f.order))
    res.sort((x, y) =>
      x.price === null
        ? 1
        : y.price === null
          ? -1
          : (x.price - y.price) * (f.order === 'high' ? -1 : 1),
    );
  return res;
}
function empty(iconName, heading, text, action, label) {
  return `<div class="empty">${icon(iconName, 42)}<h3>${heading}</h3><p>${text}</p><button class="dark-button" data-act="${action}">${label} ${icon('ArrowRight', 18)}</button></div>`;
}
function categoryScene(list) {
  const scene = categoryScenes[filter.cat];
  if (!scene || list.length !== 2 || filter.q || filter.price || filter.brand) return '';
  const p = list.find((item) => item.id === scene.id);
  if (!p || !p.variants[0].views.includes(scene.photo)) return '';
  const label = p.brand + ' ' + p.name;
  return `<button class="category-scene scene-${filter.cat}" data-act="product"
    data-id="${p.id}" data-photo="${scene.photo}" aria-label="${html(scene.line)}. ${html(label)} en uso">
    ${img(scene.photo, '')}
    <span class="scene-copy"><strong>${html(scene.line)}<span>.</span></strong>
      <span class="action-link"><span>${html(label)}</span><i>${icon('ArrowUpRight', 20)}</i></span>
    </span></button>`;
}
function renderCatalog() {
  let list = selectProducts(),
    c = category(filter.cat),
    some = filter.cat || filter.q || filter.brand || filter.price;
  $('#search').value = filter.q;
  $('form.search button.clear').hidden = !filter.q;
  syncHeader();
  $('#order').value = filter.order;
  $('#order-text').textContent = $('#order').selectedOptions[0].textContent;
  $('#products-title').innerHTML =
    (filter.q ? 'Resultados' : c?.name || 'Todos los productos') + ` <small>(${list.length})</small>`;
  const labels = {
    cat: c?.name,
    q: filter.q ? '“' + filter.q + '”' : '',
    brand: filter.brand,
    price: bands.find((b) => b[0] === filter.price)?.[1],
  };
  $('#filter-list').innerHTML =
    Object.entries(labels)
      .filter(([k, t]) => !!t)
      .map(
        ([k, t]) =>
          `<button class="filter-token" data-act="unset" data-key="${k}" aria-label="Quitar filtro ${html(t)}"><span>${html(t)}</span>${icon('X', 15)}</button>`,
      )
      .join('') + (some ? '<button data-act="all" class="reset">Limpiar todo</button>' : '');
  $('#filters').classList.toggle('selected', !!some);
  $$('.category').forEach((el) =>
    el.setAttribute('aria-pressed', String(el.dataset.cat === filter.cat)),
  );
  $('#products').innerHTML = list.length
    ? list
        .slice(0, filter.limit)
        .map(
          (p, i) =>
            (!some && filter.order === 'featured' && i === 4 ? editorial() : '') +
            card(p, matchedVariant(p, filter.q)),
        )
        .join('') + categoryScene(list)
    : empty(
        'Search',
        'Sin resultados',
        'Prueba otra marca o cambia los filtros.',
        'all',
        'Ver todo el catálogo',
      );
  $('#load').innerHTML =
    list.length > filter.limit
      ? `<button class="pill more" data-act="more">Mostrar más ${icon('Plus', 19)}</button><small>${filter.limit} de ${list.length} productos</small>`
      : '';
  announce(list.length + ' productos');
}
function renderStories() {
  $('#story-list').innerHTML = stories
    .map(
      (s, i) =>
        `<button data-act="story" data-i="${i}" class="story-card">${img(s.frames[0][0], s.frames[0][1])}<span class="story-meta">${icon('GalleryHorizontal', 16)} ${s.frames.length} fotos</span><span class="story-label">${s.title}${icon('ArrowUpRight')}</span></button>`,
    )
    .join('');
}
function suggestions() {
  const val = $('#search').value.trim(),
    box = $('#matches');
  $('form.search button.clear').hidden = !val;
  const list = val ? products.filter((p) => matches(p, val)) : products;
  const first = list.slice(0, 4);
  box.innerHTML =
    `<div class="suggest-head"><strong>${val ? 'Resultados' : 'Explora la tienda'} <small>· Demo</small></strong><button data-act="dismiss" aria-label="Cerrar sugerencias">${icon('X', 18)}</button></div>` +
    first.map((p) => lineItem(p, matchedVariant(p, val))).join('') +
    (list.length
      ? `<button data-act="results" class="suggest-bottom">${val ? 'Ver resultados (' + list.length + ')' : 'Ver todo el catálogo'} ${icon('ArrowRight', 18)}</button>`
      : `<p>No encontramos coincidencias. Prueba “JBL” o “iPhone”.</p><button data-act="all" class="suggest-bottom">Ver catálogo ${icon('ArrowRight', 18)}</button>`);
  box.hidden = false;
  $('.pager').inert = true;
}
function hideSearch() {
  $('#matches').hidden = true;
  $('.pager').inert = false;
  $('#search').value = filter.q;
  $('form.search button.clear').hidden = !filter.q;
}
function lineItem(p, v = 0) {
  return `<button class="row-item" data-act="product" data-id="${p.id}" data-v="${v}">
    <span class="mini-pic">${img(p.variants[v].image, '')}</span>
    <span class="item-text"><b>${displayName(p)}</b><small>${lineDescription(p, v)}</small></span>${money(p.price)}${icon('ChevronRight', 16)}
  </button>`;
}
