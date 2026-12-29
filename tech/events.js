'use strict';

window.GuuaoHeader.mount({
  catalog: () => browse(),
  cart: () => enter({ type: 'cart' }),
  saved: () => enter({ type: 'saved' }),
  filter: () => openFilters(),
  point: () => locationView(),
  mode: (pickup) => {
    bag.mode = pickup ? 'pickup' : 'delivery';
    save();
    if (!currentZone()) locationView();
  },
});

$$('[data-icon]').forEach((span) => (span.innerHTML = icon(span.dataset.icon)));
renderHero();
renderCategories();
renderCatalog();
renderStories();
renderNav();

const localRoute = location.href.split('#')[0];
history.scrollRestoration = 'manual';
const idForVariant = (p, v) => fold(p.variants[v].name).replaceAll(' ', '-');
const routeFor = (s) => {
  if (!s) return route;
  if (s.type === 'product' || s.type === 'zoom')
    return 'producto/' + s.id + '/' + idForVariant(catalog.get(s.id), s.v);
  if (s.type === 'story') return 'historias/' + stories[s.i].id + '/' + (s.index + 1);
  if (s.type === 'compare') return 'comparar/' + s.pair.join('/');
  return (
    {
      filter: 'filtros',
      saved: 'favoritos',
      cart: 'carrito',
      review: 'carrito',
      location: 'entrega',
      request: 'producto/galaxy-s26-ultra',
      info: 'demo',
    }[s.type] || route
  );
};
let route = '',
  afterBack = null,
  waiting = false,
  scrollBase = 0;
const titleDefault = 'GUUAO TECH · Tienda oficial | Demo';
const setHash = (path, push = false) => {
  const state = {
    tech: 1,
    stack,
    page: route,
    filter,
    scene,
    scroll: scrollBase,
    choices: selections,
    manualChoice,
    feature,
    at: path,
  };
  // Evita reescribir la misma entrada al volver a abrir una ficha.
  if (!push && location.hash.slice(1) === path && JSON.stringify(history.state) === JSON.stringify(state))
    return;
  const relative = path ? '#' + path : localRoute;
  try {
    history[push ? 'pushState' : 'replaceState'](state, '', relative);
  } catch {
    history[push ? 'pushState' : 'replaceState'](state, '');
  }
};
function keep() {
  if (!stack.length) scrollBase = window.scrollY;
  else if ($('.panel-body')) {
    activeView().y = $('.panel-body').scrollTop;
    if (activeView().type === 'product') activeView().expanded = !!$('.specs')?.open;
  }
  setHash(routeFor(activeView()));
}
function drawPanel(restore = false, preserve = false) {
  const s = activeView();
  if (!s) {
    if (dialog.open) {
      dialog.close();
      dialog.innerHTML = '';
    }
    document.title = titleDefault;
    if (origin?.isConnected && origin.offsetParent !== null) {
      fromFind = origin.id === 'search';
      origin.focus({ preventScroll: true });
      fromFind = false;
    }
    origin = null;
    return;
  }
  const y = preserve ? $('.panel-body')?.scrollTop || 0 : restore ? s.y || 0 : 0;
  const el = document.activeElement;
  const focusAttr =
    preserve && el?.dataset.act
      ? Object.entries(el.dataset)
          .map(([k, v]) => '[data-' + k + '="' + CSS.escape(v) + '"]')
          .join('')
      : null;
  const slot = preserve && el?.dataset.slot;
  if (preserve && s.type === 'product' && $('.specs')) s.expanded = $('.specs').open;
  if (s.type === 'product') {
    const limit = 9 - (bag.cart[sku(s.id, s.v)] || 0);
    s.qty = Math.max(1, Math.min(s.qty, limit));
  }
  if (s.type === 'review' && (!count() || !currentZone())) s.type = 'cart';
  dialog.className = 'type-' + s.type;
  dialog.innerHTML = views[s.type](s);
  if (!dialog.open) dialog.showModal();
  const target = slot
    ? dialog.querySelector('[data-slot="' + slot + '"]')
    : focusAttr
      ? dialog.querySelector(focusAttr)
      : null;
  (target && !target.disabled ? target : $('#panel-title')).focus({ preventScroll: true });
  $('.panel-body').scrollTop = y;
  document.title =
    (s.type === 'product' ? catalog.get(s.id).name : $('#panel-title').textContent) +
    ' · GUUAO TECH | Demo';
}
let fromFind = false;
function enter(view) {
  if (waiting) return;
  const inFind = $('#matches').contains(document.activeElement);
  hideSearch();
  if (!stack.length) {
    origin = inFind
      ? $('#search')
      : document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    $('#search').blur();
  }
  keep();
  stack.push(view);
  setHash(routeFor(view), true);
  drawPanel();
}
function refresh(keepPosition = true) {
  setHash(routeFor(activeView()));
  drawPanel(false, keepPosition);
}
function back(n = 1, callback) {
  if (!stack.length) {
    callback?.();
    return;
  }
  if (waiting) return;
  afterBack = callback;
  waiting = true;
  history.go(-Math.min(n, stack.length));
}
function closeViews(done) {
  back(stack.length, done);
}
addEventListener('popstate', (event) => {
  const snap = event.state;
  waiting = false;
  if (snap?.tech === 1) {
    const different = snap.page !== route;
    route = snap.page;
    scrollBase = snap.scroll || 0;
    stack = snap.stack || [];
    if (different) {
      filter = snap.filter || defaults();
      scene = snap.scene || 0;
      renderHero();
      renderCatalog();
    }
    drawPanel(true);
    if (!stack.length) {
      scrollTo({ top: scrollBase, behavior: 'instant' });
      renderNav();
    }
  } else {
    stack = [];
    drawPanel();
    initialRoute();
  }
  const cb = afterBack;
  afterBack = null;
  cb?.();
});
function moveTo(target, smooth = true) {
  // La primera fila móvil desaparece al desplazarse. Solo la segunda queda fija.
  const height = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head'));
  const y =
    target === 'top'
      ? 0
      : $('#' + target).getBoundingClientRect().top +
        window.scrollY -
        height -
        (target === 'catalogo' ? 4 : 0);
  scrollTo({ top: y, behavior: smooth && !reduced() ? 'smooth' : 'instant' });
}
function browse(patch = {}, reset = true, smooth = true) {
  const go = () => {
    hideSearch();
    $('#search').blur();
    filter = { ...(reset ? defaults() : filter), limit: 8, ...patch };
    renderCatalog();
    route = 'catalogo' + (filter.cat ? '/' + filter.cat : '');
    setHash(route);
    $('#products-title').focus({ preventScroll: true });
    moveTo('catalogo', smooth);
  };
  if (stack.length) closeViews(go);
  else go();
}
function startOver() {
  filter = defaults();
  scene = 0;
  route = '';
  hideSearch();
  renderHero();
  renderCatalog();
  $('#category-list').scrollLeft = 0;
  setHash('');
  moveTo('top');
}
function openProduct(id, v = 0, pic) {
  const p = catalog.get(id);
  if (!p || !p.variants[v]) return;
  const view = pic ? Math.max(0, p.variants[v].views.indexOf(pic)) : 0;
  enter({ type: 'product', id, v, view, qty: 1 });
}
function showStory(i, index = 0) {
  if (stories[i]) enter({ type: 'story', i, index });
}
function changeScene(n) {
  const focus = document.activeElement,
    tracks = focus?.dataset.act === 'slide';
  scene = (n + slides.length) % slides.length;
  renderHero(true);
  if (tracks) $('[data-act="slide"][data-i="' + scene + '"]').focus({ preventScroll: true });
  setHash(route);
}
function stepPhoto(d) {
  const s = activeView();
  if (s?.type === 'story') {
    s.index = (s.index + d + stories[s.i].frames.length) % stories[s.i].frames.length;
  } else if (['zoom', 'product'].includes(s?.type)) {
    const m = catalog.get(s.id).variants[s.v].views.length;
    if (m === 1) return;
    s.view = (s.view + d + m) % m;
  } else return;
  refresh();
}
function showCompare(first, second) {
  const one = phones.find((p) => p.id === first)?.id || 'iphone-17-pro-max';
  const two =
    phones.find((p) => p.id === second && p.id !== one)?.id ||
    (one === 'galaxy-a57' ? 'galaxy-a37' : 'galaxy-a57');
  enter({ type: 'compare', pair: [one, two] });
}
function changeQuantity(key, step) {
  const next = (bag.cart[key] || 0) + step;
  if (next >= 1 && next <= 9) {
    bag.cart[key] = next;
    save();
    refresh();
  }
}
function addProduct() {
  const s = activeView();
  if (s?.type !== 'product' || catalog.get(s.id).price === null) return;
  const key = sku(s.id, s.v),
    n = (bag.cart[key] || 0) + s.qty;
  if (n < 1 || n > 9) return;
  bag.cart[key] = n;
  s.qty = 1;
  save();
  enter({ type: 'cart' });
  announce('Agregado al carrito');
}
function locationView(next = '') {
  enter({ type: 'location', mode: bag.mode, zone: bag.zone, next });
}
function toggleFavorite(id, v) {
  const key = sku(id, v),
    saved = isSaved(id, v);
  bag.favorites = saved ? bag.favorites.filter((x) => x !== key) : [key, ...bag.favorites];
  save();
  if (activeView()?.type === 'saved') refresh();
  note(saved ? 'Eliminado de favoritos' : 'Guardado en favoritos');
}
function openFilters() {
  const q = $('#search').value.trim();
  const draft = q !== filter.q ? { ...defaults(), q } : { ...filter };
  enter({ type: 'filter', draft });
}
function searchFor(q) {
  $('#search').blur();
  hideSearch();
  browse({ q: q.trim() });
}
function initialRoute() {
  const snap = history.state;
  if (
    snap?.tech === 1 &&
    snap.at === location.hash.slice(1) &&
    Array.isArray(snap.stack) &&
    snap.stack.every((view) => Object.hasOwn(views, view.type))
  ) {
    stack = snap.stack;
    filter = snap.filter || defaults();
    scene = snap.scene || 0;
    route = snap.page || '';
    scrollBase = snap.scroll || 0;
    feature = snap.feature || 0;
    Object.assign(selections, snap.choices || {});
    Object.assign(manualChoice, snap.manualChoice || {});
    renderHero();
    renderCatalog();
    renderNav();
    if (scrollBase > 0) scrollTo({ top: scrollBase, behavior: 'instant' });
    else if (route === 'catalogo' || route.startsWith('catalogo/')) moveTo('catalogo', false);
    else if (['historias', 'categorias'].includes(route)) moveTo(route, false);
    if (stack.length) drawPanel(true);
    return;
  }
  const [kind, id, arg] = location.hash.slice(1).split('/');
  const index = stories.findIndex((s) => s.id === id);
  const p = catalog.get(id);
  route = '';
  scrollBase = 0;
  // Cada ruta guarda su propio destino. Al abrir una ficha, enter() ya registra el regreso.
  if (kind === 'producto' && p)
    openProduct(
      id,
      Math.max(
        0,
        p.variants.findIndex((v, i) => idForVariant(p, i) === arg),
      ),
    );
  else if (kind === 'historias' && index >= 0) showStory(index, arg === '2' ? 1 : 0);
  else if (kind === 'comparar') showCompare(id, arg);
  else if (kind === 'catalogo' || category(kind))
    browse({ cat: category(id)?.id || category(kind)?.id || '' }, true, false);
  else if (['historias', 'categorias'].includes(kind)) {
    route = kind;
    setHash(kind);
    moveTo(kind, false);
  } else if (kind === 'entrega') locationView();
  else if (kind === 'filtros') enter({ type: 'filter', draft: { ...filter } });
  else if (['favoritos', 'carrito', 'demo'].includes(kind))
    enter({ type: { favoritos: 'saved', carrito: 'cart', demo: 'info' }[kind] });
  else setHash('');
}
const doAction = (act, el) => {
  if (waiting) return;
  const { id, step, key, cat, mode, value, zone } = el.dataset,
    v = Number(el.dataset.v || 0),
    i = Number(el.dataset.i || 0),
    s = activeView();
  switch (act) {
    case 'home':
      startOver();
      break;
    case 'top':
      route = '';
      setHash('');
      moveTo('top');
      break;
    case 'all':
    case 'browse':
      browse();
      break;
    case 'category':
      browse({ cat });
      break;
    case 'stories':
      route = 'historias';
      setHash(route);
      moveTo('historias');
      break;
    case 'story':
      showStory(i, Number(el.dataset.frame || 0));
      break;
    case 'pair': {
      feature = (feature + pairs.length + Number(step)) % pairs.length;
      $('.duo').outerHTML = editorial();
      $('.duo [data-step="' + step + '"]').focus({ preventScroll: true });
      announce($('.duo h3').textContent);
      break;
    }
    case 'frame':
    case 'view-step':
      stepPhoto(Number(step));
      break;
    case 'story-product': {
      const story = stories[s.i];
      openProduct(story.id, 0, story.frames[s.index][0]);
      break;
    }
    case 'prev':
      changeScene(scene - 1);
      break;
    case 'next':
      changeScene(scene + 1);
      break;
    case 'slide':
      changeScene(i);
      break;
    case 'product':
      openProduct(id, v, el.closest('#hero') ? slides[scene].img : el.dataset.photo);
      break;
    case 'zoom':
      enter({ type: 'zoom', id: s.id, v: s.v, view: s.view });
      break;
    case 'view':
      if (s.view === i) break;
      s.view = i;
      refresh();
      break;
    case 'variant':
      s.v = v;
      s.view = 0;
      s.qty = 1;
      syncCard(s.id, v);
      refresh();
      break;
    case 'pick': {
      syncCard(id, v);
      setHash(route);
      $('[data-pid="' + id + '"] [data-v="' + v + '"][data-act="pick"]').focus({ preventScroll: true });
      break;
    }
    case 'saved':
      enter({ type: 'saved' });
      break;
    case 'favorite':
      toggleFavorite(id, v);
      break;
    case 'back':
      back();
      break;
    case 'close':
      closeViews();
      break;
    case 'cart':
      enter({ type: 'cart' });
      break;
    case 'add':
      addProduct();
      break;
    case 'request':
      if (catalog.get(s.id)?.price === null) enter({ type: 'request', id: s.id });
      break;
    case 'simulate-request':
      enter({ type: 'requested' });
      break;
    case 'detail-qty':
      s.qty = Math.max(1, Math.min(9 - (bag.cart[sku(s.id, s.v)] || 0), s.qty + Number(step)));
      refresh();
      break;
    case 'cart-qty':
      changeQuantity(key, Number(step));
      break;
    case 'remove':
      delete bag.cart[key];
      save();
      refresh();
      note('Producto eliminado');
      break;
    case 'checkout':
      if (count()) {
        if (!currentZone()) locationView('review');
        else enter({ type: 'review' });
      }
      break;
    case 'edit-cart':
      if (stack.at(-2)?.type === 'cart') back();
      else enter({ type: 'cart' });
      break;
    case 'finish': {
      if (!count() || !currentZone() || s?.type !== 'review') break;
      const receipt = {
        type: 'done',
        units: count(),
        total: subtotal() + shipping(),
        where: (isPickup() ? 'Retiro' : 'Delivery') + ' · ' + currentZone().name,
      };
      bag.cart = {};
      save();
      enter(receipt);
      break;
    }
    case 'location':
      locationView();
      break;
    case 'mode':
      s.mode = mode;
      refresh();
      break;
    case 'zone':
      s.zone = zone;
      refresh();
      break;
    case 'select-zone': {
      if (!s.zone) break;
      bag.zone = s.zone;
      bag.mode = s.mode;
      save();
      back(1, () => {
        if (s.next === 'review') enter({ type: 'review' });
        else note(isPickup() ? 'Retiro seleccionado' : 'Zona de entrega actualizada');
      });
      break;
    }
    case 'info':
      enter({ type: 'info' });
      break;
    case 'filter':
      openFilters();
      break;
    case 'filter-option':
      s.draft[key] = value;
      refresh();
      break;
    case 'clear-draft':
      s.draft = defaults();
      refresh();
      break;
    case 'apply':
      browse({ ...s.draft, limit: 8 });
      break;
    case 'unset':
      browse({ [key]: '' }, false);
      break;
    case 'compare':
      showCompare(id);
      break;
    case 'more': {
      const previous = filter.limit;
      filter.limit += 8;
      renderCatalog();
      setHash(route);
      $$('.product-card')[previous]?.querySelector('.card-img')?.focus({ preventScroll: true });
      break;
    }
    case 'results':
      searchFor($('#search').value);
      break;
    case 'dismiss':
      hideSearch();
      $('#search').blur();
      break;
  }
};
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!event.target.closest('.search-wrap')) hideSearch();
  if (el && (!el.closest('.main-head') || el.closest('#matches'))) doAction(el.dataset.act, el);
});
$('form.search').addEventListener('submit', (e) => {
  e.preventDefault();
  searchFor($('#search').value);
});
$('#search').addEventListener('input', (e) => {
  if (!e.target.value && filter.q) {
    filter.q = '';
    renderCatalog();
    setHash(route);
  }
  suggestions();
});
$('#search').addEventListener('focus', () => {
  if (!fromFind) suggestions();
});
$('#search').addEventListener('click', suggestions);
$('.search-wrap').addEventListener('focusout', () =>
  setTimeout(() => {
    if (!$('.search-wrap').contains(document.activeElement)) hideSearch();
  }, 100),
);
$('#scene-range').addEventListener('input', (e) => changeScene(e.target.valueAsNumber - 1));
$('#order').addEventListener('change', (e) => {
  filter.order = e.target.value;
  renderCatalog();
  setHash(route);
});
dialog.addEventListener('change', (e) => {
  if (e.target.dataset.slot !== undefined) {
    activeView().pair[Number(e.target.dataset.slot)] = e.target.value;
    refresh();
  }
});
dialog.addEventListener('cancel', (e) => {
  e.preventDefault();
  if (['done', 'requested'].includes(activeView()?.type)) closeViews();
  else back();
});
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) closeViews();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialog.open && !$('#matches').hidden) {
    e.preventDefault();
    hideSearch();
    $('#search').blur();
    return;
  }
  if (e.key === 'ArrowDown' && e.target === $('#search') && !$('#matches').hidden) {
    e.preventDefault();
    $('#matches .row-item, #matches .suggest-bottom')?.focus();
    return;
  }
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.target.matches('input,select,textarea')) return;
  const d = e.key === 'ArrowRight' ? 1 : -1;
  if (dialog.open && ['story', 'zoom', 'product'].includes(activeView().type)) {
    e.preventDefault();
    stepPhoto(d);
  } else if (e.target.closest('#hero')) {
    e.preventDefault();
    changeScene(scene + d);
  }
});
let touch = null;
document.addEventListener(
  'touchstart',
  (e) => {
    const el = !e.target.matches('#scene-range') && e.target.closest('#hero,.photo-wrap,.zoom-zone,.story-image');
    touch =
      el && e.touches.length === 1
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY, hero: el.id === 'hero' }
        : null;
  },
  { passive: true },
);
document.addEventListener(
  'touchend',
  (e) => {
    if (!touch || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touch.x,
      dy = e.changedTouches[0].clientY - touch.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const d = dx < 0 ? 1 : -1;
      if (touch.hero) changeScene(scene + d);
      else stepPhoto(d);
      if (e.cancelable) e.preventDefault();
    }
    touch = null;
  },
  { passive: false },
);
window.addEventListener('storage', (e) => {
  if (e.key !== storeKey) return;
  bag = readBag();
  renderNav();
  if (dialog.open) refresh();
});

// WebKit puede iniciar los scripts diferidos antes de aplicar la hoja de estilos.
// Para ubicar el catálogo en un enlace directo hay que medir la cabecera ya maquetada.
const pageStyles = $$('link[rel="stylesheet"]');
if (pageStyles.some((css) => !css.sheet)) {
  window.addEventListener('load', initialRoute, { once: true });
} else {
  initialRoute();
}
