/* Las acciones se resuelven localmente. No hay llamadas a servicios comerciales. */
if (isHome) buildHome();
else {
  buildPage();
  let touching = null;
  const search = $('#search');
  function quantityChange(key, value, fromTyping = false) {
    const el = $(`[data-qty="${key}"]`, panel);
    if (!el) return false;
    if (!fromTyping) el.value = value;
    const n = Number(el.value);
    const good = el.validity.valid && Number.isInteger(n) && n >= 1 && n <= 999;
    el.setAttribute('aria-invalid', String(!good));
    el.previousElementSibling.disabled = !good || n <= 1;
    el.nextElementSibling.disabled = (!good && n !== 0) || n >= 999;
    if (key === 'product') {
      if (good) quantity = n;
    } else {
      const i = Number(key.split('-')[1]);
      if (good) cart[i].qty = n;
      if (isMed)
        $('.cart-row strong', el.closest('.basket-entry')).textContent = good ? usd(n * getP(cart[i].id).price) : '—';
      if (good) sync();
    }
    const bad = $$('[data-qty][aria-invalid="true"]', panel);
    const end = $('.panel-end', panel);
    $$('.temp-error', panel).forEach((msg) => msg.remove());
    if (bad.length) {
      const err = document.createElement('p');
      err.id = 'quantity-error';
      err.className = 'temp-error';
      err.setAttribute('role', 'alert');
      err.textContent = 'Escribe una cantidad entera del 1 al 999.';
      end.prepend(err);
    }
    $$('[data-qty]', panel).forEach((input) => {
      if (bad.includes(input)) input.setAttribute('aria-describedby', 'quantity-error');
      else input.removeAttribute('aria-describedby');
    });
    $$('[data-a="confirm"],[data-a="print"],[data-a="download"],[data-a^="add:"]', end)
      .forEach((b) => (b.disabled = bad.length > 0));
    if (key !== 'product') {
      if (isMed) $('.sum-line strong', panel).textContent = bad.length ? '—' : usd(total());
      const summary = $('.fleet-summary', panel);
      if (isTire && summary) {
        if (bad.length) summary.hidden = true;
        else summary.outerHTML = fleetTotalsView(cart);
      }
    }
    rememberState();
    return good;
  }
  function startProduct(id, how) {
    if (getP(id)) {
      quantity = 1;
      show('p', id, how);
    }
  }
  function setCity(c) {
    city = c || '';
    persist('guao.tiendas.1.ciudad', city);
    sync();
  }
  function openByHash() {
    let h = location.hash.slice(1).split('/'),
      item = h[1];
    switch (h[0]) {
      case 'flota':
        if (isTire) {
          finderText = '';
          transport = '';
          show('finder', '', 'load');
        }
        break;
      case 'calculo':
        if (isAir) {
          space = initSpace(0);
          report = newReport();
          show('calc', '', 'load');
        }
        break;
      case 'convertir':
        if (isAir) {
          space = initSpace(0);
          report = newReport();
          show('convert', '', 'load');
        }
        break;
      case 'guia':
        if (isMed) show('guide', '', 'load');
        break;
      case 'medidas':
        if (isTire) show('measures', '', 'load');
        break;
      case 'favoritos':
        show('saved', '', 'load');
        break;
      case 'lista':
        show('cart', '', 'load');
        break;
      case 'producto':
        if (getP(item)) startProduct(item, 'load');
        break;
      case 'historia':
        if (+item >= 1 && +item <= 3 && Number.isInteger(+item)) show('story', +item - 1, 'load');
        break;
      case 'catalogo':
      case 'historias':
      case 'categorias':
        goTo(h[0]);
        break;
      case 'comparar':
        comparePair = products.slice(0, 2).map((x) => x.id);
        show('compare', '', 'load');
        break;
    }
  }
  function doAction(action, el) {
    const [a, id = ''] = action.split(':');
    const ix = +id;
    if (a !== 'erase') hideSuggest();
    const invalid = $('[data-qty][aria-invalid="true"]', panel);
    if (invalid && !['less', 'more', 'close', 'back'].includes(a) &&
        !(a === 'remove' && invalid.dataset.qty === 'line-' + id)) {
      invalid.focus();
      return;
    }
    switch (a) {
      case 'prev':
        renderSlide(slide - 1);
        break;
      case 'next':
        renderSlide(slide + 1);
        break;
      case 'slide':
        renderSlide(ix);
        $(`.pager-track [data-a="slide:${ix}"]`).focus({ preventScroll: true });
        break;
      case 'home':
        location.href = link();
        break;
      case 'top':
        window.scrollTo({
          top: 0,
          behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
        });
        break;
      case 'erase':
        search.value = '';
        search.focus();
        searchSuggest();
        break;
      case 'submitsearch':
        search.blur();
        openCatalog('', search.value.trim());
        break;
      case 'filter':
      case 'walk':
      case 'bath':
        openCatalog(a === 'filter' ? id : a);
        break;
      case 'browse':
        closeView();
        goTo('catalogo', true);
        break;
      case 'continue':
        closeView();
        break;
      case 'quick':
      case 'subtract':
        changeQuick(id, a === 'quick' ? 1 : -1);
        break;
      case 'catalog':
        openCatalog();
        break;
      case 'resetFilter':
        order = 'standard';
        openCatalog();
        break;
      case 'stories':
        goTo('historias');
        break;
      case 'story':
        show('story', ix);
        break;
      case 'prevStory':
      case 'nextStory':
        show('story', (+activeView.arg + (a === 'prevStory' ? 2 : 1)) % 3, 'replace');
        break;
      case 'p':
      case 'switch':
        startProduct(id, a === 'switch' ? 'replace' : 'push');
        break;
      case 'city':
      case 'filtermenu':
      case 'saved':
      case 'about':
        show(a);
        break;
      case 'cart':
        replaceAt = -1;
        show('cart');
        break;
      case 'chooseCity':
        setCity(CITIES[ix]);
        backView();
        break;
      case 'close':
        closeView();
        break;
      case 'back':
        backView();
        break;
      case 'compare':
        beginCompare(id);
        break;
      case 'compareSaved':
        beginCompare(saved[0], saved[1]);
        break;
      case 'fav': {
        if (saved.includes(id)) saved = saved.filter((x) => x !== id);
        else saved.unshift(id);
        sync();
        if (activeView?.name === 'saved') savedPage();
        else if (!activeView)
          notify(saved.includes(id) ? 'Guardado en favoritos' : 'Eliminado de favoritos');
        break;
      }
      case 'less':
      case 'more': {
        let input = $(`[data-qty="${id}"]`, panel);
        if (input) quantityChange(id, Number(input.value) + (a === 'less' ? -1 : 1));
        break;
      }
      case 'single':
        if (activeView?.name === 'guideresult' && medState.buyer !== 'centro' &&
            selectedMedicalIds().length === 1 && selectedMedicalIds()[0] === id && canAddFromList(getP(id)))
          addLine(id, 1);
        break;
      case 'add': {
        const p = getP(id);
        addLine(
          id,
          quantity,
          '',
          p.tr === 20
            ? 'Modelo y disponibilidad por confirmar.'
            : p.id === 't11'
              ? 'Revisión de la variante de 18 PR pendiente.'
              : '',
        );
        break;
      }
      case 'remove': {
        const y = $('.scroller').scrollTop;
        const [row] = cart.splice(ix, 1);
        activeView.removed = { row, ix };
        sync();
        cartPage();
        $('.scroller').scrollTop = y;
        $('[data-a="undo"]', panel)?.focus({ preventScroll: true });
        break;
      }
      case 'undo': {
        if (activeView?.name !== 'cart' || !activeView.removed) break;
        const { row, ix: index } = activeView.removed;
        const y = $('.scroller').scrollTop;
        delete activeView.removed;
        cart.splice(index, 0, row);
        sync();
        cartPage();
        $('.scroller').scrollTop = y;
        $(`[data-a="remove:${index}"]`, panel)?.focus({ preventScroll: true });
        break;
      }
      case 'redo': {
        const r = cart[ix];
        if (!r.settings) {
          startProduct(r.id);
          break;
        }
        replaceAt = ix;
        if (isTire) {
          fleet = { ...r.settings };
          show('fleet');
        }
        if (isAir) {
          space = { ...r.settings.space };
          report = { ...r.settings.report };
          show(r.settings.known ? 'convert' : 'calc');
        }
        break;
      }
      case 'download':
        downloadSummary();
        break;
      case 'print':
        window.print();
        break;
      case 'confirm':
        finish();
        break;
      case 'finder':
        replaceAt = -1;
        startFinder(id);
        break;
      case 'changeCar':
        readFleet();
        startFinder();
        break;
      case 'moreV':
        startFinder('', query);
        break;
      case 'kind':
        transport = id;
        finderPage();
        break;
      case 'measures':
        show('measures');
        break;
      case 'fleet':
        if (!activeView || activeView.name !== 'finder') replaceAt = -1;
        startFleet(id, activeView?.name === 'finder' ? finderText : '');
        break;
      case 'unlisted':
        replaceAt = -1;
        startFleet('otro', search.value);
        break;
      case 'addFleet':
        addConfiguration(fleetOutput, fleet);
        break;
      case 'guide':
        medState = { use: -1, pick: '', buyer: 'hogar', size: '', checked: [] };
        show('guide');
        break;
      case 'purpose':
        medState = { use: ix, pick: '', buyer: 'hogar', size: '', checked: [] };
        show('guideoptions');
        break;
      case 'medpick':
        medState.pick = id;
        medState.size = '';
        guideOptions();
        break;
      case 'procure':
        medState.bulk = {};
        show('procure');
        break;
      case 'medresult':
        medState.checked = [];
        show('guideresult');
        break;
      case 'medcompare':
        beginCompare(...id.split(','));
        break;
      case 'calc':
        replaceAt = -1;
        beginCalc(ix);
        break;
      case 'space': {
        const zone = space.zone;
        space = initSpace(ix);
        space.zone = zone;
        loadPage();
        break;
      }
      case 'acReset':
        space = initSpace(space.room);
        loadPage();
        break;
      case 'reportReset':
        report = { ...newReport(), method: report.method, withSpace: report.withSpace };
        converterPage();
        break;
      case 'loadtab': {
        if (id === 'report' && activeView?.name !== 'convert') {
          readSpace();
          report = Object.keys(report).length ? report : newReport();
          show('convert', '', 'replace');
        }
        if (id === 'estimate' && activeView?.name !== 'calc') {
          readReport();
          show('calc', '', 'replace');
        }
        break;
      }
      case 'areaMode': {
        readSpace();
        if (space.areaMode === 'dims') {
          space.sqm = space.length && space.width ? +(space.length * space.width).toFixed(4) : '';
          space.areaMode = 'area';
        } else {
          if (Math.abs(space.sqm - space.length * space.width) > 0.00001) {
            space.length = '';
            space.width = '';
          }
          space.areaMode = 'dims';
        }
        loadPage();
        break;
      }
      case 'convert': {
        if (activeView?.name !== 'result') {
          replaceAt = -1;
          space = initSpace(0);
        }
        const withSpace = activeView?.name === 'result' && loadOutput?.calc.special;
        report = { ...newReport(), withSpace: !!withSpace };
        show('convert', '', withSpace ? 'replace' : 'push');
        break;
      }
      case 'method':
        readReport();
        report.method = id;
        converterPage();
        break;
      case 'addLoad': {
        if (space.zone) setCity(space.zone);
        addConfiguration(loadOutput.line, { space, report, known: loadOutput.known });
        break;
      }
    }
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button[data-a]');
    if (!e.target.closest('.search-wrap')) hideSuggest();
    if (el && !el.disabled) {
      doAction(el.dataset.a, el);
      return;
    }
    if (e.target === panel) {
      const r = panel.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        closeView();
    }
  });
  search.addEventListener('input', searchSuggest);
  search.addEventListener('focus', searchSuggest);
  search.addEventListener('click', searchSuggest);
  document.addEventListener('focusin', (e) => {
    if (!e.target.closest('.search-wrap')) hideSuggest();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.open && !$('#matches').hidden) {
      e.preventDefault();
      hideSuggest();
      search.blur();
    }
    if (e.key === 'ArrowDown' && e.target === search) {
      e.preventDefault();
      if ($('#matches').hidden) searchSuggest();
      $('#matches button')?.focus();
    }
    if (e.target.closest('#matches') && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const items = $$('#matches button');
      let i = items.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
      if (i < 0) search.focus();
      else if (items[i]) items[i].focus();
    }
    if (e.target.closest('#hero') && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      renderSlide(slide + (e.key === 'ArrowLeft' ? -1 : 1));
      $('#hero').focus({ preventScroll: true });
    }
  });
  $('#hero').addEventListener(
    'touchstart',
    (e) => {
      touching = e.touches[0];
    },
    { passive: true },
  );
  $('#hero').addEventListener(
    'touchend',
    (e) => {
      if (!touching) return;
      let dx = e.changedTouches[0].clientX - touching.clientX,
        dy = e.changedTouches[0].clientY - touching.clientY;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.5) renderSlide(slide + (dx < 0 ? 1 : -1));
      touching = null;
    },
    { passive: true },
  );
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.classList.contains('search')) {
      doAction('submitsearch');
      return;
    }
    if (f.id === 'filter-form') {
      order = $('#sort').value;
      openCatalog($('#category').value);
    } else if (f.id === 'procure-form') addProcurement();
    else if (f.id === 'fleet-form') {
      readFleet();
      show('fleetresult');
    } else if (f.id === 'ac-form') estimateSubmit();
    else if (f.id === 'report-form') estimateSubmit(true);
  });
  panel.addEventListener('input', (e) => {
    let el = e.target;
    if (el.id === 'find-truck') {
      finderText = el.value;
      vehicleChoices();
    }
    if (el.closest('#procure-form')) readProcurement();
    if (el.closest('#fleet-form')) updateFleet();
    if (el.closest('#ac-form')) updateArea();
    if (el.closest('#report-form')) readReport();
    if (el.matches('[data-qty]')) return quantityChange(el.dataset.qty, el.value, true);
    rememberState();
  });
  panel.addEventListener('change', (e) => {
    let el = e.target;
    if (el.matches('[data-qty]')) return quantityChange(el.dataset.qty, el.value, true);
    if (el.matches('#cmp0,#cmp1')) {
      comparePair[+el.id.at(-1)] = el.value;
      comparePage();
      $('#' + el.id).focus({ preventScroll: true });
    }
    if (el.id === 'mtalla') medState.size = el.value;
    if (el.id === 'medbuyer') medState.buyer = el.value;
    if (el.closest('.checks')) markChecks();
    if (el.closest('#fleet-form')) updateFleet();
    if (el.closest('#ac-form')) updateArea();
    rememberState();
  });
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeView();
  });
  addEventListener('popstate', () => {
    if (returningToStore) {
      returningToStore = false;
      if (panel.open) markPanel(true);
      return;
    }
    if (panel.open && stack.length && !history.state?.panel) {
      backView();
      return;
    }
    if (panel.open) {
      closeView(true);
      if (!history.state?.panel) return;
    }
    openByHash();
  });
  addEventListener('beforeprint', previewPrint);
  addEventListener('afterprint', () => $('.print-copy', panel)?.remove());
  addEventListener('pageshow', (e) => {
    if (e.persisted) {
      restoreShopping();
      sync();
      if (activeView?.name === 'cart' || activeView?.name === 'saved') {
        delete activeView.removed;
        renderView();
      }
    }
  });
  if (location.hash) openByHash();
}
