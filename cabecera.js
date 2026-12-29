/* GUUAO App · Tiendas oficiales. Un solo encabezado de tienda para todas las categorías. */
'use strict';
window.GuuaoHeader = (() => {
const $ = (q, node = document) => node.querySelector(q);
const $$ = (q, node = document) => Array.from(node.querySelectorAll(q));
const esc = (v = '') =>
  String(v).replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
  );

const normalize = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[,\.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const ICONS = {
  "Heart": "<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>",
  "MapPin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>",
  "ChevronDown": "<path d=\"m6 9 6 6 6-6\"/>",
  "ChevronRight": "<path d=\"m9 18 6-6-6-6\"/>",
  "ChevronLeft": "<path d=\"m15 18-6-6 6-6\"/>",
  "SlidersHorizontal": "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>",
  "X": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
  "CircleCheck": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>"
};
const directory = [
  {
    "slug": "tech",
    "title": "Tech",
    "note": "Teléfonos, audio y accesorios",
    "list": [
      [
        "Apple iPhone 17 Pro Max",
        "#producto/iphone-17-pro-max",
        "iphone17promax zoom fotografiar celulares celular móvil teléfono smartphone telefonía Naranja cósmico Azul profundo"
      ],
      [
        "JBL Go 4",
        "#producto/go-4",
        "jblgo4 go4 resistente cornetas audio parlante speaker speakers altavoz altavoces bluetooth música portátil Azul"
      ],
      [
        "Samsung Galaxy A57 5G",
        "#producto/galaxy-a57",
        "android a57 samsung celulares celular móvil teléfono smartphone telefonía Gris"
      ],
      [
        "Apple AirPods 4",
        "#producto/airpods-4",
        "airpods4 audifonos audio audífono auriculares earbuds cascos bluetooth música Blanco"
      ],
      [
        "DJI Osmo Pocket 3",
        "#producto/osmo-pocket-3",
        "osmo pocket3 video camara de bolsillo estabilizador video vídeo grabar cámara camaras vlog filmar Negro"
      ],
      [
        "Apple Watch SE 3",
        "#producto/watch-se-3",
        "apple watch se3 relojes smartwatch relojes inteligentes wearables reloj deportivo reloj Medianoche"
      ],
      [
        "Xiaomi Redmi Note 15",
        "#producto/redmi-note-15",
        "android note15 celulares celular móvil teléfono smartphone telefonía Negro"
      ],
      [
        "mophie Powerstation 10K",
        "#producto/powerstation-10k",
        "batería portátil power bank powerbank pilas 10000 carga accesorios corriente usb energía cargar Negro"
      ],
      [
        "Apple iPhone 17",
        "#producto/iphone-17",
        "iphone17 celulares celular móvil teléfono smartphone telefonía Negro Lavanda"
      ],
      [
        "DJI Osmo Action 5 Pro",
        "#producto/osmo-action-5-pro",
        "action5 deportes acción camara deportiva video vídeo grabar cámara camaras vlog filmar Negro"
      ],
      [
        "JBL Clip 5",
        "#producto/clip-5",
        "clip5 mosquetón cornetas audio parlante speaker speakers altavoz altavoces bluetooth música portátil Negro y naranja"
      ],
      [
        "Apple Forro iPhone 17 Pro Max",
        "#producto/forro-max",
        "magnetico forros accesorios funda case protector carcasa transparente Transparente"
      ],
      [
        "Samsung Galaxy A37 5G",
        "#producto/galaxy-a37",
        "android a37 celulares celular móvil teléfono smartphone telefonía Carbón"
      ],
      [
        "Xiaomi Redmi Buds 6 Play",
        "#producto/buds-6-play",
        "audifonos buds6 audifonos audio audífono auriculares earbuds cascos bluetooth música Negro"
      ],
      [
        "Xiaomi Redmi Watch 5 Active",
        "#producto/redmi-watch-5",
        "watch5 actividad relojes smartwatch relojes inteligentes wearables reloj deportivo reloj Negro medianoche"
      ],
      [
        "Apple iPad (A16)",
        "#producto/ipad-a16",
        "ipad wi fi wifi tablets tabletas tablet pantalla portátil video películas Plata"
      ],
      [
        "mophie Powerstation Pro 20K",
        "#producto/powerstation-20k",
        "batería portátil power bank powerbank pilas 20000 carga accesorios corriente usb energía cargar Negro"
      ],
      [
        "Apple Cargador USB-C 20 W",
        "#producto/apple-20w",
        "cubo cargador 20w iphone carga accesorios corriente usb energía cargar Blanco"
      ],
      [
        "Samsung Forro Galaxy A57 5G",
        "#producto/forro-a57",
        "a57 forros accesorios funda case protector carcasa transparente Transparente"
      ],
      [
        "Samsung Cargador USB-C 25 W",
        "#producto/samsung-25w",
        "cubo cargador 25w galaxy carga accesorios corriente usb energía cargar Negro"
      ],
      [
        "Xiaomi Redmi Pad 2",
        "#producto/redmi-pad-2",
        "pad2 wifi tablets tabletas tablet pantalla portátil video películas Gris grafito"
      ],
      [
        "Apple Forro iPhone 17",
        "#producto/forro-17",
        "magnetico forros accesorios funda case protector carcasa transparente Transparente"
      ],
      [
        "Apple Cable USB-C a USB-C",
        "#producto/cable-usb-c",
        "60w cordón carga accesorios corriente usb energía cargar Blanco"
      ],
      [
        "Xiaomi Cable USB-A a USB-C",
        "#producto/cable-usb-a",
        "3a cordón carga accesorios corriente usb energía cargar Blanco"
      ],
      [
        "Samsung Galaxy S26 Ultra",
        "#producto/galaxy-s26-ultra",
        "android s26 ultra celulares celular móvil teléfono smartphone telefonía Negro"
      ]
    ]
  },
  {
    "slug": "cafe",
    "title": "Café",
    "note": "Café de la barra y bebidas con hielo",
    "list": [
      [
        "Fresa y Crema",
        "#cafe/fresa",
        "16 oz con hielo · Con leche"
      ],
      [
        "Tiramisú Helado",
        "#cafe/tiramisu",
        "16 oz con hielo · Con leche"
      ],
      [
        "Moka de Menta",
        "#cafe/menta",
        "16 oz con hielo · Con leche"
      ],
      [
        "Avellana Crunch",
        "#cafe/avellana",
        "16 oz con hielo · Con leche"
      ],
      [
        "Naranja Espresso",
        "#cafe/naranja",
        "16 oz con hielo · Sin leche"
      ],
      [
        "Parchita Espresso",
        "#cafe/parchita",
        "16 oz con hielo · Sin leche"
      ],
      [
        "Latte de Arequipe",
        "#cafe/arequipe",
        "16 oz con hielo · Con leche"
      ],
      [
        "Canela y Papelón",
        "#cafe/papelon",
        "16 oz con hielo · Con leche"
      ],
      [
        "Caramelo Salado",
        "#cafe/caramelo",
        "16 oz con hielo"
      ],
      [
        "Nube de Pistacho",
        "#cafe/pistacho",
        "16 oz con hielo"
      ],
      [
        "Coco de la Isla",
        "#cafe/coco",
        "16 oz con hielo"
      ],
      [
        "Moka Crunch",
        "#cafe/moka",
        "16 oz con hielo"
      ],
      [
        "Cappuccino",
        "#cafe/cappuccino",
        "Vaso de cartón GUUAO / Caliente"
      ],
      [
        "Latte de vainilla",
        "#cafe/vainilla/frio",
        "Vaso transparente GUUAO / Con hielo"
      ],
      [
        "Mokaccino",
        "#cafe/mokaccino/frio",
        "Vaso transparente GUUAO / Con hielo"
      ],
      [
        "Latte clásico",
        "#cafe/latte",
        "Vaso de cartón GUUAO / Caliente"
      ],
      [
        "Marrón",
        "#cafe/marron",
        "Vaso de cartón GUUAO / Caliente"
      ],
      [
        "Americano",
        "#cafe/americano/frio",
        "Vaso transparente GUUAO / Con hielo"
      ],
      [
        "Expreso",
        "#cafe/expreso",
        "Vaso de cartón GUUAO / Caliente"
      ],
      [
        "Mokaccino",
        "#cafe/mokaccino",
        "Vaso de cartón GUUAO / Caliente"
      ],
      [
        "Latte clásico",
        "#cafe/latte/frio",
        "Vaso transparente GUUAO / Con hielo"
      ],
      [
        "Latte de vainilla",
        "#cafe/vainilla",
        "Vaso de cartón GUUAO / Caliente"
      ],
      [
        "Americano",
        "#cafe/americano",
        "Vaso de cartón GUUAO / Caliente"
      ]
    ]
  },
  {
    "slug": "cauchos",
    "title": "Cauchos",
    "note": "Medidas para camiones, chutos y autobuses",
    "list": [
      [
        "295/80R22.5 · AW767",
        "#producto/t295",
        "Aulice 18 PR · Rin 22.5″ 22.5 gomas llantas neumáticos aro caucho rin 22.5 18PR"
      ],
      [
        "235/75R17.5 · TW616",
        "#producto/t235",
        "Aulice 16 PR · Rin 17.5″ 17.5 gomas llantas neumáticos aro caucho rin 17.5 16PR"
      ],
      [
        "315/80R22.5 · AW767",
        "#producto/t315",
        "Aulice 20 PR · Rin 22.5″ 22.5 gomas llantas neumáticos aro caucho rin 22.5 20PR"
      ],
      [
        "12R22.5 · HL100",
        "#producto/t12",
        "Aulice 18 PR · Rin 22.5″ 22.5 gomas llantas neumáticos aro caucho rin 22.5 18PR"
      ],
      [
        "215/75R17.5 · TW616",
        "#producto/t215",
        "Aulice 16 PR · Rin 17.5″ 17.5 gomas llantas neumáticos aro caucho rin 17.5 16PR"
      ],
      [
        "11R22.5 · AW767",
        "#producto/t11",
        "Aulice 18 PR · Rin 22.5″ 22.5 gomas llantas neumáticos aro caucho rin 22.5 18PR"
      ],
      [
        "7.50R16 · AR113",
        "#producto/t750",
        "Truswin 14 PR · Rin 16″ 16 gomas llantas neumáticos aro caucho rin 16 14PR"
      ]
    ]
  },
  {
    "slug": "salud",
    "title": "Salud",
    "note": "Movilidad y cuidado diario",
    "list": [
      [
        "Silla de ruedas estándar · CA902",
        "#producto/ca902",
        "CareMax Estándar sillas movilidad traslado trasladarse silla ruedas"
      ],
      [
        "Andadera sin ruedas · CA812L",
        "#producto/ca812l",
        "CareMax Sin ruedas andaderas andador caminar caminador apoyo"
      ],
      [
        "Silla de ducha · CA355L",
        "#producto/ca355l",
        "CareMax Con respaldo ducha baño regadera higiene"
      ],
      [
        "Bastón de cuatro apoyos · CA8432",
        "#producto/ca8432",
        "CareMax Cuatro apoyos bastones caminar apoyo bastón"
      ],
      [
        "Silla de ruedas con freno · CA902H",
        "#producto/ca902h",
        "CareMax Con freno sillas movilidad traslado trasladarse silla ruedas"
      ],
      [
        "Silla sanitaria con ruedas · CA615L",
        "#producto/ca615l",
        "CareMax Con ruedas sanitarias baño sanitario higiene"
      ],
      [
        "Muletas axilares para adulto · CA801LM",
        "#producto/ca801lm",
        "CareMax Adulto muletas caminar apoyo"
      ],
      [
        "Bastón de aluminio · CA833L3",
        "#producto/ca833l3",
        "CareMax Aluminio bastones caminar apoyo bastón"
      ],
      [
        "Silla con sanitario integrado · CA608",
        "#producto/ca608",
        "CareMax Sanitario integrado sanitarias baño sanitario higiene"
      ],
      [
        "Muleta de antebrazo · CA851L5",
        "#producto/ca851l5",
        "CareMax Antebrazo muletas caminar apoyo"
      ],
      [
        "Bastón de tres apoyos · CA843",
        "#producto/ca843",
        "CareMax Tres apoyos bastones caminar apoyo bastón"
      ],
      [
        "Andadera con ruedas · CA812L-5",
        "#producto/ca812l-5",
        "CareMax Con ruedas andaderas andador caminar caminador apoyo"
      ],
      [
        "Muletas axilares juveniles · CA801LS",
        "#producto/ca801ls",
        "CareMax Juvenil muletas caminar apoyo"
      ],
      [
        "Muletas axilares para adulto alto · CA801LL",
        "#producto/ca801ll",
        "CareMax Adulto alto muletas caminar apoyo"
      ]
    ]
  },
  {
    "slug": "climatizacion",
    "title": "Climatización",
    "note": "Aires de 3, 5, 10 y 20 toneladas",
    "list": [
      [
        "NEX 3 toneladas · Split · 3 TR",
        "#producto/a3",
        "NEX 36.000 BTU/h 3 3ton 3tr 36000btu aire acondicionado refrigeración climatización split"
      ],
      [
        "NEX 5 toneladas · Split · 5 TR",
        "#producto/a5",
        "NEX 60.000 BTU/h 5 5ton 5tr 60000btu aire acondicionado refrigeración climatización split"
      ],
      [
        "NEX 10 toneladas · Proyecto · 10 TR",
        "#producto/a10",
        "NEX 120.000 BTU/h 10 10ton 10tr 120000btu aire acondicionado refrigeración climatización "
      ],
      [
        "NEX 20 toneladas · Proyecto · 20 TR",
        "#producto/a20",
        "NEX 240.000 BTU/h 20 20ton 20tr 240000btu aire acondicionado refrigeración climatización "
      ]
    ]
  }
];
const destination=(slug)=>window.LOCAL_FILES?.[slug] || '../'+slug+'/';
const link=()=>window.LOCAL_FILES?.home || '../';
const icon = (id, cls = '') =>
  `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ''}</svg>`;

const B = (act, inner, cls = '', label = '', attr = '') =>
  `<button type="button" data-a="${esc(act)}" class="${cls}"${label ? ` aria-label="${esc(label)}"` : ''} ${attr}>${inner}</button>`;
const IB = (act, name, label, cls = 'bare') => B(act, icon(name), cls, label);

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

const appLogo = `<svg class="app-lockup" viewBox="0 0 687.83 151.66" fill="none" aria-hidden="true" focusable="false"><path fill="currentColor" d="M556.72,75.82h3.19l10.18,26.62h-5.4l-6.37-18.18l-6.37,18.18h-5.4L556.72,75.82z M551.43,93.34h14.01v4.83 h-14.01V93.34z"/><path fill="currentColor" d="M573.38,75.82h5.02v26.62h-5.02V75.82z M575.67,87.28h8.51c0.6,0,1.13-0.14,1.58-0.41 c0.46-0.28,0.81-0.66,1.07-1.16c0.26-0.5,0.38-1.07,0.38-1.72c0-0.66-0.13-1.24-0.38-1.75s-0.6-0.9-1.06-1.17 c-0.46-0.28-0.99-0.41-1.6-0.41h-8.51v-4.83h8.39c1.66,0,3.12,0.34,4.39,1.02c1.26,0.68,2.24,1.63,2.94,2.87 c0.7,1.23,1.04,2.66,1.04,4.28c0,1.62-0.35,3.05-1.04,4.28c-0.7,1.23-1.68,2.18-2.94,2.85c-1.26,0.67-2.73,1.01-4.39,1.01h-8.39 V87.28z"/><path fill="currentColor" d="M596.36,75.82h5.02v26.62h-5.02V75.82z M598.65,87.28h8.51c0.6,0,1.13-0.14,1.58-0.41 c0.46-0.28,0.81-0.66,1.07-1.16c0.26-0.5,0.38-1.07,0.38-1.72c0-0.66-0.13-1.24-0.38-1.75c-0.25-0.51-0.6-0.9-1.06-1.17 c-0.46-0.28-0.99-0.41-1.6-0.41h-8.51v-4.83h8.39c1.66,0,3.12,0.34,4.39,1.02c1.26,0.68,2.24,1.63,2.94,2.87 c0.7,1.23,1.04,2.66,1.04,4.28c0,1.62-0.35,3.05-1.04,4.28c-0.7,1.23-1.68,2.18-2.94,2.85c-1.26,0.67-2.73,1.01-4.39,1.01h-8.39 V87.28z"/><path fill="currentColor" d="M417.52,44.14c0.68,0.07,1.37,0.14,2.05,0.19c7.89,0.68,15.06,3.3,21.35,8.13 c8.3,6.37,13.27,14.82,15.35,25.02c0.76,3.74,1.04,7.53,0.85,11.33c-0.54,10.81-4.33,20.29-11.87,28.14 c-5.77,6.02-12.78,9.87-20.93,11.63c-2.68,0.58-5.38,0.88-8.12,0.92c-9.81,0.13-18.69-2.58-26.45-8.64 c-6.53-5.09-10.96-11.68-13.55-19.51c-1.03-3.11-1.68-6.3-1.99-9.57c-0.79-8.23,0.27-16.18,3.87-23.66 c5.77-12.01,15.14-19.7,28.13-22.88c2.42-0.59,4.88-0.9,7.36-1.02c0.13-0.01,0.25-0.04,0.38-0.07 C415.14,44.14,416.33,44.14,417.52,44.14z M383.87,87.51c-0.03,1.84,0.25,4.48,0.82,7.09c1.48,6.69,4.54,12.53,9.56,17.23 c7.78,7.28,17.03,9.89,27.45,8c8.66-1.57,15.37-6.26,20.15-13.65c3.31-5.12,4.96-10.78,5.33-16.85c0.24-3.99-0.09-7.91-1.12-11.77 c-1.88-7.06-5.54-13.02-11.3-17.56c-7.45-5.87-15.94-7.91-25.23-6.18c-9.74,1.81-16.89,7.28-21.6,15.94 C385.09,75.03,383.88,80.71,383.87,87.51z"/><path fill="currentColor" d="M76.5,44.14c0.83,0.07,1.66,0.14,2.49,0.2c7.21,0.48,13.91,2.58,19.93,6.6c2.36,1.58,4.56,3.4,6.83,5.12 c0.05,0.04,0.09,0.09,0.16,0.18c-2.11,2.42-4.22,4.83-6.34,7.27c-0.86-0.73-1.69-1.45-2.53-2.16c-4.29-3.64-9.12-6.22-14.67-7.26 c-2.08-0.39-4.2-0.6-6.31-0.75c-4.46-0.31-8.79,0.33-12.94,2.03c-6.92,2.83-12.03,7.66-15.59,14.18c-2.13,3.91-3.4,8.1-3.93,12.51 c-0.38,3.13-0.35,6.26-0.03,9.4c0.46,4.43,1.55,8.69,3.59,12.66c4.2,8.2,10.84,13.33,19.79,15.49c2.47,0.6,4.98,0.88,7.52,0.91 c8.76,0.11,16.61-2.55,23.65-7.7c0.25-0.18,0.36-0.37,0.36-0.69c-0.01-6.32-0.01-12.64-0.01-18.96c0-0.13-0.01-0.26-0.02-0.44 c-8.75,0-17.49,0-26.28,0c0-3.1,0-6.15,0-9.24c11.89,0,23.79,0,35.76,0c0,0.19,0,0.38,0,0.57c0,10.68,0,21.36,0.01,32.04 c0,0.4-0.12,0.66-0.41,0.92c-6.51,5.78-14.03,9.56-22.52,11.43c-3.04,0.67-6.13,1.01-9.24,1.06c-6.03,0.09-11.89-0.82-17.5-3.08 c-8.89-3.58-15.55-9.64-19.97-18.14c-2.23-4.29-3.65-8.85-4.3-13.64c-0.25-1.87-0.36-3.76-0.53-5.64 c-0.01-0.11-0.04-0.22-0.07-0.33c0-1.09,0-2.17,0-3.26c0.02-0.11,0.06-0.22,0.07-0.33c0.1-2.96,0.51-5.88,1.23-8.76 c2.43-9.69,7.32-17.84,15.24-24.04c6.02-4.71,12.9-7.29,20.51-7.96c0.7-0.06,1.4-0.13,2.1-0.2C73.87,44.14,75.18,44.14,76.5,44.14 z"/><path fill="currentColor" d="M370.15,128.17c-0.43,0-0.79,0-1.15,0c-2.98,0-5.96-0.01-8.95,0.01c-0.39,0-0.57-0.11-0.73-0.46 c-3.19-7.06-6.41-14.11-9.6-21.16c-0.16-0.35-0.33-0.48-0.72-0.48c-14.36,0.01-28.73,0.01-43.09,0c-0.43,0-0.6,0.17-0.76,0.52 c-3.19,7.04-6.39,14.07-9.58,21.12c-0.16,0.36-0.34,0.47-0.73,0.47c-3.08-0.02-6.16-0.01-9.24-0.01c-0.15,0-0.29,0-0.5,0 c0.07-0.18,0.11-0.31,0.17-0.44c5.77-12.47,11.53-24.93,17.3-37.4c5.33-11.51,10.66-23.02,15.99-34.53 c1.61-3.48,3.23-6.97,4.83-10.46c0.13-0.29,0.28-0.42,0.62-0.42c2.41,0.02,4.81,0.02,7.22,0c0.33,0,0.48,0.1,0.62,0.4 c8.08,17.47,16.17,34.94,24.26,52.41c4.61,9.96,9.22,19.93,13.83,29.89C370,127.79,370.06,127.96,370.15,128.17z M309.63,96.95 c11.91,0,23.75,0,35.64,0c-5.93-13.03-11.83-26.01-17.77-39.08C321.53,70.93,315.59,83.92,309.63,96.95z"/><path fill="currentColor" d="M181.97,45.55c3.23,0,6.42,0,9.66,0c0,0.2,0,0.38,0,0.55c0,15.83,0.04,31.67-0.02,47.5 c-0.02,6.18-1.08,12.2-3.75,17.84c-4.28,9.05-11.39,14.62-21.1,16.93c-4.21,1-8.49,1.21-12.79,0.9c-4.57-0.32-8.95-1.34-13.1-3.33 c-6.08-2.91-10.59-7.42-13.65-13.41c-1.86-3.64-2.98-7.52-3.59-11.56c-0.38-2.53-0.55-5.06-0.55-7.61c-0.01-15.7,0-31.4,0-47.1 c0-0.23,0-0.45,0-0.7c3.24,0,6.43,0,9.66,0c0,0.23,0,0.44,0,0.64c0,15.55-0.01,31.11,0.01,46.66c0,3.86,0.42,7.67,1.58,11.37 c1.36,4.33,3.59,8.1,7.14,11c2.78,2.27,5.97,3.68,9.47,4.4c5.11,1.04,10.21,0.98,15.23-0.47c6.96-2.02,11.51-6.61,13.9-13.39 c0.96-2.72,1.52-5.54,1.69-8.42c0.12-1.97,0.18-3.94,0.19-5.91c0.01-15.08,0.01-30.15,0.01-45.23 C181.97,45.99,181.97,45.78,181.97,45.55z"/><path fill="currentColor" d="M208.78,45.54c3.26,0,6.43,0,9.66,0c0,0.23,0,0.43,0,0.64c0,15.7-0.02,31.4,0.01,47.1 c0.01,4.31,0.59,8.55,2.15,12.6c2.83,7.36,8.09,11.97,15.78,13.68c5.31,1.18,10.63,1.07,15.85-0.52 c6.45-1.97,10.81-6.23,13.25-12.48c1.04-2.66,1.67-5.43,1.89-8.27c0.16-2.01,0.28-4.04,0.28-6.05 c0.02-15.34,0.01-30.68,0.01-46.01c0-0.21,0-0.42,0-0.67c3.21,0,6.4,0,9.66,0c0,0.17,0,0.34,0,0.51c0,15.77,0.03,31.53-0.02,47.3 c-0.02,5.98-0.98,11.81-3.42,17.32c-3.98,8.98-10.74,14.77-20.21,17.37c-4.6,1.27-9.29,1.54-14.04,1.21 c-4.77-0.34-9.35-1.42-13.62-3.59c-7.04-3.56-11.79-9.17-14.58-16.48c-1.2-3.13-1.98-6.36-2.29-9.69 c-0.2-2.14-0.36-4.29-0.36-6.44c-0.03-15.6-0.02-31.2-0.02-46.8C208.78,46.04,208.78,45.81,208.78,45.54z"/><path fill="currentColor" d="M470.4,54.18c0-5.42,4.32-9.73,9.75-9.73c5.35,0,9.72,4.38,9.71,9.75c-0.01,5.42-4.37,9.7-9.85,9.7 C474.7,63.89,470.4,59.53,470.4,54.18z M480.14,61.92c4.2,0,7.71-3.49,7.72-7.68c0.01-4.33-3.46-7.83-7.77-7.83 c-4.2,0-7.72,3.52-7.73,7.74C472.36,58.43,475.85,61.92,480.14,61.92z"/><path fill="currentColor" d="M425.8,102.4c-0.07,5.08-3.61,9.36-8.54,10.25c-4.9,0.88-9.78-2.13-11.34-7.01 c-1.74-5.41,1.16-11.26,6.45-13.03c5.61-1.89,11.7,1.49,13.05,7.27C425.6,100.71,425.67,101.56,425.8,102.4z M420.61,102.17 c-0.05-0.29-0.08-0.85-0.24-1.38c-0.64-2.12-2.03-3.5-4.26-3.78c-1.95-0.24-3.56,0.48-4.67,2.14c-1.3,1.96-1.21,4.83,0.18,6.73 c1.66,2.27,4.78,2.69,6.98,0.92C419.99,105.69,420.57,104.19,420.61,102.17z"/><path fill="currentColor" d="M484.56,59.05c-0.8,0-1.5,0.02-2.2-0.02c-0.15-0.01-0.32-0.2-0.42-0.34c-0.66-0.96-1.33-1.92-1.94-2.91 c-0.28-0.46-0.6-0.7-1.15-0.61c-0.19,0.03-0.39,0-0.64,0c0,1.29,0,2.55,0,3.84c-0.67,0-1.29,0-1.94,0c0-3.22,0-6.45,0-9.73 c0.96,0,1.91-0.01,2.85,0c0.81,0.01,1.62-0.05,2.41,0.06c1.4,0.2,2.34,1.25,2.49,2.61c0.13,1.24-0.6,2.43-1.83,2.98 c-0.07,0.03-0.15,0.07-0.28,0.13C482.78,56.37,483.64,57.66,484.56,59.05z M478.23,53.13c0.33,0.02,0.64,0.07,0.95,0.07 c0.64,0,1.28-0.02,1.92-0.04c0.52-0.02,0.88-0.34,0.93-0.83c0.05-0.47-0.27-0.96-0.77-0.98c-1.01-0.05-2.02-0.02-3.04-0.02 C478.23,51.94,478.23,52.53,478.23,53.13z"/><path fill="#E95019" d="M652.12,110.31H512.99c-6.82,0-12.36-5.55-12.36-12.36V79.59c0-6.82,5.55-12.36,12.36-12.36h139.13 c6.82,0,12.36,5.55,12.36,12.36v18.36C664.48,104.77,658.93,110.31,652.12,110.31z M512.99,70.23c-5.16,0-9.36,4.2-9.36,9.36 v18.36c0,5.16,4.2,9.36,9.36,9.36h139.13c5.16,0,9.36-4.2,9.36-9.36V79.59c0-5.16-4.2-9.36-9.36-9.36H512.99z"/></svg>`;
const homeIcon = `<svg class="home-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path fill-rule="evenodd" clip-rule="evenodd" d="M21 10.1503V17.9668C21 20.1943 19.2091 22 17 22H7C4.79086 22 3 20.1943 3 17.9668V10.1503C3 8.93937 3.53964 7.7925 4.46986 7.02652L9.46986 2.90935C10.9423 1.69689 13.0577 1.69688 14.5301 2.90935L19.5301 7.02652C20.4604 7.7925 21 8.93937 21 10.1503ZM10 17.25C9.58579 17.25 9.25 17.5858 9.25 18C9.25 18.4142 9.58579 18.75 10 18.75H14C14.4142 18.75 14.75 18.4142 14.75 18C14.75 17.5858 14.4142 17.25 14 17.25H10Z" fill="currentColor"/></svg>`;
const searchIcon = `<svg class="search-icon" viewBox="0 0 21 20" fill="none" aria-hidden="true" focusable="false"><path d="M18.7814 18.3327L17.074 16.666M1.70703 9.58268C1.70703 5.21043 5.33816 1.66602 9.81738 1.66602C14.2966 1.66602 17.9277 5.21043 17.9277 9.58268C17.9277 13.9549 14.2966 17.4993 9.81738 17.4993C5.33816 17.4993 1.70703 13.9549 1.70703 9.58268Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const cartGlyph = `<svg class="cart-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M5.00014 14H18.1359C19.1487 14 19.6551 14 20.0582 13.8112C20.4134 13.6448 20.7118 13.3777 20.9163 13.0432C21.1485 12.6633 21.2044 12.16 21.3163 11.1534L21.9013 5.88835C21.9355 5.58088 21.9525 5.42715 21.9031 5.30816C21.8597 5.20366 21.7821 5.11697 21.683 5.06228C21.5702 5 21.4155 5 21.1062 5H4.50014M2 2H3.24844C3.51306 2 3.64537 2 3.74889 2.05032C3.84002 2.09463 3.91554 2.16557 3.96544 2.25376C4.02212 2.35394 4.03037 2.48599 4.04688 2.7501L4.95312 17.2499C4.96963 17.514 4.97788 17.6461 5.03456 17.7462C5.08446 17.8344 5.15998 17.9054 5.25111 17.9497C5.35463 18 5.48694 18 5.75156 18H19M7.5 21.5H7.51M16.5 21.5H16.51M8 21.5C8 21.7761 7.77614 22 7.5 22C7.22386 22 7 21.7761 7 21.5C7 21.2239 7.22386 21 7.5 21C7.77614 21 8 21.2239 8 21.5ZM17 21.5C17 21.7761 16.7761 22 16.5 22C16.2239 22 16 21.7761 16 21.5C16 21.2239 16.2239 21 16.5 21C16.7761 21 17 21.2239 17 21.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const guestIcon = `<svg class="guestIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><ellipse cx="12" cy="17.5" rx="7" ry="3.5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const truckIcon = `<svg class="truckIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M14 19V7M14 19H16M14 19H9M14 7C14 4.79086 12.2091 3 10 3H6C3.79086 3 2 4.79086 2 7V15C2 16.8652 3.27667 18.4323 5.00384 18.875M14 7H17.2091C17.7172 7 18.2063 7.1934 18.577 7.54093L21.3679 10.1574C21.7712 10.5355 22 11.0636 22 11.6165V17C22 18.1046 21.1046 19 20 19M20 19C20 20.1046 19.1046 21 18 21C16.8954 21 16 20.1046 16 19M20 19C20 17.8954 19.1046 17 18 17C16.8954 17 16 17.8954 16 19M9 19C9 20.1046 8.10457 21 7 21C5.89543 21 5 20.1046 5 19C5 18.958 5.00129 18.9163 5.00384 18.875M9 19C9 17.8954 8.10457 17 7 17C5.93742 17 5.06838 17.8286 5.00384 18.875" stroke="currentColor" stroke-width="1.5"/><path d="M10 8L8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 12L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const storeIcon = `<svg class="storeIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M2.5 8.5L4.5 3.5H19.5L21.5 8.5C21.5 9.81 20.44 10.88 19.13 10.88C17.81 10.88 16.75 9.81 16.75 8.5C16.75 9.81 15.69 10.88 14.38 10.88C13.06 10.88 12 9.81 12 8.5C12 9.81 10.94 10.88 9.63 10.88C8.31 10.88 7.25 9.81 7.25 8.5C7.25 9.81 6.19 10.88 4.88 10.88C3.56 10.88 2.5 9.81 2.5 8.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 10.88V20.5H20V10.88" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.5 20.5V15.5C9.5 14.95 9.95 14.5 10.5 14.5H13.5C14.05 14.5 14.5 14.95 14.5 15.5V20.5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

// Cabecera compartida por las tiendas. La categoría se identifica en la portada.
const shopSearchLabel = 'Buscar en la tienda';
const sitePreference = 'guuao.tiendas.sede';
const deliveryPreference = 'guuao.tiendas.modalidad';
const locations = ['Caracas', 'Porlamar', 'Valencia', 'Maracay', 'Barquisimeto', 'Maracaibo', 'Puerto La Cruz', 'Ciudad Guayana'];
let point = '', pickup = false;
function restorePoint() {
  point = loadData(sitePreference, '');
  if (!locations.includes(point)) point = '';
  pickup = loadData(deliveryPreference, false) === true;
}
restorePoint();

function pageHeader() {
  const logoButton = `<a href="${link()}" class="app-brand" aria-label="GUUAO · Inicio">${appLogo}</a>`;
  const choosePoint = B('point', `${icon('MapPin')}<span><span class="mode-label"></span><strong><span class="point-label"></span>${icon('ChevronDown')}</strong></span>`, 'location');
  const favorite = B('saved', icon('Heart') + '<span class="fav-count"></span>', 'fav-nav', 'Favoritos');
  const top = `<div class="head-row">${logoButton}${desktopNavigation()}${choosePoint}${favorite}${desktopUtilities()}</div>`;
  const search = `<div class="search-wrap"><form class="search" role="search" autocomplete="off">
    ${searchIcon}<input type="search" placeholder="${shopSearchLabel}" aria-label="${shopSearchLabel}" id="search" maxlength="60" enterkeyhint="search" aria-controls="matches" aria-describedby="search-help">
    ${B('erase', icon('X'), 'bare clear', 'Borrar búsqueda', 'hidden')}
    </form><span id="search-help" class="sr-only">Escribe un término y pulsa Intro para buscar.</span><div id="matches" hidden></div></div>`;
  return `
    ${top}<div class="shop-actions">
    ${IB('leave', 'ChevronLeft', 'Volver a GUUAO', 'disc back-nav')}
    ${B('leave', homeIcon, 'disc home-nav', 'Inicio')}
    ${search}
    ${IB('filtermenu', 'SlidersHorizontal', 'Filtrar catálogo', 'disc tune')}
    ${IB('point', 'MapPin', 'Elegir tienda', 'disc point-nav')}
    </div>`;
}

function attachHeader() {
  const head = $('.main-head'), brandRow = $('.head-row'), back = $('.back-nav');
  const search = $('#search'), wide = matchMedia('(min-width:1200px)');
  let previous;
  function reposition() {
    const compact = !wide.matches && window.scrollY >= 53;
    if (compact === previous) return;
    previous = compact;
    const active = document.activeElement;
    brandRow.inert = compact;
    head.classList.toggle('is-compact', compact);
    back.setAttribute('aria-label', compact ? 'Volver a la portada' : 'Volver a GUUAO');
    search.placeholder = compact ? 'Buscar' : shopSearchLabel;
    if (compact && brandRow.contains(active)) {
      $(active.closest('.location') ? '.point-nav' : '.back-nav').focus({ preventScroll: true });
    } else if (!compact && active?.closest('.point-nav')) {
      $('.location').focus({ preventScroll: true });
    }
  }
  reposition();
  addEventListener('scroll', reposition, { passive: true });
  addEventListener('pageshow', reposition);
  wide.addEventListener('change', reposition);
}

// La barra de escritorio de la app es común. La demo se limita a las cinco tiendas.
function modeToggle() {
  return `<div class="mode-toggle" role="group" aria-label="Modalidad">
    ${B('mode:0', truckIcon + '<span>Envío</span>', '', 'Envío')}
    ${B('mode:1', storeIcon + '<span>Retiro</span>', '', 'Retiro')}
  </div>`;
}
function desktopNavigation() {
  return `<nav class="global-nav" aria-label="GUUAO">
    <a href="${link()}">Inicio</a>${B('browse', 'Categorías')}${B('app:promos', 'Promos')}${B('app:club', 'Club')}${B('saved', 'Para ti', 'personal')}
    </nav>${B('globalSearch', searchIcon + '<span>Buscar<span> productos o marcas</span></span>', 'global-search', 'Buscar productos o marcas en GUUAO')}${modeToggle()}`;
}
function desktopUtilities() {
  return `<div class="utilities">
    ${B('cart', cartGlyph + '<b class="items-count" hidden>0</b>', 'cart-btn', 'Carrito')}
    ${B('app:profile', guestIcon, 'guest', 'Mi perfil')}
    </div>`;
}

let handlers = {}, mounted, sheet;
let selected = { saved: 0, cart: 0, filtered: false };
function sync(patch = {}) {
  if (!mounted) return;
  Object.assign(selected, patch);
  if (typeof patch.point === 'string') point = patch.point;
  if (typeof patch.pickup === 'boolean') pickup = patch.pickup;
  const { saved, cart, filtered } = selected;
  const mode = pickup ? 'Retiro' : 'Envío desde', label = point || 'Elige tu tienda';
  $('.main-head .mode-label').textContent = mode;
  $('.main-head .point-label').textContent = label;
  $('.main-head .point-nav').setAttribute('aria-label', point ? `Elegir tienda · ${mode} ${point}` : 'Elegir tienda');
  $('.main-head .fav-nav').setAttribute('aria-label', saved ? 'Favoritos · ' + saved : 'Favoritos');
  $('.main-head .fav-count').innerHTML = saved ? `<span class="fav-bubble">${Number(saved)}</span>` : '';
  $('.main-head .tune').classList.toggle('filtered', !!filtered);
  $('.main-head .tune').setAttribute('aria-label', 'Filtrar catálogo' + (filtered ? ', con filtros' : ''));
  $$('.main-head .mode-toggle button, .guuao-sheet .mode-toggle button').forEach((b) =>
    b.setAttribute('aria-pressed', b.dataset.a === 'mode:' + Number(pickup)));
  $('.main-head .items-count').hidden = !cart;
  $('.main-head .items-count').textContent = cart;
  $('.main-head .cart-btn').setAttribute('aria-label', cart ? `Carrito · ${cart}` : 'Carrito');
}
function sheetLayout(title, content) {
  if (!sheet) {
    sheet = document.createElement('dialog');
    sheet.className = 'guuao-sheet';
    sheet.setAttribute('aria-labelledby', 'guuao-sheet-title');
    document.body.appendChild(sheet);
    sheet.addEventListener('click', (event) => {
      if (event.target === sheet) {
        const r = sheet.getBoundingClientRect();
        if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) sheet.close();
      }
      if (event.target.closest('a')) sheet.close();
      const action = event.target.closest('button[data-a]')?.dataset.a;
      event.stopPropagation();
      if (action) act(action);
    });
    sheet.addEventListener('keydown', event=>event.stopPropagation());
  }
  sheet.innerHTML = `<div class="guuao-sheet-top"><h2 id="guuao-sheet-title" tabindex="-1">${title}</h2>
    ${IB('dismissPanel', 'X', 'Cerrar', 'sheet-x')}</div><div class="guuao-sheet-body">${content}</div>`;
  if (!sheet.open) sheet.showModal();
  $('#guuao-sheet-title').focus({preventScroll:true});
  sync();
}
function pointPage() {
  sheetLayout('Elige tu tienda', `${modeToggle()}<p>Sedes de ejemplo. Puedes seguir sin elegir una. La ciudad de entrega o del proyecto se elige por separado.</p>
    <div class="guuao-sheet-list">${locations.map((c,i)=>B('choosePoint:'+i,c+icon(point===c?'CircleCheck':'ChevronRight'),point===c?'current':'')).join('')}
    ${point?B('choosePoint:-1','Quitar selección'+icon('X')):''}</div>`);
}
function shellPage(section) {
  const info = {
    profile: ['Mi perfil', 'Invitado en la demo. Tus selecciones se guardan en este navegador.'],
    promos: ['Promos', 'Esta demostración no incluye promociones.'],
    club: ['Club', 'Los beneficios de GUUAO Club se consultan en la app. La demo no gestiona membresías.'],
  }[section];
  const jump=(id,title)=>B(id,esc(title)+icon('ChevronRight'));
  const actions=section==='profile'
      ? jump('point',point||'Elige tu tienda')+jump('saved','Favoritos')+jump('cart','Carrito')
      : jump('browse','Ir al catálogo');
  sheetLayout(info[0], `<p>${info[1]}</p><div class="guuao-sheet-list">${actions}</div>`);
}
function globalResults(words) {
  const terms = normalize(words).split(' ').filter(Boolean);
  const rows=[];
  for(const group of directory) {
    const store = 'GUUAO ' + group.title;
    const row=(hash,name,desc)=>`<a href="${destination(group.slug)+hash}"><span><strong>${esc(name)}</strong><small>${esc(desc)}</small></span>${icon('ChevronRight')}</a>`;
    if(!terms.length || terms.every(t=>normalize(store).includes(t))) {
      rows.push(row('',store,group.note));
      continue;
    }
    for (const [name,hash,tags] of group.list) {
      const key = normalize([store, name, tags].join(' '));
      if (terms.every(t=>key.includes(t)) || key.replaceAll(' ','').includes(terms.join(''))) rows.push(row(hash,name,store));
    }
  }
  $('.guuao-sheet-list').innerHTML=rows.join('')||'<p>Sin coincidencias en las cinco tiendas. Prueba con otra palabra.</p>';
}
function openSearch() {
  sheetLayout('Buscar en GUUAO',`<label class="all-search">${searchIcon}<input id="all-search" type="search" autocomplete="off" maxlength="70" aria-label="Buscar productos o marcas" placeholder="Buscar productos o marcas"></label>
     <div class="guuao-sheet-list" aria-live="polite"></div>`);
  globalResults('');
  $('#all-search').addEventListener('input',e=>globalResults(e.target.value));
  $('#all-search').focus({preventScroll:true});
}
function act(action) {
  const [name, id]=action.split(':');
  const search=$('#search');
  if(name==='erase'){
    search.value='';
    search.focus({preventScroll:true});
    search.dispatchEvent(new Event('input',{bubbles:true}));
    return;
  }
  $('#matches').hidden=true;
  if(name!=='mode'&&sheet?.open)sheet.close();
  switch(name) {
    case 'leave':
      if (mounted.classList.contains('is-compact'))
        window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      else location.href=link();
      break;
    case 'point':
      if(handlers.point) handlers.point(); else pointPage();
      break;
    case 'choosePoint':
      point=locations[Number(id)]||'';
      persist(sitePreference,point);
      sync();
      break;
    case 'mode':
      if (handlers.mode) handlers.mode(id==='1');
      else {
        pickup=id==='1';
        persist(deliveryPreference,pickup);
        sync();
      }
      break;
    case 'saved':handlers.saved();break;
    case 'filtermenu':handlers.filter();break;
    case 'cart':handlers.cart();break;
    case 'browse':handlers.catalog();break;
    case 'globalSearch':openSearch();break;
    case 'app':shellPage(id);break;
  }
}
function mount(bindings) {
  handlers=bindings;
  const head=$('.main-head');
  if(mounted===head)return;
  mounted=head;
  head.innerHTML=pageHeader();
  head.addEventListener('click', e=>{
    const button=e.target.closest('button[data-a]');
    if(!button||button.closest('#matches'))return;
    e.stopPropagation();
    act(button.dataset.a);
  });
  attachHeader();
  sync();
  const reload = () => {
    if (!handlers.point) { restorePoint(); sync(); }
  };
  addEventListener('pageshow',reload);
  addEventListener('storage', e=>{if(!e.key||e.key===sitePreference||e.key===deliveryPreference) reload()});
}
return {mount,sync,markup:pageHeader};

})();
