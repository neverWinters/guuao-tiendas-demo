'use strict';
const $ = (q, node = document) => node.querySelector(q);
const $$ = (q, node = document) => Array.from(node.querySelectorAll(q));
const esc = (v = '') =>
  String(v).replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
  );
const norm = (x) =>
  String(x)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/×/g, 'x')
    .replace(/[,\.]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const compact = (x) => norm(x).replaceAll(' ', '');
const match = (v, q) => {
  const a = norm(v);
  return (
    a.replaceAll(' ', '').includes(compact(q)) ||
    norm(q)
      .split(' ')
      .every((t) => a.includes(t))
  );
};
const usd = (n) => 'US$ ' + Number(n).toLocaleString('de-DE', { maximumFractionDigits: 2 });
const num = (n, d = 0) =>
  Number(n).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const z = (n) => String(n).padStart(2, '0');
const icon = (id, cls = '') =>
  `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ''}</svg>`;
const logo = `<svg class="wordmark" viewBox="0 0 145 28" fill="currentColor" aria-hidden="true" focusable="false">
<path d="M12.2838 12.4993V15.4121H20.6641V21.7307C19.0672 22.9948 16.356 24.2818 13.2748 24.2818C7.20546 24.2818 3.12734 19.9738 3.12734 13.5619V13.4902C3.12734 7.53959 7.4115 2.87789 12.8807 2.87789C16.7365 2.87789 18.8434 4.25279 20.5461 5.73914L20.9962 6.13146L23.0084 3.8237L22.5373 3.43308C19.5951 0.995417 16.8288 0.000938416 12.988 0.000938416C4.85832 0.000938416 0 6.89596 0 13.5619V13.6339C0 21.576 5.42921 27.123 13.2031 27.123C16.918 27.123 20.6518 25.6978 23.4478 23.2125L23.6488 23.0345V12.4993H12.2838Z"/>
<path d="M47.1748 0.429998V15.6745C47.1748 21.1784 44.4234 24.2096 39.4275 24.2096C34.4125 24.2096 31.5368 21.0336 31.5368 15.4955V0.429998H28.4805V15.6745C28.4805 22.7138 32.6475 27.0869 39.3558 27.0869C46.064 27.0869 50.2309 22.6316 50.2309 15.4594V0.429998H47.1748Z"/>
<path d="M74.3938 0.429998V15.6745C74.3938 21.1784 71.6424 24.2096 66.6462 24.2096C61.6313 24.2096 58.7555 21.0336 58.7555 15.4955V0.429998H55.6992V15.6745C55.6992 22.7138 59.8662 27.0869 66.5745 27.0869C73.2827 27.0869 77.4497 22.6316 77.4497 15.4594V0.429998H74.3938Z"/>
<path d="M99.0625 16.7971H87.7034L93.3983 4.32963L99.0625 16.7971ZM94.7121 0.251507H92.1587L79.9316 26.6934H83.1831L86.3709 19.6738H100.393L103.58 26.6934H106.939L94.7121 0.251507Z"/>
<path d="M131.445 13.5623V13.6337C131.445 19.6838 127.128 24.2464 121.405 24.2464C115.735 24.2464 111.294 19.5535 111.294 13.5623V13.4906C111.294 7.44017 115.61 2.87776 121.334 2.87776C127.003 2.87776 131.445 7.57112 131.445 13.5623ZM134.572 13.3475C134.502 5.72855 128.865 0.000680923 121.405 0.000680923C113.981 0.000680923 108.166 5.95761 108.166 13.5623V13.6337C108.166 21.3239 113.827 27.123 121.334 27.123C128.71 27.123 134.499 21.2411 134.572 13.7054C134.569 13.5901 134.578 13.4813 134.572 13.3475Z"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M121.37 20.2638C120.451 20.2859 119.761 19.4827 119.761 18.5193C119.761 17.5252 120.405 16.7753 121.37 16.7753C122.259 16.7753 122.979 17.5252 122.979 18.5193C122.979 19.4827 122.316 20.241 121.37 20.2638ZM121.37 15.2355C119.593 15.2355 118.152 16.7057 118.152 18.5191C118.152 20.3326 119.593 21.8027 121.37 21.8027C123.147 21.8027 124.588 20.3326 124.588 18.5191C124.588 16.7057 123.147 15.2355 121.37 15.2355Z"/>
<path d="M141.859 5.64686C140.492 5.63378 139.396 4.523 139.403 3.16027C139.411 1.80657 140.528 0.698669 141.877 0.706388C143.242 0.713975 144.347 1.82083 144.343 3.17492C144.339 4.54734 143.22 5.65994 141.859 5.64686ZM141.873 0.0915432C140.174 0.0853944 138.795 1.465 138.789 3.17702C138.783 4.86378 140.163 6.2566 141.845 6.26171C143.57 6.26668 144.954 4.89793 144.958 3.18356C144.961 1.47494 143.587 0.0982146 141.873 0.0915432Z"/>
<path d="M142.207 2.86472C141.894 2.87375 141.581 2.86747 141.263 2.86747V2.25093H141.546C141.756 2.25093 141.965 2.24988 142.175 2.25132C142.352 2.25237 142.485 2.37952 142.492 2.5505C142.499 2.71114 142.376 2.85988 142.207 2.86472ZM142.5 3.42371C142.922 3.27013 143.173 2.83307 143.092 2.39208C143.011 1.94677 142.633 1.63477 142.168 1.63281C141.684 1.63111 141.2 1.63242 140.715 1.63255C140.694 1.63255 140.673 1.63451 140.646 1.63595V4.71685H141.258V3.48415C141.391 3.48415 141.514 3.4869 141.637 3.48297C141.689 3.4814 141.719 3.49906 141.748 3.54249C141.995 3.91637 142.245 4.28816 142.492 4.66177C142.52 4.70468 142.549 4.72483 142.602 4.72247C142.7 4.71815 142.799 4.72129 142.898 4.72129H143.273C142.986 4.29077 142.708 3.87372 142.426 3.45118C142.456 3.43993 142.478 3.43156 142.5 3.42371Z"/>
</svg>`;
const key = document.body.dataset.store;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const isHome = key === 'home',
  isMed = key === 'insumos',
  isTire = key === 'cauchos',
  isAir = key === 'aires';
const C = STORES[key],
  products = isTire ? TIRES : isMed ? MEDICAL : AIRS;
const storeTitle = isHome ? 'GUUAO' : 'GUUAO ' + C.label;
const root = isHome ? './' : '../',
  link = (k = 'home') =>
    window.LOCAL_FILES ? window.LOCAL_FILES[k] : root + (k === 'home' ? '' : PAGES[k] + '/');
const media = (k) => window.LOCAL_MEDIA?.[k] || root + 'media/' + k + '.webp';
const photo = (k, alt = '', cls = '', priority = false) =>
  `<img src="${media(k)}" alt="${esc(alt)}" class="${cls}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" draggable="false">`;
const sprite = (k, i, alt = '') =>
  `<span class="sprite spr${i}" role="img" aria-label="${esc(alt)}"><img src="${media(k)}" alt="" draggable="false"></span>`;
const B = (act, inner, cls = '', label = '', attr = '') =>
  `<button type="button" data-a="${esc(act)}" class="${cls}"${label ? ` aria-label="${esc(label)}"` : ''} ${attr}>${inner}</button>`;
const IB = (act, name, label, cls = 'bare') => B(act, icon(name), cls, label);
const shortcut = (act, title, cls = '', what = 'ArrowRight') =>
  B(act, `<span>${title}</span>${icon(what)}`, 'text-link ' + cls);
const cta = (a, t, cls = 'primary', i = 'ArrowRight', attr = '') =>
  B(a, `<span>${t}</span>${i ? icon(i) : ''}`, cls, '', attr);
const getP = (id) => products.find((p) => p.id === id),
  getV = (id) => VEHICLES.find((v) => v.id === id);
const official = `<span class="official">${icon('BadgeCheck')}Tienda oficial</span><span class="tag-demo">Demo</span>`;
const brand = (home = false) =>
  `<a href="${link('home')}" class="brand" aria-label="${home ? 'GUUAO' : storeTitle + ' · Ver las tres tiendas'}">${logo}${home ? '' : `<span class="brand-sub">${C.tag}</span>`}</a>`;
const storeKey = 'guao.tiendas.1.' + key;
const loadData = (k, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch {
    return fallback;
  }
};
const persist = (k, x) => {
  try {
    localStorage.setItem(k, JSON.stringify(x));
  } catch {}
};
let city = '', saved = [], cart = [];
function restoreShopping() {
  city = loadData('guao.tiendas.1.ciudad', city);
  if (!CITIES.includes(city)) city = '';
  const ids = loadData(storeKey + '.favoritos', saved);
  saved = Array.isArray(ids) ? ids.filter((id) => getP(id)) : [];
  const rows = loadData(storeKey + '.lista', cart);
  cart = Array.isArray(rows)
    ? rows.filter((r) =>
        r &&
        (getP(r.id) || (!isMed && r.id === 'consulta')) &&
        Number.isInteger(r.qty) &&
        r.qty > 0 &&
        r.qty <= (r.settings ? 99999 : 999) &&
        typeof r.note === 'string' &&
        typeof r.caption === 'string',
      )
    : [];
}
restoreShopping();
let filter = '',
  query = '',
  order = 'standard',
  slide = 0,
  timer;
const count = () => cart.reduce((s, a) => s + a.qty, 0),
  total = () => cart.reduce((s, a) => s + a.qty * (getP(a.id)?.price || 0), 0);
const favorites = () => (saved.length ? `<span class="counter">${saved.length}</span>` : '');
const cartIcon = () => icon(isMed ? 'ShoppingCart' : 'ClipboardList');
function notify(t) {
  clearTimeout(timer);
  const n = $('#toast');
  n.textContent = t;
  n.classList.add('active');
  timer = setTimeout(() => n.classList.remove('active'), 2500);
}
function buildHome() {
  $('#app').innerHTML =
    `<div class="portal"><header class="portal-top wrap">${brand(true)}<div class="home-top-right">${icon('MapPin')}Venezuela <span class="tag-demo">Demo</span></div></header>
 <main class="wrap"><div class="portal-title"><div><small class="overline"><span></span>GUUAO &nbsp; / &nbsp; Nexa Trade</small><h1>Tiendas oficiales<span>.</span></h1></div><p>Importa Nexa Trade<br><b>Comercializa GUUAO</b></p></div>
 <div class="destinations">${Object.entries(STORES)
   .map(
     ([k, x]) =>
       `<a class="destination dest-${k}" href="${link(k)}">${photo(x.art, x.slides[0][7], '', true)}<div class="dest-title"><h2 aria-label="GUUAO ${x.name}">${x.name}</h2><p>${x.lead}</p><div class="dest-cta">Entrar a la tienda <span>${icon('ArrowUpRight')}</span></div></div></a>`,
   )
   .join('')}</div></main>
 <footer class="wrap portal-foot"><span>${icon('BadgeCheck')}Tres tiendas de demostración</span><small>Las consultas y los pedidos se simulan en este dispositivo.</small></footer></div>`;
}
function pageHeader() {
  return `<a href="#main" class="skip">Saltar al contenido</a><header class="main-head"><div class="wrap head-row">${brand()}${B('city', `${icon('MapPin')}<span>${C.zone}<strong><span class="city-label"></span>${icon('ChevronDown')}</strong></span>`, 'location')}<div class="search-wrap"><form class="search" role="search" autocomplete="off">${icon('Search')}<input type="search" placeholder="${C.search}" aria-label="${C.search}" id="search" maxlength="60" enterkeyhint="search" aria-controls="matches" aria-describedby="search-help">${B('erase', icon('X'), 'bare clear', 'Borrar búsqueda', 'hidden')}${IB('filtermenu', 'SlidersHorizontal', 'Filtrar catálogo', 'tune')}</form><span id="search-help" class="sr-only">Usa la flecha hacia abajo para recorrer las sugerencias o pulsa Intro para buscar.</span><div id="matches" hidden></div></div>
 <div class="utilities">${B('saved', icon('Heart') + '<span class="fav-count"></span>', 'bare fav-nav', 'Mis favoritos')}${B('browse', '', 'cart-btn desktop-only')}</div></div></header>`;
}
function buildPage() {
  $('#app').innerHTML =
    pageHeader() +
    `<main id="main">
 <section id="hero" class="hero" aria-roledescription="carrusel" aria-label="Destacados de ${storeTitle}" tabindex="0"><div id="art"></div><div class="wrap hero-row"><div class="hero-note">${official}</div><div class="hero-text" aria-live="polite"></div>
 <nav aria-label="Portadas" class="pager">${IB('prev', 'ArrowLeft', 'Portada anterior')}<b class="slide-number">01</b><div class="pager-track"></div><span>${z(C.slides.length)}</span>${IB('next', 'ArrowRight', 'Portada siguiente')}</nav></div><div id="hotspot"></div></section>
 <section class="wrap categories" id="categorias"><div class="section-head"><h2>${C.title}</h2><div class="text-links">${shortcut('stories', 'Historias', 'story-link', 'ArrowDown')}${shortcut(isTire ? 'finder' : 'catalog', C.more, '', 'ArrowDownRight')}</div></div>
 ${categoryRibbon()}</section>
 <section id="catalogo" class="wrap catalog"><div class="section-head"><h2 id="products-title" tabindex="-1"></h2><div class="catalog-actions">${B('compare', icon('Columns2') + 'Comparar', 'outline compact')}${B('filtermenu', icon('SlidersHorizontal') + 'Filtros', 'outline compact')}</div></div><div id="options"></div><div id="list"></div></section>
 <section class="wrap"><div class="utility-banner"><span class="banner-icon">${icon(isTire ? 'Ruler' : isMed ? 'HeartHandshake' : 'Calculator')}</span><div><h2>${C.featured}</h2><p>${C.sub}</p></div>${cta(isTire ? 'measures' : isMed ? 'guide' : 'convert', C.call, 'black')}</div></section>
 ${storySection()}
 </main><footer class="page-foot"><div class="wrap"><div class="foot-top">${brand()}<div><span>Importa <b>Nexa Trade</b></span><span>Comercializa <b>GUUAO</b></span></div>
 ${shortcut('about', 'Acerca de esta demo', '', 'CircleHelp')}</div><div class="foot-bottom"><span>Maqueta interactiva · ${isMed ? 'Precios de ejemplo. ' : ''}Sin pedidos ni cobros reales.</span><nav>${Object.keys(
   STORES,
 )
   .filter((k) => k !== key)
   .map((k) => `<a href="${link(k)}" aria-label="GUUAO ${STORES[k].label}">${STORES[k].label} ${icon('ArrowUpRight')}</a>`)
   .join('')}</nav></div></div></footer>
 <span class="sr-only" id="basket-status" role="status"></span><div class="bottom-bar">${B('browse', '', 'sticky-cart')}</div>`;
  renderSlide(0);
  renderCatalog();
  if ('IntersectionObserver' in window) {
    const bar = $('.bottom-bar');
    new IntersectionObserver(
      ([entry]) => bar.classList.toggle('browsing', entry.isIntersecting),
      { rootMargin: '-112px 0px -170px 0px' },
    ).observe($('#list'));
  }
}
function renderSlide(n) {
  slide = (n + C.slides.length) % C.slides.length;
  const [k, title, desc, text, act, pin, dest, alt, x, y, m] = C.slides[slide];
  $('#art').innerHTML = photo(k, alt, 'cover pic-' + k, true);
  $('#hero').dataset.scene = k;
  $('.hero-text').innerHTML = `<h1>${title.replace('|', '<br>')}<em>.</em></h1><p>${desc}</p>
 ${B(act, `<strong>${text}</strong><span>${icon('ArrowUpRight')}</span>`, 'hero-cta')}`;
  $('.slide-number').textContent = z(slide + 1);
  $('.pager-track').innerHTML = C.slides
    .map((s, i) =>
      B(
        'slide:' + i,
        '<span></span>',
        i === slide ? 'active' : '',
        'Portada ' + (i + 1) + ' · ' + s[1].replace('|', ' '),
        `aria-pressed="${i === slide}"`,
      ),
    )
    .join('');
  $('#hotspot').innerHTML = B(
    dest,
    `<span class="pin-plus">${icon('Plus')}</span><small>${pin}</small>`,
    'pin',
    pin,
  );
  $('#hero').style.setProperty('--px', x + '%');
  $('#hero').style.setProperty('--py', y + '%');
  $('#hero').style.setProperty('--mx', m + '%');
}
function categoryRibbon() {
  if (isTire)
    return `<div class="ribbon vehicles">${['v25', 'v10', 'v3', 'v23', 'v4', 'v15', 'v6']
      .map((id) => {
        const v = getV(id);
        return B(
          'fleet:' + id,
          `<div>${photo(v.art, '', '', true)}</div><b>${v.name.replace(' 430 HP', '').replace(' KV600', '').replace(' Aumark S120', ' Aumark')}</b><small>${id === 'v6' ? 'KV600 · 4×4' : id === 'v25' ? '430 HP · 45 t' : id === 'v10' ? 'S120 · 8 t' : v.version.split(' · ')[0]}</small>`,
          'tile',
        );
      })
      .join('')}</div>`;
  if (isMed)
    return `<div class="ribbon medical">${C.sections.map(([id, name, art]) => B('filter:' + id, `<div>${photo(art, '', '', true)}</div><b>${name}</b>`, 'tile')).join('')}</div>`;
  return `<div class="ribbon spaces">${SPACES.map((name, i) => B('calc:' + i, `<div>${sprite('edificios', i, name)}</div><b>${name}${icon('ArrowUpRight')}</b>`, 'tile')).join('')}</div>`;
}
function storySection() {
  return `<section id="historias" class="stories wrap"><div class="section-head"><h2>Historias GUUAO</h2>${shortcut('top', 'Volver arriba', '', 'ArrowUp')}</div>
 <div class="story-grid">${C.stories.map((s, i) => B('story:' + i, `${photo(C.slides[i][0])}<span class="s-txt"><span>${s[0]}</span>${icon('ArrowUpRight')}</span>`, 'story-card')).join('')}</div></section>`;
}
const canAddFromList = (p) => isMed && p?.photo && p.family !== 'axilar';
const plainLine = (id) => cart.find((x) => x.id === id && !x.note && !x.caption && !x.settings);
function cardAction(p) {
  if (canAddFromList(p)) return `<div class="quick" data-code="${p.id}"></div>`;
  const label = isMed && p.family === 'axilar' ? 'Ver talla' : 'Ver ficha';
  return B('p:' + p.id, label + icon('ArrowRight'), 'see-item', `${label} · ${prodName(p)}`);
}
function refreshQuick(slot) {
  const id = slot.dataset.code,
    p = getP(id),
    n = plainLine(id)?.qty || 0;
  if (slot.dataset.qtyShown === String(n)) return;
  const focused = slot.contains(document.activeElement);
  const minus = document.activeElement?.dataset?.a === 'subtract:' + id;
  slot.dataset.qtyShown = n;
  slot.innerHTML = n
    ? `<div class="in-cart" role="group" aria-label="${esc(prodName(p))} en el carrito">${IB('subtract:' + id, n === 1 ? 'Trash2' : 'Minus', (n === 1 ? 'Quitar ' : 'Restar una unidad de ') + p.code, '')}<span>${n}</span>${B('quick:' + id, icon('Plus'), '', 'Sumar una unidad de ' + p.code, n >= 999 ? 'disabled' : '')}</div>`
    : B('quick:' + id, icon('Plus') + 'Agregar', 'quick-add', 'Agregar ' + prodName(p) + ' al carrito');
  if (focused)
    $((minus || n === 999) && n ? 'button:first-child' : 'button:last-child', slot)?.focus({ preventScroll: true });
}
function changeQuick(id, delta) {
  const p = getP(id);
  if (!canAddFromList(p)) return;
  const line = plainLine(id);
  if (line) {
    if (line.qty + delta > 999) return notify('Máximo de 999 por referencia');
    if (line.qty + delta === 0) cart.splice(cart.indexOf(line), 1);
    else line.qty += delta;
  } else if (delta === 1) cart.push({ id, qty: 1, caption: '', note: '' });
  else return;
  sync();
  const qty = plainLine(id)?.qty || 0;
  $('#basket-status').textContent = `${p.code} · ${qty ? qty + ' en el carrito' : 'Se quitó del carrito'}. Total de ejemplo ${usd(total())}.`;
}
function syncShoppingAction() {
  const n = count(), label = isMed ? 'Ver productos' : isTire ? 'Ver cauchos' : 'Ver equipos';
  const top = $('.cart-btn'), bottom = $('.sticky-cart');
  top.dataset.a = bottom.dataset.a = n ? 'cart' : 'browse';
  top.innerHTML = `${n ? cartIcon() : icon('ArrowDown')}<span>${n ? C.cart : 'Ver catálogo'}</span><b class="items-count"${n ? '' : ' hidden'}>${n}</b>`;
  bottom.innerHTML = `<span>${n ? C.basket : label}<span class="m-total">${n ? ` · ${n}${isMed ? ' · ' + usd(total()) : ''}` : ''}</span></span>${n ? cartIcon() : icon('ArrowDown')}`;
  $('.bottom-bar').classList.toggle('has-items', Boolean(n));
  $$('.quick').forEach(refreshQuick);
}
function sync() {
  if (isHome) return;
  $$('.city-label').forEach((n) => (n.textContent = city || 'Elige ciudad'));
  $('.location').classList.toggle('has-city', Boolean(city));
  $$('.fav-count').forEach((n) => (n.innerHTML = favorites()));
  syncShoppingAction();
  $$('.fav').forEach((b) => {
    let yes = saved.includes(b.dataset.a.split(':')[1]);
    b.classList.toggle('chosen', yes);
    b.setAttribute('aria-pressed', yes);
  });
  persist(storeKey + '.lista', cart);
  persist(storeKey + '.favoritos', saved);
}
function visual(p, mini = false, card = false) {
  if (!p) return `<span class="missing">${icon(C.icon)}</span>`;
  if (p.drawing != null)
    return sprite('climatizacion', p.drawing, 'Ilustración de equipo de climatización');
  if (!p.photo) return `<span class="missing">${icon('PackageCheck')}<span>Foto pendiente</span></span>`;
  if (isTire) return tireVisual(p, card);
  return photo(p.photo, p.name + ' · ' + p.code, 'vis art-' + p.photo, true);
}
const productInfo = (p) => (isMed ? p.code : isTire ? `${p.brand} ${p.code}` : `${p.tr} TR`);
const prodName = (p) =>
  isTire ? `${p.brand} ${p.code} · ${p.name}` : isMed ? `${p.name} · ${p.code}` : p.name;
const cardPrice = (p) =>
  isMed
    ? usd(p.price)
    : p.tr === 20
      ? 'Por confirmar'
      : isTire && p.id === 't11'
        ? 'Consultar versión'
        : 'A cotizar';
const heart = (p) =>
  B(
    'fav:' + p.id,
    icon('Heart'),
    'fav bare',
    'Favorito · ' + prodName(p),
    `aria-pressed="${saved.includes(p.id)}"`,
  );
function productCard(p) {
  const tag = isAir ? 'Ilustración' : isTire ? 'Banda de referencia' : p.unit === 'Par' ? 'Par' : '';
  return `<article class="product">${B(
    'p:' + p.id,
    `<div class="prod-img">${visual(p, false, true)}${tag ? `<span class="img-tag">${tag}</span>` : ''}</div>
 <div class="prod-information"><div class="eyebrow">${isMed ? p.brand + ' · ' : ''}${isAir ? p.code : productInfo(p)}</div><h3>${p.name}</h3>
 <p>${isMed ? p.unit : p.detail}</p></div>`,
    'prod-btn',
  )}${heart(p)}
 <div class="prod-foot"><strong>${cardPrice(p)}</strong>${cardAction(p)}</div></article>`;
}
function checkPR(p, q) {
  const m = q.match(/\b(\d{1,2})\s*pr\b/i);
  if (!m) return q;
  return p.pr === Number(m[1]) ? q.replace(/(\d{1,2})\s*pr\b/i, '$1PR') : null;
}
const pMatches = (p, q) => {
  if (isTire) {
    q = checkPR(p, q);
    if (q === null) return false;
  }
  if (isAir) {
    const term = q.replace(/(\d)[  .](?=\d{3}\b)/g, '$1').trim();
    const thermal = term.match(/\b(\d+)\s*(tr|ton(?:eladas?)?|t|btu(?:\s*\/?\s*h)?)\b/i);
    if (thermal) {
      if (+thermal[1] !== p.tr * (/^btu/i.test(thermal[2]) ? 12000 : 1)) return false;
      q = term.replace(thermal[0], '').trim();
    }
  }
  return match(
    [
      p.name,
      p.cat,
      p.code,
      p.tags,
      p.brand,
      p.detail,
      p.unit,
      p.desc || '',
      p.size ? compact(p.size) : '',
      p.tr ? p.tr + ' toneladas ' + p.tr + ' ton ' + p.tr + ' TR' : '',
    ].join(' '),
    q,
  );
};
const vMatches = (p, q) => {
  q = checkPR(p, q);
  if (q === null) return false;
  const aliases = {
    camión: 'camiones camion carga',
    autobús: 'autobuses bus buses colectivo pasajeros',
    chuto: 'chutos gandola gandolas tractocamion camion camiones',
  };
  const total = [
    p.name,
    p.version,
    p.kind,
    aliases[p.kind],
    p.size,
    p.pr ? p.pr + 'PR' : '',
    compact(p.size),
  ].join(' ');
  const parts = [p.name, p.version, p.size].map(compact);
  return (
    match(total, q) ||
    norm(q)
      .split(' ')
      .every((t) => norm(total).includes(t) || parts.some((x) => x.includes(t)))
  );
};
const getFiltered = () =>
  products.filter(
    (p) =>
      (!filter ||
        p.cat === filter ||
        (filter === 'walk' && ['bastones', 'andaderas', 'muletas'].includes(p.cat)) ||
        (filter === 'bath' && ['ducha', 'sanitarias'].includes(p.cat))) &&
      (!query || pMatches(p, query)),
  );
function catName(id) {
  return (
    C.sections.find((a) => a[0] === id)?.[1] ||
    { walk: 'Apoyo al caminar', bath: 'Ayudas para el baño' }[id] ||
    ''
  );
}
function renderCatalog() {
  const list = getFiltered();
  if (order === 'az') list.sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));
  if (order === 'low') list.sort((a, b) => a.price - b.price);
  if (order === 'high') list.sort((a, b) => b.price - a.price);
  if (order === 'desc') list.reverse();
  $('#products-title').textContent = query ? `“${query}”` : filter ? catName(filter) : C.catalog;
  $('#options').innerHTML =
    `<div class="cat-chips">${[['', 'Todos'], ...C.sections].map(([id, t]) => B(id ? 'filter:' + id : 'catalog', t, 'chip' + (!query && filter === id ? ' selected' : ''), '', `aria-pressed="${!query && filter === id}"`)).join('')}</div><p class="note">${C.intro}</p>`;
  const found = isTire && query ? VEHICLES.filter((v) => vMatches(v, query)) : [];
  const rooms =
    isAir && query ? SPACES.map((n, i) => (roomMatches(n, i, query) ? i : -1)).filter((i) => i >= 0) : [];
  $('#list').innerHTML =
    (found.length
      ? `<div class="matching"><h3>Vehículos</h3>${found.slice(0, 4).map(vRow).join('')}${found.length > 4 ? shortcut('moreV', 'Ver todas las versiones') : ''}</div>`
      : '') +
    (rooms.length
      ? `<div class="matching">${rooms.map((i) => shortcut('calc:' + i, 'Calcular para ' + SPACES[i].toLowerCase())).join('')}</div>`
      : '') +
    (list.length
      ? `<div class="grid-products">${list.map(productCard).join('')}</div>`
      : found.length + rooms.length
        ? ''
        : empty(
            'Sin coincidencias',
            isTire
              ? 'Puedes armar una consulta para verificar el modelo y su medida.'
              : 'Prueba otra búsqueda o revisa el catálogo completo.',
            isTire ? 'unlisted' : 'catalog',
            isTire ? 'Preparar consulta' : 'Ver catálogo',
            'Search',
          ));
  sync();
}
function vRow(v) {
  return B(
    'fleet:' + v.id,
    `<span class="thumb">${v.art ? photo(v.art, '', '', true) : icon(v.kind === 'autobús' ? 'BusFront' : 'Truck')}</span><span><strong>${v.name}</strong><small>${v.version}${['v28', 'v29', 'v30', 'v32', 'v33'].includes(v.id) ? ' · ' + v.size : ''}</small></span>${icon('ChevronRight')}`,
    'row-link',
  );
}
function pRow(p) {
  return B(
    'p:' + p.id,
    `<span class="thumb">${visual(p, true)}</span><span><strong>${p.name}</strong><small>${productInfo(p)} · ${isMed ? usd(p.price) : p.detail}</small></span>${icon('ChevronRight')}`,
    'row-link',
  );
}
function roomMatches(n, i, q) {
  return match(
    n +
      ' ' +
      [
        'residencial casa hogar apartamento vivienda',
        'local tienda comercio comercial',
        'oficina oficinas corporativo',
        'industria industrial galpon fábrica nave almacén',
      ][i],
    q,
  );
}
function searchSuggest() {
  const q = $('#search').value.trim(),
    el = $('#matches');
  $('#app .clear').hidden = !q;
  const vs = isTire && q ? VEHICLES.filter((v) => vMatches(v, q)).slice(0, 4) : [];
  const ps = products.filter((p) => pMatches(p, q)).slice(0, vs.length ? 2 : 4);
  const rooms =
    isAir && q ? SPACES.map((n, i) => (roomMatches(n, i, q) ? i : -1)).filter((i) => i >= 0) : [];
  el.innerHTML =
    (vs.length ? `<h4>Vehículos</h4>${vs.map(vRow).join('')}` : '') +
    rooms.map((i) => shortcut('calc:' + i, `Calcular para ${SPACES[i].toLowerCase()}`)).join('') +
    (ps.length ? `<h4>${q ? 'Productos' : 'Explora la tienda'}</h4>${ps.map(pRow).join('')}` : '') +
    (!ps.length && !vs.length && !rooms.length
      ? '<p class="note">No hay coincidencias. Prueba con otro nombre o una medida.</p>'
      : '') +
    shortcut(
      q && (vs.length || ps.length || rooms.length) ? 'submitsearch' : 'catalog',
      q && (vs.length || ps.length || rooms.length) ? 'Ver resultados' : 'Ver catálogo',
    ) +
    shortcut(
      isTire ? (q && !vs.length && !ps.length ? 'unlisted' : 'finder') : isAir ? 'calc' : 'guide',
      isTire && q && !vs.length && !ps.length ? 'Consultar mi modelo o medida' : C.guide,
    );
  el.hidden = false;
}
function hideSuggest() {
  if (!isHome) {
    $('#matches').hidden = true;
  }
}
function goTo(id, focus = false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  });
  if (focus) $('#products-title').focus({ preventScroll: true });
}
function openCatalog(f = '', q = '') {
  closeView();
  hideSuggest();
  query = q;
  filter = f;
  $('#search').value = q;
  $('.clear').hidden = !q;
  renderCatalog();
  goTo('catalogo', true);
}
const empty = (title, text, act, label, ico) =>
  `<div class="empty"><span>${icon(ico)}</span><h3>${title}</h3><p>${text}</p>${cta(act, label, 'black')}</div>`;
