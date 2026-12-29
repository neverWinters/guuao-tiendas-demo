'use strict';
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const lowMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const safe = (str) => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad = n => String(n).padStart(2,'0');
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const icons = {
    back: '<path d="m14 5-7 7 7 7"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    smallDown: '<path d="m5 9 7 7 7-7"/>',
    down: '<path d="M12 3v18m-8-8 8 8 8-8"/>',
    up: '<path d="M12 21V3m-8 8 8-8 8 8"/>',
    right: '<path d="M3 12h18m-8-8 8 8-8 8"/>',
    home: '<path fill="currentColor" d="M3 10q0-1.4 1.4-2.6l5.3-4.2q2.3-1.7 4.6 0l5.3 4.2Q21 8.6 21 10v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z"/><path stroke="white" d="M10 17h4"/>',
    heart:'<path d="M20.8 4.9a5.4 5.4 0 0 0-7.6-.1L12 6l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.7L12 21l8.8-8.5a5.4 5.4 0 0 0 0-7.6Z"/>',
    map: '<path d="M20 10c0 5.4-8 12-8 12S4 15.4 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    search:'<circle cx="10.6" cy="10.6" r="8.3"/><path d="m16.7 16.7 4.9 4.9"/>',
    sliders:'<path d="M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11"/><circle cx="10" cy="6" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="8" cy="18" r="1.8"/>',
    cart:'<path d="M1 2h2l3 14a2 2 0 0 0 2 1.5h12M5 5h17l-1.7 8a1.1 1.1 0 0 1-1.3 1H6"/><circle cx="9" cy="21" r=".8"/><circle cx="18.5" cy="21" r=".8"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    minus:'<path d="M5 12h14"/>',
    close:'<path d="m5 5 14 14M5 19 19 5"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    play:'<path d="m6 4 13 8-13 8Z" fill="currentColor"/>',
    pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
    replay:'<path d="M3 5v6h6M3 11a9 9 0 1 1 .8 5"/>',
    coffee:'<path d="M3 8h14v4a7 7 0 0 1-14 0Zm14 1h2a3 3 0 1 1 0 6h-2M3 22h15M6 2v2m4-3v3m4-2v2"/>',
    link:'<path d="m8 16 8-8M10 6l2-2a5.6 5.6 0 0 1 8 8l-2 2M6 10l-2 2a5.6 5.6 0 0 0 8 8l2-2"/>',
    bin:'<path d="M3 6h18M9 3h6m-9 3 1 15h10l1-15m-8 4v7m4-7v7"/>',
    volume:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 9q3 3 0 6m3-9q6 6 0 12"/>',
    muted:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5"/>',
    image:'<rect x="5" y="3" width="16" height="16" rx="2"/><circle cx="10" cy="8" r="1.5"/><path d="m5 16 4-4 3 3 4-5 5 5M2 6v13a3 3 0 0 0 3 3h13"/>'
  };
  const icon = (name,size=21) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  const btn = (action,val,cls,content,label='',more='') => `<button type="button" class="${cls}" data-action="${action}" data-val="${val}"${label?' aria-label="'+safe(label)+'"':''} ${more}>${content}</button>`;
  const circ = (action,val,ico,label,cls='',size=20) => btn(action,val,'circle '+cls,icon(ico,size),label);

  Object.assign(icons,{
    bag:'<path d="M5 7.5h14l1.5 13a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1zM8.4 9V6a3.6 3.6 0 0 1 7.2 0v3"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
    ice:'<path d="M12 2v20M8.8 4.7 12 8l3.2-3.3M8.8 19.3 12 16l3.2 3.3M3.3 7l17.4 10M4 11l4.5-1-1.1-4.5M16.6 18.5l-1.1-4.4L20 13M3.3 17 20.7 7M4 13l4.5 1-1.1 4.5M16.6 5.5 15.5 10l4.5 1"/>',
    sun:'<path d="M2 19h20m-16 0a6 6 0 0 1 12 0M2 12l1.8 1M6 6l1.6 2.6M12 4v3M18 6l-1.6 2.6M22 12l-1.8 1"/>',
    edit:'<path d="m16 4 4 4M3 21l5.6-1.6 12.1-12a2.9 2.9 0 0 0-4.1-4.1L4.6 15.4Z"/>',
    clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
    arrowback:'<path d="M21 12H3m8-8-8 8 8 8"/>',
    spark:'<path d="M11 3c0 6.3 3.7 10 10 10-6.3 0-10 3.7-10 10C11 16.7 7.3 13 1 13 7.3 13 11 9.3 11 3ZM20 1v6M17 4h6"/>',
    history:'<path d="M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v5l3 2"/>',
    drop:'<path d="M12 2s7 9 7 13a7 7 0 0 1-14 0c0-4 7-13 7-13Z"/>'
  });
  Object.assign(icons,{
    truck:'<path d="M2 6h12v11H8m-4 0H2m12-9h4l4 5v4h-2m-4 0h-2M1 9h6m-5 3h3"/><circle cx="6" cy="17.5" r="2.4"/><circle cx="18" cy="17.5" r="2.4"/>',
    duo:'<path d="M2 6h9l-1 14H4zm11 0h9l-2 14h-6zM4 3h5m6 0h5"/>',
    seal:'<path d="m12 2 8 4v6q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6"/>'
  });
  const groups = {todos:'Todos',negros:'Negros',leche:'Con leche',sabor:'Con sabor'};
  const collection = [
    {id:'expreso',name:'Expreso',group:'negros',phrase:'cortico y fuerte',short:'Cortico',note:'Corto e intenso',desc:'Un sorbo intenso, con una fina capa de crema dorada. Para cuando quieres todo el sabor en una tacita.',keywords:'espresso negro fuerte intenso pequeño sin leche',related:'americano',alt:'Un expreso recién servido bajo la máquina de café.'},
    {id:'americano',name:'Americano',group:'negros',phrase:'negro y largo',short:'Negro y largo',note:'Negro y largo',desc:'Expreso con agua caliente. Conserva el sabor del café negro y te da más tiempo para disfrutarlo.',keywords:'largo negro sin leche agua suave',related:'expreso',alt:'Una mano sostiene la taza de americano junto a la terraza.'},
    {id:'marron',name:'Marrón',group:'leche',phrase:'con leche, pero que sepa a café',short:'Con leche',note:'Con el café al frente',desc:'Un toque de leche suaviza el café sin quitarle protagonismo. El de siempre, para acompañar el desayuno.',keywords:'venezuela marroncito leche fuerte',related:'latte',alt:'Un marrón en taza de vidrio, con el mar al fondo.'},
    {id:'cappuccino',name:'Cappuccino',group:'leche',phrase:'con espumita',short:'Con espumita',note:'Espuma cremosa',desc:'Debajo de esa nube de espuma están el expreso y la leche caliente. La primera cucharadita es para la espuma.',keywords:'capuchino cappuchino capuccino capuchinito espuma espumoso cremoso',related:'mokaccino',alt:'Cappuccino con espuma alta en una taza de cerámica GUUAO.'},
    {id:'latte',name:'Latte clásico',group:'leche',phrase:'suavecito, con leche',short:'Suavecito',note:'Suave y cremoso',desc:'La leche caliente envuelve el expreso y le da una textura sedosa. Para tomártelo despacito.',keywords:'lacteo suave cremoso cafe con leche clasico',related:'vainilla',alt:'Un hilo de leche termina el dibujo de una hoja en el latte.'},
    {id:'vainilla',name:'Latte de vainilla',group:'sabor',phrase:'con un toque de vainilla',short:'Con vainilla',note:'Aroma a vainilla',desc:'Café con leche y un toque de vainilla que se siente desde el primer aroma. Para una pausa dulce.',keywords:'dulce leche vainilla sabor suave',related:'latte',alt:'Latte con dos vainas de vainilla sobre el plato.'},
    {id:'mokaccino',name:'Mokaccino',group:'sabor',phrase:'con chocolate',short:'Con chocolate',note:'Café y chocolate',desc:'El café se encuentra con el chocolate en una taza cremosa. Para esos días en que también te provoca un postre.',keywords:'moca mocca mocha mocaccino mocachino mokachino mocaccinno cacao dulce chocolate leche postre',related:'cappuccino',alt:'Mokaccino con virutas de chocolate en una taza de vidrio.'}
  ];
  // Propuestas de la barra. Los importes de esta demo están en centavos de USD.
  const signatures=[
    {id:'caramelo',name:'Caramelo Salado',note:'Caramelo y escamas de sal',phrase:'dulce con un punto de sal',
      desc:'Latte helado con sirope de caramelo salado. Sobre la espuma fría, una rejilla de caramelo y unas escamas de sal.',side:'Sal',keywords:'dulce salted caramel macchiato sirope jarabe',related:'pistacho',cents:485},
    {id:'pistacho',name:'Nube de Pistacho',note:'Pistacho y espuma fría',phrase:'con pistacho y espumita',
      desc:'Una capa de leche con sirope de pistacho, expreso sobre hielo y espuma fría. Termínalo con el pistacho picado justo antes de tomarlo.',side:'Pistacho',keywords:'verde pistachio nuez latte cremoso',related:'caramelo',cents:550},
    {id:'coco',name:'Coco de la Isla',note:'Sirope de coco y coco tostado',phrase:'con coco tostado',
      desc:'Sirope de coco, leche fría y expreso que se mezcla con el hielo. Las láminas de coco tostado le dan el toque de la isla.',side:'Coco',keywords:'coconut leche tropical jarabe latte isla tostado',related:'moka',cents:465},
    {id:'moka',name:'Moka Crunch',note:'Chocolate oscuro y galleta',phrase:'con chocolate y galleta',
      desc:'Expreso, leche con chocolate oscuro y un hilo de salsa sobre la espuma fría. Agrega la galleta de cacao al final para que cruja.',side:'Galleta',keywords:'moca mocha mokaccino cookie cookies cacao postre chocolate crujiente',related:'coco',cents:520}
  ];
  const launches=[
    {"id":"fresa","name":"Fresa y Crema","note":"Fresa, leche y espuma fría","phrase":"con fresa y espumita","plain":"Leche con sirope de fresa, expreso sobre hielo y una espiral de salsa de fresa en la espuma fría.","extraText":"Termínalo con los trocitos de fresa.","side":"Fresa crujiente","keywords":"frutal fresa fresas rosado crema frutos rojos strawberry latte helado","related":"tiramisu","cents":515},
    {"id":"tiramisu","name":"Tiramisú Helado","note":"Vainilla, cacao y bizcocho","phrase":"con cacao y bizcocho","plain":"Latte de vainilla con expreso, hielo y espuma fría cubierta de cacao. Inspirado en el tiramisú.","extraText":"Agrega el bizcocho al servir.","side":"Bizcocho","keywords":"italiano postre cacao chocolate polvo bizcochitos vainilla soletilla tiramisu helado","related":"fresa","cents":555},
    {"id":"menta","name":"Moka de Menta","note":"Menta y chocolate oscuro","phrase":"de chocolate con menta","plain":"Sirope de menta verde en la leche fría, expreso y vetas de chocolate oscuro que llegan hasta la espuma.","extraText":"Añade las virutas de chocolate al final.","side":"Virutas de chocolate","keywords":"menta mint chocomenta chocolate oscuro moka mocha verde refrescante leche moca","related":"avellana","cents":510},
    {"id":"avellana","name":"Avellana Crunch","note":"Avellana tostada y chocolate","phrase":"con avellanas tostadas","plain":"Leche con sirope de avellana, expreso, hielo y salsa de chocolate en las paredes del vaso.","extraText":"La avellana tostada y el chocolate van aparte para que crujan.","side":"Avellana y chocolate","keywords":"avellana avellanas hazelnut latte chocolate praliné praline nueces tostadas crocante","related":"menta","cents":540},
    {"id":"naranja","name":"Naranja Espresso","note":"Jugo de naranja y expreso","phrase":"con naranja y mucho hielo","plain":"Jugo de naranja frío, hielo y expreso servido despacio para que se vean las dos capas.","extraText":"Lleva media rueda de naranja dentro del vaso.","fruit":true,"finishKey":"wheel","keywords":"fruta frutal citrico naranja jugo zumo natural orange sin leche espresso negro","related":"parchita","cents":435},
    {"id":"parchita","name":"Parchita Espresso","note":"Parchita y café sobre hielo","phrase":"con el toque ácido de la parchita","plain":"Una base fría de parchita y agua con expreso sobre hielo. Ácida al principio, con un final de café.","extraText":"La pulpa conserva sus semillas.","fruit":true,"finishKey":"seeds","keywords":"fruta frutal parchita maracuya maracuyá tropical jugo passion fruit maracuja sin leche espresso","related":"naranja","cents":460},
    {"id":"arequipe","name":"Latte de Arequipe","note":"Arequipe y galleta de vainilla","phrase":"con arequipe y galleta","plain":"Vetas de arequipe en la leche fría, expreso sobre hielo y una espiral de arequipe sobre la espuma.","extraText":"Termínalo con galleta de vainilla.","side":"Galleta de vainilla","keywords":"dulce de leche cajeta arequipe galleta vainilla leche tostada espiral postre","related":"papelon","cents":495},
    {"id":"papelon","name":"Canela y Papelón","note":"Melado de papelón y canela","phrase":"con un toque de papelón","plain":"Melado de papelón en el fondo, leche fría y expreso sobre hielo.","extraText":"Un corazón de canela espolvoreada corona la espuma.","finishKey":"spice","keywords":"papelon canela melado panela papelón especias latte leche corazón dulce golfeado","related":"arequipe","cents":475}
  ];
  const newIDs=launches.map(d=>d.id);
  launches.forEach(d=>{d.desc=d.plain+' '+d.extraText});
  const editions=[
    {label:'Antojos',short:'Postres',scene:'antojos',menu:newIDs.slice(0,4),spots:['avellana','fresa','tiramisu','menta']},
    {label:'De aquí',short:'Frutales',scene:'aqui',menu:newIDs.slice(4),spots:['papelon','naranja','arequipe','parchita']},
    {label:'De la casa',short:'De la casa',scene:'cuatro',menu:signatures.map(d=>d.id),spots:['coco','pistacho','caramelo','moka']}
  ];
  signatures.unshift(...launches);
  const specials=signatures.map(d=>d.id);
  const isSpecial=id=>specials.includes(id);
  collection.push(...signatures.map(d=>({...d,group:'sabor'})));

  const drinks = new Map(collection.map(d=>[d.id,d]));

  const area=$('#main'), topBar=$('.main-head'), modal=$('#dialog');
  const ids=[...specials,'cappuccino','vainilla-frio','mokaccino-frio','latte','marron','americano-frio','expreso','mokaccino','latte-frio','vainilla','americano'];
  const flavors=['cappuccino','expreso','mokaccino','latte','americano','vainilla','marron'];
  const isIced=id=>isSpecial(id)||id.endsWith('-frio');
  const base=id=>id.replace(/-frio$/,'');
  const isLatte=id=>['latte','vainilla'].includes(base(id));
  const withMilk=id=>!drinks.get(base(id)).fruit&&drinks.get(base(id)).group!=='negros';
  const temperature=id=>isSpecial(id)?'Con hielo · 16 oz':isIced(id)?'Con hielo':'Caliente';
  const hasIce=id=>ids.includes(base(id)+'-frio');
  const name=id=>drinks.get(base(id)).name+(isIced(id)&&!isSpecial(id)?' con hielo':'');
  const intro={
    expreso:'Una dosis de café negro en su versión más corta, con una fina capa de crema dorada.',
    americano:'Un expreso al que le sumamos agua caliente. Negro, largo y para disfrutar sin apuro.',
    cappuccino:'Un expreso, leche caliente y una nube de espuma con un toque de cacao.',
    marron:'El clásico venezolano. Un toque de leche que deja el sabor del café al frente.',
    latte:'Expreso con leche al vapor y una fina capa de microespuma. Suave desde el primer sorbo.',
    vainilla:'La suavidad de la leche y el aroma de vainilla acompañan al expreso.',
    mokaccino:'Expreso y chocolate con leche, espuma y virutas de chocolate oscuro.',
    'americano-frio':'Expreso y agua sobre cubos de hielo. Todo el sabor del café negro en un trago refrescante.',
    'latte-frio':'Leche fría, expreso y hielo para una pausa suave y refrescante.',
    'vainilla-frio':'Leche con vainilla, cubos de hielo y un expreso que se mezcla en cada sorbo.',
    'mokaccino-frio':'Café, chocolate y leche sobre hielo, coronados con crema batida y un hilo de chocolate.'
  };
  const details={
    cappuccino:'Espuma de leche y cacao',expreso:'Corto e intenso',americano:'Negro y largo',
    marron:'Café con un toque de leche',latte:'Suave y cremoso',vainilla:'Leche y vainilla',mokaccino:'Café con chocolate',
    'americano-frio':'Negro sobre hielo','latte-frio':'Expreso y leche fría','vainilla-frio':'Vainilla y leche fría','mokaccino-frio':'Chocolate y crema batida'
  };
  const price={expreso:145,americano:195,marron:235,cappuccino:295,latte:285,vainilla:335,mokaccino:365};
  for(const d of signatures){
    intro[d.id]=d.desc; details[d.id]=d.note; price[d.id]=d.cents;
  }
  const options={
    flavoring:{title:'Intensidad del sabor',items:[['Original',0],['Mitad de saborizante',0]]},
    spice:{title:'Canela',items:[['Con canela',0],['Sin canela',0]]},
    juice:{title:'Intensidad de la fruta',items:[['Original',0],['Mitad de fruta',0]]},
    wheel:{title:'Rodaja de naranja',items:[['Con rodaja',0],['Sin rodaja',0]]},
    seeds:{title:'Pulpa de parchita',items:[['Con semillas',0],['Pulpa colada',0]]},
    garnish:{title:'Topping',items:[['Aparte',0],['Sin topping',0]]},
    salt:{title:'Escamas de sal',items:[['Con sal',0],['Sin escamas',0]]},
    size:{title:'Tamaño',items:[['Pequeño',0],['Mediano',50],['Grande',95]]},
    shot:{title:'Dosis de café',items:[['Sencillo',0],['Doble',65]]},
    milk:{title:'Leche',items:[['Entera',0],['Descremada',0],['Sin lactosa',35],['Avena',65]]},
    extra:{title:'Expreso',items:[['Regular',0],['Una dosis extra',65]]},
    sweet:{title:'Azúcar añadida',items:[['Sin añadir',0],['Un sobre',0],['Dos sobres',0]]},
    ice:{title:'Hielo',items:[['Normal',0],['Poco',0],['Extra',0]]},
    foam:{title:'Espuma',items:[['Normal',0],['Poca',0],['Extra',0]]},
    cream:{title:'Crema batida',items:[['Con crema',0],['Sin crema',0]]}
  };
  const fields=id=>{
    if(isSpecial(id)){
      const d=drinks.get(id);
      if(d.fruit)return ['extra','ice','juice',d.finishKey];
      return ['milk','extra','ice','flavoring',d.finishKey||(id==='caramelo'?'salt':'garnish')];
    }
    if(id==='expreso')return ['shot','sweet'];
    return ['size',...(withMilk(id)?['milk']:[]),'extra',...(isIced(id)?['ice']:[]),...(id==='cappuccino'?['foam']:[]),...(id==='mokaccino-frio'?['cream']:[]),'sweet'];
  };
  const clamped=(n,max)=>Number.isInteger(n)&&n>=0&&n<max?n:0;
  function recipe(id,choice={}){
    if(!ids.includes(id))id='cappuccino';
    const spec={id};
    for(const key of fields(id))spec[key]=clamped(choice[key],options[key].items.length);
    return spec;
  }
  const keyOf=r=>r.id+'~'+fields(r.id).map(k=>r[k]).join('');
  function readKey(str){
    if(typeof str!=='string')return null;
    const [id,codes='']=str.split('~');
    if(!ids.includes(id))return null;
    const res=recipe(id,Object.fromEntries(fields(id).map((k,i)=>[k,Number(codes[i])])));
    return keyOf(res)===str?res:null;
  }
  const totalOf=r=>price[base(r.id)]+(isIced(r.id)&&!isSpecial(r.id)?35:0)+fields(r.id).reduce((n,k)=>n+options[k].items[r[k]][1],0);
  const money=cents=>'$'+(cents/100).toFixed(2).replace('.',',');
  const showChoice=(r,k)=>{
    const label=options[k].items[r[k]][0];
    if(k==='milk')return r[k]===3?'Leche de avena':'Leche '+label.toLowerCase();
    if(k==='sweet')return r[k]?label+' de azúcar':'Sin azúcar añadida';
    if(k==='ice')return 'Hielo '+label.toLowerCase();
    if(k==='foam')return 'Espuma '+(r[k]===1?'ligera':label.toLowerCase());
    return label;
  };
  const shortSpec=r=>[...(isSpecial(r.id)?(drinks.get(r.id).fruit?['16 oz','Sin leche']:['16 oz']):[]),...fields(r.id).filter(k=>k==='size'||k==='shot'||k==='milk'||k==='garnish'||r[k]!==0).map(k=>k==='garnish'&&!r[k]?drinks.get(r.id).side+' aparte':showChoice(r,k))].join(' · ');
  const pathFor=id=>'cafe/'+base(id)+(isIced(id)&&!isSpecial(id)?'/frio':'');
  const linkFor=r=>pathFor(r.id)+(fields(r.id).some(k=>r[k])?'?op='+keyOf(r).split('~')[1]:'');
  const storageKey='guuao.tiendas.cafe.v4', cart=new Map(), saved=new Set();
  const fee=150,places=['Casa','Oficina'];
  let recent=null,storage=true,delivery=true,destination=0,hasPoint=false;
  const asMap=arr=>new Map((Array.isArray(arr)?arr:[]).filter(p=>Array.isArray(p)&&readKey(p[0])&&Number.isInteger(p[1])&&p[1]>0&&p[1]<=99));
  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify({bag:[...cart],saved:[...saved],recent,ship:delivery,place:destination,hasPoint}));}
    catch{storage=false;}
  }
  try{
    const data=JSON.parse(localStorage.getItem(storageKey));
    if(data){
      for(const [key,qty] of asMap(data.bag))cart.set(key,qty);
      for(const key of data.saved||[])if(readKey(key))saved.add(key);
      if(data.recent&&asMap(data.recent.bag).size)recent={bag:[...asMap(data.recent.bag)],at:clamped(data.recent.at,3),ship:data.recent.ship===true,place:clamped(data.recent.place,2)};
      delivery=data.ship!==false;
      hasPoint=data.hasPoint===true;
      destination=clamped(data.place,2);
    }
  }catch{storage=false;}
  const count=(bag=cart)=>[...bag.values()].reduce((n,q)=>n+q,0);
  const sum=(bag=cart)=>[...bag].reduce((n,[key,q])=>n+totalOf(readKey(key))*q,0);
  const plural=n=>n+' '+(n===1?'café':'cafés');
  const timeChoices=['Al llegar','En 15 minutos','En 30 minutos'];
  const notes='Precios en USD y opciones de ejemplo. No se envían pedidos ni se realizan cobros.';
  const anchors=['','nuevos','especiales','delivery','empaque','duo','ronda','inicio','menu','favoritos','carrito','resumen','listo','historias','video','buscar','descubre'];
  function view(path){
    const [route,query='']=path.split('?');
    const [kind,id,mode]=route.split('/');
    const v={path:anchors.includes(route)?route:'',tab:'all',term:'',y:0,qty:1,focus:'',when:0,frame:0,seconds:0,slide:0};
    if(kind==='cafe'&&drinks.has(id)){
      const sku=mode==='frio'&&hasIce(id)?id+'-frio':id;
      const op=new URLSearchParams(query).get('op');
      const custom=op&&op.length<12&&readKey(sku+'~'+op);
      v.badLink=op!=null&&!custom;
      v.r=custom||recipe(sku);
      v.path=linkFor(v.r);
    }
    if(kind==='historia'&&flavors.includes(id))v.path='historia/'+id;
    if(route==='duo'||route==='ronda'){
      const arg=new URLSearchParams(query).get('vasos');
      const sample=defaults(route);
      const custom=arg&&arg.length<120?arg.split('.').map(readKey):null;
      v.pack=custom&&custom.length===sample.length&&custom.every(r=>r&&isSpecial(r.id))?custom:sample;
      v.badLink=arg!=null&&v.pack===sample;
      v.path=groupPath(v.pack);
    }
    return v;
  }
  let s=view(location.hash.slice(1)),hist=[s],index=0,toastTimer,lastFocused,drag;
  const urlFor=path=>location.pathname+(path?'#'+path:'');
  const current=()=>s.path.split(/[/?]/)[0];
  if('scrollRestoration'in history)history.scrollRestoration='manual';
  history.replaceState({web:0},'',urlFor(s.path));
  function remember(){
    s.y=window.scrollY;
    const node=document.activeElement?.closest('[data-action]');
    if(node && !modal.open)s.focus=node.dataset.action+'|'+node.dataset.val;
    if($('#movie'))s.seconds=$('#movie').currentTime;
  }
  function go(path,props={},replace=false){
    remember();closeDialog();
    if(!replace)index++;
    s=Object.assign(view(path),props);hist[index]=s;
    if(!replace)hist.length=index+1;
    history[replace?'replaceState':'pushState']({web:index},'',urlFor(s.path));
    render(false);
  }
  function syncUrl(path){
    s.path=path;
    history.replaceState({web:index},'',urlFor(path));
  }
  function back(){
    if(modal.open){closeDialog();return;}
    if(index>0)history.back();
    else go(current()==='historia'?'historias':current()==='cafe'&&!isSpecial(s.r.id)?'menu':'',{},true);
  }
  addEventListener('popstate',e=>{
    remember();closeDialog();
    const path=location.hash.slice(1),i=e.state?.web;
    if(Number.isInteger(i)&&hist[i]?.path===path){s=hist[i];index=i;}
    else{index++;s=view(path);hist[index]=s;hist.length=index+1;syncUrl(s.path);}
    render(true);
  });
  const scrollMode=()=>lowMotion.matches?'instant':'smooth';
  const inMenu=()=>['menu','buscar'].includes(current());
  function menu(tab='all'){
    closeDialog();
    if(!inMenu())return go('menu',{tab});
    s.tab=tab;s.term='';updateCatalog();hideSuggestions();
    scrollTo({top:0,behavior:scrollMode()});
    area.focus({preventScroll:true});
  }
  function say(text,link=''){
    const el=$('#toast');clearTimeout(toastTimer);
    el.innerHTML=icon('check',19)+'<span>'+safe(text)+'</span>'+link;
    el.classList.add('show');
    toastTimer=setTimeout(()=>{el.classList.remove('show');el.replaceChildren()},3200);
  }
  const wordApp='<img class="cafe-app-brand" src="img/guuao-app.svg" alt="GUUAO App" width="128" height="29">';
  const arrow=(label,ico='right')=>label+icon(ico,19);
  const route=(path,cls,content,label='')=>`<a class="${cls}" data-action="go" data-val="${path}" href="${urlFor(path)}"${label?' aria-label="'+safe(label)+'"':''}>${content}</a>`;
  const bagBtn=()=>btn('go','carrito','bag-btn',icon('bag',20)+'<span>Mi pedido</span><b>'+count()+'</b>');
  const storeBtn=()=>btn('store','','store-button',icon(delivery?'truck':'map',20)+'<span>'+(delivery?'Delivery':'Retiro')+'</span>'+icon('smallDown',14),(delivery?'Delivery':'Retiro')+' · Elegir entrega en Sambil Margarita');
  function syncHeader(){
    window.GuuaoHeader.sync({
      saved:saved.size,cart:count(),filtered:inMenu()&&s.tab!=='all',
      point:hasPoint||cart.size?'Sambil Margarita':'',pickup:!delivery
    });
  }
  function nav(){
    syncHeader();
    const dock=$('#mobile');
    dock.hidden=['cafe','duo','ronda','carrito','resumen','historia','video'].includes(current());
    dock.innerHTML=circ('more','','menu','Explorar GUUAO Café','',22)
      + (inMenu()?route('historias','tiny-link','Historias'):btn('menu','all','tiny-link','Ver menú'))
      + bagBtn();
    $('#foot').innerHTML=`<div class="wrap foot-inside">
      <div class="footer-logo">${route('inicio','',wordApp,'Ver el inicio simulado de GUUAO App')}${btn('more','','tiny-link',arrow('Explorar GUUAO Café'))}</div>
      <div class="disclaimer"><b>Demo de Café de la barra · Sambil Margarita</b><p>Imágenes y envases ilustrativos. ${notes}</p></div>
      ${btn('top','','back-top',icon('up',19),'Volver arriba')}
    </div>`;
  }

  const cup=(id,lazy=true,cls='')=>`<img class="cup ${id} ${cls}" src="img/vaso-${id}.webp" width="850" height="850" alt="${name(id)} en vaso GUUAO" draggable="false" ${lazy?'loading="lazy"':'fetchpriority="high"'}>`;
  const tag=(id)=>`<span class="type">${icon(isIced(id)?'ice':'coffee',15)}${temperature(id)}</span>`;
  const heart=(r,cls='')=>{
    const key=keyOf(r),on=saved.has(key);
    return btn('save',key,'heart '+cls,icon('heart',21),(on?'Quitar de favoritos ':'Guardar en favoritos ')+name(r.id),'aria-pressed="'+on+'"');
  };
  const featured=['cappuccino','vainilla-frio','mokaccino-frio'];
  const spread=(i=0)=>`<img class="scene" src="img/${editions[i].scene}.webp" alt="${editions[i].spots.map(name).join(', ')} en vasos GUUAO" width="1536" height="1024" fetchpriority="high">`;
  const kit=(lazy=false)=>`<img class="delivery-shot" src="img/empaque.webp" alt="Dos cafés fríos con tapa y precinto en portavasos, pistacho aparte y bolsa GUUAO" width="1536" height="1024" ${lazy?'loading="lazy"':'fetchpriority="high"'}>`;
  const demoPrice=()=>'<span class="demo-caption"><span class="demo">Demo</span> Precios de ejemplo en USD</span>';
  function billboard(){
    const i=s.slide,ed=editions[i];
    return `<section class="billboard delivery-bill" aria-labelledby="headline" aria-roledescription="carrusel">
      <div class="bill-copy">
        <div class="kicker">${icon('coffee',24)} GUUAO Café</div>
        <h1 id="headline">El tuyo <br><em>y el mío.</em></h1>
        <p>12 cafés fríos de 16 oz, 8 de ellos nuevos.<br>Elige el tuyo o comparte un dúo.</p>
        <div class="hero-ctas">${route(packLink(i,2),'pill tangerine',arrow('Arma tu dúo'))}${route('menu','text-on-dark hero-menu',arrow('Ver menú','right'))}${route('nuevos','text-on-dark hero-new',arrow('Ver los 8 nuevos','right'))}</div>
      </div>
      <div class="photograph photo-${ed.scene}" role="group" aria-label="${ed.label}">
        ${spread(i)}
        ${ed.spots.map((id,n)=>route(pathFor(id),'hero-hit spot'+n,'<span class="pin">'+icon('plus',16)+'</span><span class="pin-title">'+name(id)+'</span>','Personalizar '+name(id))).join('')}
        <div class="scene-controls">
          ${btn('photo','-1','scene-step prev',icon('right',17),'Ver colección anterior')}
          <span aria-live="polite" aria-atomic="true">${ed.label} <span>${i+1} / 3</span></span>
          ${btn('photo','1','scene-step next',icon('right',17),'Ver siguiente colección')}
        </div>
      </div>
    </section>`;
  }
  function switchScene(delta){
    s.slide=(s.slide+delta+editions.length)%editions.length;
    const element=$('.delivery-bill'),y=scrollY;
    if(!element)return;
    element.outerHTML=billboard();
    $('.scene-step.'+(delta>0?'next':'prev')).focus({preventScroll:true});
    window.scrollTo(0,y);
  }
  function signatureLine(){
    const stand=current()==='nuevos',filter=s.variety||(stand?'new':'all');
    const sets={all:['Todos',specials],new:['Nuevos',newIDs],milk:['Con leche',specials.filter(withMilk)],black:['Sin leche',specials.filter(id=>!withMilk(id))]};
    return `<section id="sabores" class="wrap signature-line ${stand?'own-view':''}">
      ${stand?'<div class="crumb">'+returnBtn('Volver a la cafetería')+'</div>':''}
      <div class="section-heading"><h2>${stand&&filter==='new'?'Los 8 nuevos':'Especiales de la isla'}</h2>${stand?btn('menu','all','tiny-link',arrow('Ver menú completo')):route('nuevos','tiny-link hero-menu',arrow('Ver los 8 nuevos'))+route('historias','tiny-link hero-new',arrow('Historias'))}</div>
      <div class="signature-intro">
       <div class="varieties" role="group" aria-label="Ver especiales">
        ${Object.entries(sets).map(([k,[label,items]])=>btn('variety',k,'variety',label+' <span>'+items.length+'</span>','','aria-pressed="'+(filter===k)+'"')).join('')}
       </div>${demoPrice()}
      </div>
      <div class="grid" aria-live="polite">${sets[filter][1].map(id=>card(recipe(id))).join('')}</div>
      <div class="round-links">${route(packLink(0,4),'pill dark',arrow('Ronda de antojos'))}${route(packLink(1,4),'pill outline',arrow('Ronda de aquí'))}</div>
    </section>`
  }
  function chooseVariety(key){
    if(!['all','new','milk','black'].includes(key)||!$('#sabores'))return;
    s.variety=key;
    const y=window.scrollY;
    $('#sabores').outerHTML=signatureLine();
    $('.variety[data-val="'+key+'"]').focus({preventScroll:true});
    window.scrollTo(0,y);
  }

  function deliveryAd(){
    return `<section class="callout duo-ad">
      <div class="kit-image">${route('empaque','kit-link',kit(true),'Ver cómo se empaca el pedido')}</div>
      <div class="story-promo"><div class="kicker">${icon('duo',22)} Para compartir</div>
        <h2>Dos para casa.<em>Cuatro para la oficina.</em></h2>
        <p>¿Dos de pistacho o una ronda de sabores distintos? Elige cada vaso y pídelos en un solo envío.</p>
        <div class="group-buttons">${route('duo','pill dark','Armar dúo')}${route('ronda','pill outline','Pedir cuatro')}</div>
        ${route('empaque','tiny-link',arrow('Así llega tu pedido'))}
      </div>
    </section>`;
  }
  function classicLink(){
    return `<section class="wrap classics-strip">
      <div><h2>¿Prefieres un clásico?</h2><p>Del expreso cortico al latte de vainilla con hielo.</p></div>
      <div>${btn('menu','all','pill dark',arrow('Ver menú completo'))}${btn('chooser','','tiny-link',arrow('Ayúdame a elegir','spark'))}</div>
    </section>`;
  }
  function appHome(){
    return `<div class="wrap inside-app">
      <div class="app-head"><div>${wordApp}<span class="demo">Demo</span></div>${storeBtn()}</div>
      <section class="app-cover">
        <div class="app-shot">${spread()}</div>
        <div class="app-details"><span class="kicker">${icon('truck',21)} Café por delivery</span>
        <h1>El tuyo <br><em>y el mío.</em></h1><p>Ocho sabores nuevos y cuatro de la casa.</p>
        ${route('','pill tangerine',arrow('Entrar a la cafetería'))}</div>
      </section>
      <div class="section-heading"><h2>Especiales de la isla</h2>${route('duo','tiny-link',arrow('Armar dúo'))}</div>
      <div class="signature-intro">${demoPrice()}</div>
      <div class="grid">${specials.map(id=>card(recipe(id))).join('')}</div>
      <div class="group-buttons">${btn('menu','all','pill dark',arrow('Ver menú completo'))}</div>
    </div>`;
  }

  const filters={all:'Todos',nuevos:'Nuevos',especiales:'Especiales',hot:'Calientes',cold:'Con hielo',negros:'Negros',leche:'Con leche',sabor:'Con sabor'};
  const tabFor=(id,type)=>{
    if(type==='all')return true;
    if(type==='especiales')return isSpecial(id);
    if(type==='nuevos')return newIDs.includes(id);
    if(type==='leche')return withMilk(id);
    if(type==='cold'||type==='hot')return type==='cold'?isIced(id):!isIced(id);
    return drinks.get(base(id)).group===type;
  };
  function matches(id,text){
    const d=drinks.get(base(id));
    const tagwords=isIced(id)?'frio fria ice hielo helado helada refrescante':'caliente calientes';
    const dairy=withMilk(id)?'leche':'';
    const edition=editions.find(ed=>ed.menu.includes(id));
    const aliases=edition?[edition.label,edition===editions[0]?'postres dulces':d.fruit?'frutales jugos citricos':''].join(' '):'';
    const words=normalize(text);
    if(/\bsin leche\b/.test(words)&&withMilk(id))return false;
    if(/\bcon leche\b/.test(words)&&!withMilk(id))return false;
    if(words.trim()==='leche')return withMilk(id);
    if(ids.some(key=>normalize(name(key))===words.trim()))return normalize(name(id))===words.trim()||normalize(d.name)===words.trim();
    const search=normalize([aliases,dairy,newIDs.includes(id)?'nuevos nuevas':'' ,isSpecial(id)?'especiales entrega delivery 16 oz hielo':'' ,name(id),d.note,d.phrase,d.keywords,details[id],groups[d.group],tagwords,'cafe'].join(' '));
    return words.replace(/\b(?:sin|con) leche\b/g,' ').replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(t=>t&&!['de','el','la','con','un','al','o','y','mio','me','que'].includes(t)).every(t=>search.includes(t));
  }
  function openFilters(){
    const selected=inMenu()?s.tab:'all';
    const choices=Object.entries(filters).map(([key,label])=>{
      const matchesCount=ids.filter(id=>tabFor(id,key)).length;
      return btn('menu-filter',key,'opt',label+' · '+matchesCount,'','aria-pressed="'+(selected===key)+'"');
    });
    showMenuOverlay('cafe-filters','<div class="filter-options">'+choices.join('')+'</div>','Filtrar cafés');
  }
  function syncQuery(value){
    const input=$('#search');
    if(input.value!==value)input.value=value;
    $('form.search button.clear').hidden=!value;
  }
  function hideSuggestions(){
    $('#matches').hidden=true;
  }
  function attachSearch(){
    const input=$('#search'),form=input.form,container=$('#matches'),wrap=input.closest('.search-wrap');
    const choices=()=>$$('button',container);
    function suggestCafes(){
      const q=input.value.trim();
      const found=ids.filter(id=>matches(id,q));
      $('button.clear',form).hidden=!input.value;
      const rows=found.slice(0,4).map(id=> {
        const text='<span>'+name(id)+'<small>'+temperature(id)+' · Desde '+money(totalOf(recipe(id)))+'</small></span>';
        return '<button type="button" class="cafe-result" data-drink="'+id+'">'+cup(id,false)+text+icon('next',17)+'</button>';
      });
      container.innerHTML=(found.length?'<h4>'+(q?'Cafés':'Prueba estos cafés')+'</h4>'+rows.join(''):'<p class="cafe-empty">No encontramos ese café. Prueba con vainilla o chocolate.</p>')
        + '<button type="button" class="text-link cafe-all" data-all="'+(!q||!found.length)+'">'
        + (found.length&&q?'Ver resultados ('+found.length+')':'Ver menú completo')+icon('right',17)+'</button>';
      container.hidden=false;
    }
    function submit(){
      const q=input.value.trim();
      hideSuggestions();input.blur();
      if(!q)return menu();
      go('buscar',{term:q});
    }
    input.addEventListener('focus',suggestCafes);
    input.addEventListener('click',suggestCafes);
    input.addEventListener('input',()=>{
      if(!input.value&&inMenu()&&s.term){s.term='';updateCatalog();}
      suggestCafes();
    });
    form.addEventListener('submit',event=>{event.preventDefault();submit();});
    container.addEventListener('click',event=>{
      const choice=event.target.closest('button');
      if(!choice)return;
      hideSuggestions();
      if(choice.dataset.drink)go(pathFor(choice.dataset.drink));
      else if(choice.dataset.all==='true')menu();
      else submit();
    });
    const hideOutside=event=>{if(!wrap.contains(event.target))hideSuggestions();};
    document.addEventListener('pointerdown',hideOutside);
    document.addEventListener('focusin',hideOutside);
    document.addEventListener('click',hideOutside);
    wrap.addEventListener('keydown',event=>{
      const {key,target}=event;
      if(key==='Escape'&&!container.hidden){
        event.preventDefault();
        input.focus({preventScroll:true});hideSuggestions();
      }
      if(!['ArrowUp','ArrowDown'].includes(key))return;
      if(target===input){
        if(key!=='ArrowDown')return;
        event.preventDefault();
        if(container.hidden)suggestCafes();
        choices()[0]?.focus();
      }else if(container.contains(target)){
        event.preventDefault();
        const rows=choices(),next=rows.indexOf(target)+(key==='ArrowDown'?1:-1);
        if(next<0)input.focus({preventScroll:true});else rows[next]?.focus();
      }
    });
  }
  function card(r,favorite=false){
    const id=r.id,p=linkFor(r);
    return `<article class="product art-${id}" data-id="${id}">
      <div class="card-img">${newIDs.includes(id)&&!favorite?'<span class="new-label">Nuevo</span>':''}${route(p,'product-link',cup(id),'Personalizar '+name(id))}${heart(r)}</div>
      <div class="caption"><div class="card-info">
        ${tag(id)}
        <h3>${route(p,'name',drinks.get(base(id)).name)}</h3>
        <p>${favorite?shortSpec(r):details[id]}</p>
        <div class="from-price">${favorite?'':'Desde '}<b>${money(totalOf(r))}</b></div>
      </div>
      ${favorite?circ('quick',keyOf(r),'plus','Añadir mi '+name(id),'quick'):route(p,'quick',icon('plus',21),'Elegir '+name(id))}</div>
    </article>`;
  }
  function results(){
    const list=ids.filter(id=>tabFor(id,s.tab)&&matches(id,s.term));
    return list.length?`<div class="grid">${list.map(id=>card(recipe(id))).join('')}</div>`:empty('search','No encontramos ese café','Prueba con «espuma», «chocolate» o «vainilla».',btn('filter','all','pill dark','Ver todos los cafés'));
  }
  function catalog(){
    return `<section id="menu" class="wrap catalog">
      <div class="menu-top"><h2>Nuestros cafés</h2>
        ${route('','tiny-link',arrow('Portada'))}
      </div>
      <div class="filter-line"><div class="filter-tabs" role="group" aria-label="Filtrar el menú">
        ${Object.entries(filters).map(([k,n])=>btn('filter',k,'tab',n,'','aria-pressed="'+(s.tab===k)+'"')).join('')}
      </div><span class="demo-caption"><span class="demo">Demo</span> Opciones y precios de prueba en USD</span></div>
      <div id="results" aria-live="polite">${results()}</div>
    </section>`;
  }
  function updateCatalog(){
    if(!$('#results'))return;
    $$('.filter-tabs .tab').forEach(b=>b.setAttribute('aria-pressed',b.dataset.val===s.tab));
    const sel=$('.filter-tabs .tab[aria-pressed="true"]'),tabs=$('.filter-tabs');
    if(sel){
      const start=sel.offsetLeft,end=start+sel.offsetWidth;
      if(start<tabs.scrollLeft||end>tabs.scrollLeft+tabs.clientWidth)tabs.scrollTo({left:Math.max(0,start-8),behavior:scrollMode()});
      else if(s.tab==='all')tabs.scrollTo({left:0,behavior:scrollMode()});
    }
    syncQuery(s.term);
    syncHeader();
    $('#results').innerHTML=results();
  }
  function callout(){
    return `<section class="callout">
      <div class="editorial"><img src="img/en-la-barra.webp" loading="lazy" alt="Una tarjeta con la frase El mío, con espumita junto a la taza de cappuccino."></div>
      <div class="story-promo">
        <span class="kicker">${icon('coffee',21)} Historias de la barra</span>
        <h2>El mío, <em>con espumita.</em></h2>
        <p>Cada quien tiene su forma de pedirlo. Descubre los siete cafés que hay detrás de esas frases.</p>
        ${route('historias','pill dark',arrow('Ver historias'))}
      </div>
    </section>`;
  }
  const empty=(ico,title,copy,action)=>`<section class="empty"><div class="empty-symbol">${icon(ico,36)}</div><h2>${title}</h2><p>${copy}</p>${action||btn('menu','all','pill dark',arrow('Explorar menú'))}</section>`;
  const returnBtn=(label='Volver')=>btn('back','','return',icon('arrowback',18)+label);
  const chooseStore=()=>`<div class="store-line">${icon(delivery?'truck':'map',21)}<div><span>${delivery?'Delivery de prueba':'Retiro en la barra'}</span><b>GUUAO · Sambil Margarita</b></div>${btn('store','','store-more',icon('next',17),'Elegir tipo de entrega')}</div>`;
  const groupTitle=(label,ico)=>`<div class="group-title">${icon(ico,18)}<h2>${label}</h2></div>`;
  function showMenuOverlay(kind,body,heading,extra=''){
    if(!modal.open)lastFocused=document.activeElement;
    modal.className='panel '+kind;
    modal.innerHTML=`<div class="panel-shell">
      <div class="panel-top"><h2 id="dialog-title">${heading}</h2>${circ('close','','close','Cerrar')}</div>
      ${body}${extra}
    </div>`;
    if(!modal.open)modal.showModal();
    document.body.classList.add('locked');
  }
  function closeDialog(){
    if(modal.open)modal.close();
    modal.replaceChildren();document.body.classList.remove('locked');
    if(lastFocused?.isConnected)lastFocused.focus({preventScroll:true});
    lastFocused=null;
  }
  function drawer(){
    const links=[['','Especiales de la isla','ice'],['nuevos','Los 8 nuevos','spark'],['duo','Arma tu dúo','duo'],['ronda','Ronda de cuatro','coffee'],['empaque','Así llega tu pedido','truck'],['menu','Menú','bag'],['favoritos','Favoritos','heart'],['historias','Historias','image'],['inicio','Inicio simulado de GUUAO App','home']];
    showMenuOverlay('navigation',`<div class="list">${links.map(([p,t,i])=>route(p,'nav-item',icon(i)+'<span>'+t+'</span>'+icon('next',17))).join('')}</div>${chooseStore()}`,'Explorar');
  }
  const withoutFinish=r=>!!(r.garnish||r.salt||r.wheel||r.seeds||r.spice);
  function recipeText(r){
    if(!isSpecial(r.id))return intro[r.id];
    const d=drinks.get(r.id);
    if(!withoutFinish(r))return intro[r.id];
    if(d.plain)return d.plain;
    return {
      caramelo:'Latte helado con sirope de caramelo salado y una rejilla de salsa sobre la espuma fría.',
      pistacho:'Una capa de leche con sirope de pistacho, expreso sobre hielo y espuma fría.',
      coco:'Sirope de coco, leche fría y expreso sobre hielo con una capa de espuma.',
      moka:'Expreso, leche con chocolate oscuro y un hilo de salsa sobre la espuma fría.'
    }[r.id];
  }
  function specialInfo(r){
    const d=drinks.get(r.id);
    const sample=s.edit?'':route(groupPath([r,recipe(d.related)]),'tiny-link',arrow('Armar un dúo con este café'));
    let top=d.side+' en un envase aparte',detail='La foto muestra el café con el topping ya servido.';
    if(d.id==='caramelo'){
      top=r.salt?'Sin escamas de sal':'Caramelo sobre la espuma';
      detail=r.salt?'Conserva el sirope de caramelo salado. La foto muestra la versión original.':'La tapa plana se coloca sobre la espuma fría.';
    }else if(d.fruit){
      top=d.id==='naranja'?(r.wheel?'Sin rodaja de naranja':'Con media rueda de naranja'):(r.seeds?'Pulpa colada':'Pulpa con semillas');
      detail='Receta sin leche. Mezcla el café con el jugo justo antes de tomarlo.';
    }else if(d.id==='papelon'){
      top=r.spice?'Sin canela':'Canela sobre la espuma';
      detail=r.spice?'El café conserva el melado de papelón.':'El corazón de canela se espolvorea antes de tapar el vaso.';
    }else if(r.garnish){
      top='Sin topping';
      detail='La foto muestra el café con el topping. Tu pedido va sin él.';
    }
    return `<div class="serving-tip">${icon('bag',20)}<div><strong>${top}</strong><p>${detail}</p>${sample}</div></div>`;
  }
  const finishNote=r=>r.garnish?'Sin topping':r.salt?'Sin escamas de sal':r.wheel?'Sin rodaja de naranja':r.seeds?'Pulpa colada':r.spice?'Sin canela':details[r.id];
  function packagePage(){
    return `<section class="wrap page packing">${returnBtn()}
      <div class="packing-layout">
        <div class="packing-view">${kit()}<p class="fine">Propuesta de empaque para dos cafés de 16 oz.</p></div>
        <div><div class="kicker">${icon('truck',20)} Delivery · Demo</div><h1>Así llega <em>tu pedido.</em></h1>
          <ul>
            <li>${icon('seal',24)}<div><h3>Un sello en cada tapa</h3><p>Vaso transparente con tapa plana cerrada y precinto naranja.</p></div></li>
            <li>${icon('spark',24)}<div><h3>Lo crujiente va aparte</h3><p>Las virutas de chocolate, la galleta, la fresa liofilizada y los frutos secos viajan en su propio envase. Agrégalos al servir.</p></div></li>
            <li>${icon('bag',24)}<div><h3>En una sola bolsa</h3><p>El dúo y la ronda llevan un portavasos para dos o cuatro bebidas dentro de la bolsa GUUAO.</p></div></li>
          </ul>
          <div class="group-buttons">${route('duo','pill dark',arrow('Arma tu dúo'))}${route('ronda','pill outline','Pedir cuatro')}</div>
        </div>
      </div>
      ${signatureLine()}
    </section>`;
  }
  const serveButtons=()=>`<div class="toggle fulfilment" role="group" aria-label="Cómo recibir tu pedido">
    ${btn('ship','1','opt',icon('truck',19)+' Delivery','','aria-pressed="'+delivery+'"')}
    ${btn('ship','0','opt',icon('map',18)+' Retiro','','aria-pressed="'+!delivery+'"')}
  </div>`;
  function locationSheet(){
    showMenuOverlay('pickup',`<div class="location-data">${icon('map',25)}<div><b>GUUAO Sambil Margarita</b><p>Isla de Margarita · Demo</p></div>${icon('check',20)}</div>
      ${serveButtons()}
      <p>${delivery?'Envío de ejemplo de '+money(fee)+' por pedido. La demostración usa destinos ficticios.':'Retiro en la barra de Sambil Margarita. Sin costo de envío.'}</p>
      <p>La oferta, la cobertura y las tarifas de la tienda están por confirmar.</p>
      ${btn('confirm-point','','pill dark full','Listo')}`,'¿Cómo lo prefieres?');
  }
  function fulfilment(review){
    return `<h2>¿Cómo lo recibes?</h2>${serveButtons()}
      <div class="pickup-source">${icon('map',18)} <span>GUUAO · Sambil Margarita</span></div>
      ${delivery?`<fieldset class="pickup-time"><legend>Destino de prueba</legend>
        <div class="time-options">${places.map((p,i)=>btn('place',i,'opt',p,'','aria-pressed="'+(i===destination)+'"')).join('')}</div>
        </fieldset>`:review?`<fieldset class="pickup-time"><legend>¿Cuándo lo retirarías?</legend><div class="time-options">${timeChoices.map((t,i)=>btn('time',i,'opt',t,'','aria-pressed="'+(s.when===i)+'"')).join('')}</div></fieldset>`:''}`;
  }
  function totalsBlock(bag,ship,done=false){
    return `<div class="fee-lines">
      <div><span>${plural(count(bag))}</span><b>${money(sum(bag))}</b></div>
      <div><span>${ship?'Delivery de ejemplo':'Retiro en barra'}</span><b>${ship?money(fee):'Sin costo'}</b></div>
    </div><div class="sum"><span>${done?'Total de ejemplo':'Total'}</span><b>${money(sum(bag)+(ship?fee:0))}</b></div>`;
  }
  function updateMode(ship){
    delivery=ship;hasPoint=true;persist();nav();
    if(['carrito','resumen'].includes(current())&&cart.size){
      const pos=scrollY;
      area.innerHTML=orderPage(current()==='resumen');scrollTo(0,pos);
      if(!modal.open)document.querySelector('.totals [data-action=ship][aria-pressed=true]')?.focus({preventScroll:true});
    }
    const service=$('.service-highlight');
    if(service)service.innerHTML=chooseStore();
    if(s.pack)refreshGroup();
    if(current()==='inicio')$('.app-head .store-button').outerHTML=storeBtn();
    if(modal.open){
      locationSheet();
      $('.fulfilment [aria-pressed=true]',modal)?.focus({preventScroll:true});
    }
  }

  function chooseTemp(){
    showMenuOverlay('taste',`<p>Empieza por la temperatura.</p>
      <div class="two-types">
        ${btn('picktemp','hot','temp-card art-cappuccino',cup('cappuccino',false)+'<b>Caliente</b>')}
        ${btn('picktemp','cold','temp-card art-vainilla-frio',cup('vainilla-frio',false)+'<b>Con hielo</b>')}
      </div>`,'¿Cómo te provoca?');
  }
  function suggest(temp){
    const filtered=ids.filter(id=>tabFor(id,temp));
    const coldNames={'americano-frio':'negro y refrescante','latte-frio':'suavecito y cremoso','vainilla-frio':'con un toque de vainilla','mokaccino-frio':'con chocolate y crema'};
    showMenuOverlay('taste',`<p>${temp==='hot'?'Caliente':'Con hielo'}. Ahora elige tu antojo.</p><div class="list">
      ${filtered.map(id=>route(pathFor(id),'choice',cup(id,false)+'<span>El mío, '+(coldNames[id]||drinks.get(id).phrase)+'.</span>'+icon('right',18))).join('')}
    </div>${btn('chooser','','return',icon('arrowback',17)+'Cambiar temperatura')}`,'El mío…');
  }

  function sizeIcon(i,frio){
    const size=[29,35,41][i];
    return `<svg class="size-icon" width="${size}" height="${size}" viewBox="0 0 44 44" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      ${frio?'<path d="M10 10h24M25 9l3-7h5"/><rect x="8" y="10" width="28" height="3" rx="1.5"/>':'<path d="M9 10 11 5h22l2 5"/><rect x="7" y="10" width="30" height="3" rx="1"/>'}
      <path d="m10.5 13 3.5 25a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l3.5-25Z"/>
      <circle cx="22" cy="25.8" r="5.8" fill="var(--spot,#fff0)"/>
    </svg>`;
  }
  const optionButton=(k,i,txt,on,cls='')=>btn('option',k+'|'+i,'opt '+cls,txt,'','aria-pressed="'+on+'"');
  const sizes=(r)=>{
    const k=r.id==='expreso'?'shot':'size';
    return `<fieldset class="sizes"><legend>${options[k].title}</legend>
      <div class="size-list">${options[k].items.map(([label,fee],i)=>optionButton(k,i,
        '<span class="sizing">'+sizeIcon(i,isIced(r.id))+'</span><strong>'+label+'</strong><small>'+money(totalOf({...r,[k]:i}))+'</small>',r[k]===i,'size-option')).join('')}</div></fieldset>`;
  };
  function selectField(r,k){
    const f=options[k];
    return `<label class="pref"><span>${f.title}</span><select data-opt="${k}" aria-label="${f.title}">
      ${f.items.map(([label,fee],i)=>`<option value="${i}" ${r[k]===i?'selected':''}>${label}${fee?' (+'+money(fee)+')':''}</option>`).join('')}
    </select>${icon('smallDown',16)}</label>`;
  }
  const stepper=(value,key='',max=99)=>`<div class="qty" role="group" aria-label="Cantidad">${btn('qty',key+'|-1','',icon(value===1&&key?'bin':'minus',17),value===1&&key?'Eliminar esta bebida':'Restar una unidad',value===1&&!key?'disabled':'')}
    <b aria-live="polite">${value}</b>${btn('qty',key+'|1','',icon('plus',17),'Añadir una unidad',value>=max?'disabled':'')}</div>`;
  function orderRow(){
    return `<div class="add-line">${stepper(s.qty)}
      ${btn('add','','pill dark order-button','<span>'+(s.edit?'Guardar cambios':'Agregar al pedido')+'</span><b>'+money(s.qty*totalOf(s.r))+'</b>')}
    </div>`;
  }
  function choices(r){
    const id=r.id,cold=isIced(id);
    return `<div class="form-copy">
        <div class="prod-tag">${tag(id)}<span class="demo">Demo</span></div>
        <h1>${drinks.get(base(id)).name}</h1>
        <p class="lead">${recipeText(r)}</p>
        <p class="sim-note">Envase, opciones y precios en USD de ejemplo.</p>
      </div>
      ${hasIce(id)?`<fieldset class="thermal"><legend>Temperatura</legend><div class="toggle">
        ${optionButton('temp',0,icon('coffee',19)+' Caliente',!cold)}
        ${optionButton('temp',1,icon('ice',19)+' Con hielo',cold)}</div></fieldset>`:''}
      ${isSpecial(id)?specialInfo(r):sizes(r)}
      <div class="custom-head"><h2>Personaliza tu café</h2>${btn('reset','','tiny-link','Restablecer')}</div>
      ${isLatte(id)?`<div class="toggle latte-types">${optionButton('flavor',0,'Clásico',base(id)==='latte')}${optionButton('flavor',1,'Vainilla',base(id)==='vainilla')}</div>`:''}
      <div class="preferences">${fields(id).filter(k=>k!=='shot'&&k!=='size').map(k=>selectField(r,k)).join('')}</div>
      <div class="service-highlight">${chooseStore()}</div>
      <div class="order-dock">${orderRow()}</div>`;
  }
  function packshot(r){
    const id=r.id,source=base(id);
    const original=s.showCup&&!isIced(id);
    const bits=original?`<img class="mug" src="img/${source}-carta.webp" alt="${drinks.get(source).name} en la taza de la carta">`:cup(id,false,'main-cup');
    return `<div class="packshot art-${id} ${original?'original':''}">
      ${heart(r,'detail-heart')}
      ${btn('zoom','','zoom-in',bits+'<span class="zoom-label">'+icon('image',17)+' Ampliar</span>','Ampliar foto de '+name(id))}
      ${!isIced(id)?btn('cup','','swap-photo',icon(original?'coffee':'image',15)+(original?'Ver en vaso':'Ver en taza')):''}
    </div>`;
  }
  function productPage(){
    const id=s.r.id,rec=isSpecial(id)?[drinks.get(id).related,...editions.find(ed=>ed.menu.includes(id)).menu,'vainilla-frio'].filter((key,n,a)=>key!==id&&a.indexOf(key)===n).slice(0,4):[drinks.get(base(id)).related,...featured,'marron','latte','americano-frio'].filter((key,i,a)=>base(key)!==base(id)&&a.indexOf(key)===i).slice(0,4);
    return `<section class="wrap builder">
      <div class="crumb">${returnBtn(s.edit?'Volver al pedido':'Volver')}${btn('copy','','share',icon('link',18)+' Copiar enlace')}</div>
      ${s.badLink?'<p class="warning" role="alert">Este enlace no incluye una combinación válida. Revisa la receta original antes de agregarla.</p>':''}
      <div class="product-layout">
        <div class="gallery">${packshot(s.r)}
          <div class="gallery-desc"><p>«El mío, ${isIced(id)?finishNote(s.r).toLowerCase():drinks.get(base(id)).phrase}.»</p>${isSpecial(id)?route('empaque','tiny-link',arrow('Ver empaque')):route('historia/'+base(id),'tiny-link',arrow('Ver historia'))}</div>
        </div>
        <div id="choices">${choices(s.r)}</div>
      </div>
      <div class="similar"><div class="section-heading"><h2>También te puede gustar</h2>${btn('menu','all','tiny-link','Ver menú '+icon('right',16))}</div>
      <div class="grid">${rec.map(key=>card(recipe(key))).join('')}</div></div>
    </section>`;
  }
  function changeOption(k,i){
    const prev=s.r,was=document.activeElement,y=scrollY;
    let id=prev.id;
    if(k==='temp')id=base(id)+(i?'-frio':'');
    if(k==='flavor')id=(i?'vainilla':'latte')+(isIced(prev.id)?'-frio':'');
    s.r=recipe(id,k==='reset'?{}:{...prev,[k]:i});
    if(s.badLink){s.badLink=false;$('.builder .warning')?.remove()}
    if(prev.id!==id)s.showCup=false;
    syncUrl(linkFor(s.r));
    document.title=name(id)+' · GUUAO Café';
    if(id!==prev.id||isSpecial(id)){
      area.innerHTML=productPage();
    }else{
      $('#choices').innerHTML=choices(s.r);
      $('.detail-heart').outerHTML=heart(s.r,'detail-heart');
    }
    const target=was?.dataset.opt?$('select[data-opt="'+k+'"]'):(k==='reset'?$('[data-action=reset]'):$('[data-action=option][data-val="'+k+'|'+i+'"]'));
    window.scrollTo(0,y);
    if(target)target.focus({preventScroll:true});
  }
  function toggleFavorite(key){
    const add=!saved.has(key);
    if(add)saved.add(key);else saved.delete(key);
    persist();nav();
    if(current()==='favoritos')area.innerHTML=favorites();
    else for(const b of $$('[data-action=save]'))if(b.dataset.val===key){
      b.setAttribute('aria-pressed',add);
      b.setAttribute('aria-label',(add?'Quitar de favoritos ':'Guardar en favoritos ')+name(readKey(key).id));
    }
    say(add?'Preparación guardada':'Se quitó de favoritos',add?route('favoritos','toast-link','Ver favoritos'):'');
  }
  function favorites(){
    const last=recent?asMap(recent.bag):null;
    return `<div class="wrap page favorites">
      ${returnBtn()}<div class="section-heading"><h1>Mis favoritos</h1>${btn('menu','all','tiny-link',arrow('Ver menú'))}</div>
      <p class="lead">${storage?'Tus preparaciones se guardan en este navegador.':'Los cambios se conservan mientras esta página esté abierta.'}</p>
      ${saved.size?'<div class="grid">'+[...saved].map(k=>card(readKey(k),true)).join('')+'</div>':empty('heart','¿Cuál es el tuyo?','Toca el corazón en la ficha de tu café para guardar tu preparación favorita.')}
      ${last?`<div class="repeat"><div><h2>Tu último pedido de prueba</h2><p>${[...last].map(([key,n])=>n+' × '+name(readKey(key).id)).join(' · ')}</p></div>${btn('repeat','','pill outline',icon('history',18)+' Volver a pedir')}</div>`:''}
    </div>`;
  }
  function addItem(key,n=1,edit=''){
    const qty=(edit===key?0:(cart.get(key)||0))+n;
    if(qty>99){say('Máximo de 99 unidades por preparación.');return;}
    if(edit&&edit!==key)cart.delete(edit);
    cart.set(key,qty);persist();
    if(edit && hist[index-1]?.path==='carrito'){history.back();return;}
    if(edit)go('carrito',{},true);
    else{if(s.r)s.qty=1;go('carrito');}
    say(edit?'Cambios guardados':'Agregaste '+plural(n));
  }
  function line(key,qty,readonly=false){
    const r=readKey(key),id=r.id;
    return `<div class="order-row" data-item="${key}">
      <div class="mini-art art-${id}">${cup(id,false)}</div>
      <div class="row-desc">
        <h3>${readonly?qty+' × ':''}${name(id)}</h3>
        <p>${shortSpec(r)}</p>
        ${readonly?'':`<div class="row-actions">${stepper(qty,key)}${btn('edit',key,'tiny-link','Editar','Editar '+name(id))}</div>`}
      </div>
      <div class="amount"><b>${money(qty*totalOf(r))}</b>${readonly?'':btn('remove',key,'remove',icon('bin',17),'Quitar '+name(id))}</div>
    </div>`;
  }
  // Un enlace de grupo guarda las recetas. Nunca comparte el carrito ni el destino.
  function defaults(kind){
    return editions[2].menu.slice(0,kind==='duo'?2:4).map(id=>recipe(id));
  }
  function packLink(index,n){
    return groupPath(editions[index].menu.slice(0,n).map(id=>recipe(id)));
  }
  function matchedEdition(items){
    return editions.findIndex(ed=>items.every((r,i)=>r.id===ed.menu[i]));
  }
  function presets(){
    const pick=matchedEdition(s.pack),duo=s.pack.length===2;
    return `<div class="combo-options"><p>${duo?'Dúos sugeridos':'Rondas sugeridas'}</p>
      <div role="group" aria-label="Elegir combinación" class="preset-list">
       ${editions.map((ed,i)=>btn('preset',i,'preset',duo?ed.short:ed.label,(duo?ed.short:ed.label)+' · '+ed.menu.slice(0,duo?2:4).map(name).join(', '),'aria-pressed="'+(pick===i)+'"')).join('')}
      </div>
    </div>`;
  }
  function selectPreset(index){
    if(!editions[index]||!s.pack||index===matchedEdition(s.pack))return;
    const n=s.pack.length;
    const selected=editions[index].menu.slice(0,n).map(id=>recipe(id));
    // Una sugerencia abre una selección nueva. Volver restaura los vasos ajustados.
    const y=window.scrollY;
    go(groupPath(selected));
    window.scrollTo(0,y);
    $('.preset[data-val="'+index+'"]').focus({preventScroll:true});
  }
  function groupPath(pack){
    const kind=pack.length===4?'ronda':'duo';
    const codes=pack.map(keyOf).join('.');
    return kind+(codes===defaults(kind).map(keyOf).join('.')?'':'?vasos='+codes);
  }
  function groupDrink(r,i){
    return `<article class="pair-item art-${r.id}">
      <div class="pair-img">${cup(r.id,false)}<small>${i+1}</small></div>
      <label class="flavor-select"><span>Café ${i+1} · 16 oz</span>
        <select aria-label="Sabor del café ${i+1}" data-slot="${i}">${specials.map(id=>`<option value="${id}" ${r.id===id?'selected':''}>${name(id)}</option>`).join('')}</select>${icon('smallDown',18)}
      </label><p>${shortSpec(r).replace('16 oz · ','')}</p>
      <div class="pair-options"><b>${money(totalOf(r))}</b>${btn('custom-group',i,'tiny-link',icon('sliders',15)+' Ajustar','Ajustar café '+(i+1)+' de '+name(r.id))}</div>
    </article>`;
  }
  function groupView(){
    const duo=s.pack.length===2,basePrice=s.pack.reduce((v,r)=>v+totalOf(r),0);
    return `<section class="wrap page group-page">
      <div class="crumb">${returnBtn()}${btn('copy','','share',icon('link',17)+' Copiar enlace')}</div>
      ${s.badLink?'<p class="warning" role="alert">No pudimos recuperar todos los cafés del enlace. Te mostramos la combinación inicial para que revises cada vaso.</p>':''}
      <div class="group-heading">
        <div><h1>${duo?'Arma tu dúo':'Ronda de cuatro'}</h1>
        <p>Elige el sabor de cada vaso. Puedes repetir tu favorito.</p></div>
        <div class="toggle group-switch" role="group" aria-label="Cantidad de cafés">
         ${btn('portion','2','opt','2 cafés','','aria-pressed="'+duo+'"')}
         ${btn('portion','4','opt','4 cafés','','aria-pressed="'+!duo+'"')}
        </div>
      </div>
      ${presets()}
      <div class="bundle-layout"><div class="bundle-grid ${duo?'pair':'quad'}">${s.pack.map(groupDrink).join('')}</div>
        <aside class="group-check">
          <div class="group-kit">${kit()}<small>Ejemplo de dúo</small>${route('empaque','tiny-link',arrow('Ver empaque'))}</div>
          <div class="group-body">
            <h2>${duo?'Dúo':'Ronda'} · ${plural(s.pack.length)}</h2>
            <p>${s.pack.map(r=>name(r.id)).join(' + ')}</p>
            <div class="fee-lines"><div><span>Subtotal de cafés</span><b>${money(basePrice)}</b></div></div>
            <p class="bundle-note">${delivery?'Delivery de ejemplo de '+money(fee)+' por pedido.':'Retiro en barra sin costo de envío.'} Puedes cambiar la entrega en Mi pedido.</p>
            ${demoPrice()}
            <div class="bundle-cta"><span class="mini-sum"><small>Demo · ${delivery?'Envío aparte':'Retiro'}</small><b>${money(basePrice)}</b></span>${btn('add-group','','pill dark full',arrow(duo?'Agregar dúo':'Agregar ronda'))}</div>
          </div>
        </aside>
      </div>
    </section>`;
  }
  function refreshGroup(index){
    const y=scrollY;
    s.badLink=false;syncUrl(groupPath(s.pack));
    area.innerHTML=groupView();
    document.body.dataset.page=current();
    document.title=(s.pack.length===2?'Arma tu dúo':'Ronda de cuatro')+' · GUUAO Café';
    window.scrollTo(0,y);
    if(index!=null)$('[data-slot="'+index+'"]')?.focus({preventScroll:true});
  }
  function replaceDrink(index,id){
    if(!s.pack[index]||!isSpecial(id))return;
    s.pack[index]=recipe(id);
    refreshGroup(index);
  }
  function changePortion(n){
    if(!s.pack||s.pack.length===n)return;
    if(n===4){
      const match=matchedEdition(s.pack);
      const extra=editions[match===-1?2:match].menu.slice(2).map(id=>recipe(id));
      s.pack=s.pack.concat(s.extras||extra);
    }
    else{s.extras=s.pack.slice(2);s.pack=s.pack.slice(0,2);}
    refreshGroup();
  }
  function tune(index){
    const r=s.pack[index],id=r.id;
    const form=fields(id).map(k=>selectField(r,k).replace('data-opt','data-pair-opt')).join('');
    showMenuOverlay('custom-cup',`<div class="tune-lead art-${id}"><div class="mini-art">${cup(id,false)}</div><div><b>${name(id)} · 16 oz</b><p>${finishNote(r)}</p></div></div>
      <div class="preferences">${form}</div>
      ${btn('apply-group',index,'pill dark full','Guardar cambios')}`,'Personaliza el café '+(index+1));
  }
  function saveGroup(index){
    const opts=Object.fromEntries($$('select[data-pair-opt]',modal).map(el=>[el.dataset.pairOpt,Number(el.value)]));
    s.pack[index]=recipe(s.pack[index].id,opts);
    closeDialog();refreshGroup(index);
  }
  function addGroup(){
    const basket=new Map(cart);
    for(const r of s.pack){
      const key=keyOf(r),units=(basket.get(key)||0)+1;
      if(units>99){say('Máximo de 99 unidades por preparación.');return;}
      basket.set(key,units);
    }
    for(const [k,n] of basket)cart.set(k,n);
    persist();const n=s.pack.length;go('carrito');say('Agregaste '+plural(n));
  }

  function orderPage(review=false){
    const title=review?'Revisa tu pedido':'Mi pedido';
    if(!cart.size)return `<div class="wrap page">${returnBtn()}<h1>Mi pedido</h1>${empty('bag','Aún no hay cafés en tu pedido','Explora el menú y elige el primero.')}</div>`;
    return `<section class="wrap page order">
      ${returnBtn(review?'Volver al pedido':'Volver')}
      <div class="section-heading"><h1>${title}</h1><span class="demo">Demo</span></div>
      <div class="order-layout">
        <div class="basket">${[...cart].map(([key,qty])=>line(key,qty,review)).join('')}
          <div class="order-links">${review?btn('go','carrito','tiny-link','Editar pedido'):btn('menu','all','tiny-link',icon('plus',16)+' Agregar otro café')}
          ${review?'':btn('clear','','tiny-link','Vaciar pedido')}</div>
        </div>
        <div class="totals">
          ${fulfilment(review)}
          ${totalsBlock(cart,delivery)}
          <p class="fine">${notes}</p>
          ${review?btn('finish','','pill dark full',arrow('Simular pedido')):btn('go','resumen','pill dark full',arrow('Revisar pedido'))}
        </div>
      </div>
    </section>`;
  }
  function complete(){
    if(!recent)return orderPage();
    const bag=asMap(recent.bag);
    return `<section class="wrap page done">
      <div class="success">${icon('check',32)}</div><span class="demo">Demo</span>
      <h1>Tu pedido de prueba</h1><p class="lead">Esta simulación terminó aquí. No se envió nada a la barra ni se realizó un cobro.</p>
      <div class="receipt">
        <div class="receipt-head"><b>Sambil Margarita</b><span>${recent.ship?'Delivery · '+places[recent.place]:timeChoices[recent.at]}</span></div>
        ${[...bag].map(([k,v])=>line(k,v,true)).join('')}
        ${totalsBlock(bag,recent.ship,true)}
      </div>
      <div class="done-nav">${route('','pill dark','Volver a la cafetería')}${btn('repeat','','pill outline',icon('history',18)+' Repetir pedido')}</div>
    </section>`;
  }
  function repeatOrder(){
    if(!recent)return;
    const again=asMap(recent.bag);
    for(const [k,n] of again)if((cart.get(k)||0)+n>99){say('Máximo de 99 unidades por preparación.');return;}
    if(!cart.size){delivery=recent.ship;destination=recent.place;}
    for(const [k,n] of again)cart.set(k,(cart.get(k)||0)+n);
    persist();go('carrito');
  }
  function qty(key,delta){
    if(!key){s.qty=Math.max(1,Math.min(99,s.qty+delta));$('.order-dock').innerHTML=orderRow();return;}
    const n=(cart.get(key)||0)+delta;
    if(n<=0)cart.delete(key);else cart.set(key,Math.min(99,n));
    persist();const y=scrollY;area.innerHTML=orderPage();nav();scrollTo(0,y);
  }

  function stories(){
    return `<div class="wrap page stories">
      ${returnBtn()}<h1>Historias de la barra</h1>
      <p class="lead">Encuentra tu forma de pedirlo.</p>
      <div class="story-grid">
        ${route('video','story-card film','<img src="img/en-la-barra.webp" alt=""><span><small>'+icon('play',15)+' Ver video · 0:16</small>El mío…</span>')}
        ${flavors.map(id=>route('historia/'+id,'story-card',`<img src="img/${id}.webp" loading="lazy" alt="${drinks.get(id).alt}"><span><small>El mío,</small>${drinks.get(id).short.toLowerCase()}.</span><i>${icon('right',18)}</i>`,'El mío, '+drinks.get(id).short.toLowerCase()+'. Historia de '+name(id))).join('')}
      </div>
    </div>`;
  }
  function story(){
    const id=s.path.split('/')[1],d=drinks.get(id),i=flavors.indexOf(id);
    return `<div class="story-page">
      <div class="story-outer">
        <div class="story-film art-${id} ${s.frame?'second':''}" data-swipe="story">
          ${s.frame?cup(id,false):`<img class="story-img" src="img/${id}.webp" alt="${d.alt}">`}
          <div class="story-control">
            <div class="story-tabs">${flavors.map((k,j)=>btn('slide',k,'story-tab '+(k===id?'active':''),'<i></i>','Historia de '+name(k))).join('')}</div>
            <div class="story-switch"><b>Historias · ${pad(i+1)} / 07</b>${circ('back','','close','Cerrar historia')}</div>
          </div>
          <div class="story-arrows">${circ('step','-1','back','Foto anterior')}${circ('step','1','next','Foto siguiente')}</div>
          <div class="story-caption">
            <small>${s.frame?'Tu café · 2 de 2':'Así lo pido · 1 de 2'}</small>
            <h1>${s.frame?d.name:'El mío, '+d.phrase+'.'}</h1>
            <div>${btn('flip','','pill light',s.frame?'Ver la historia':'Descubrir el mío')}${route(pathFor(id),'pill tangerine',arrow('Ver café'))}</div>
          </div>
        </div>
      </div>
    </div>`;
  }
  function slide(id,frame=0){
    s.frame=frame;syncUrl('historia/'+id);
    area.innerHTML=story();document.title=name(id)+' · Historias | GUUAO Café';
  }
  function move(dir){
    const pos=(flavors.indexOf(s.path.split('/')[1])*2+s.frame+dir+14)%14;
    slide(flavors[Math.floor(pos/2)],pos%2);
  }
  function video(){
    return `<div class="story-page">
      <div class="movie">
        <div class="movie-head"><b>El mío…</b>${circ('back','','close','Cerrar video')}</div>
        <video id="movie" src="el-mio.mp4" muted controls playsinline preload="auto" poster="img/el-mio.webp" aria-label="Tarjetas de expreso, cappuccino y mokaccino. Música sin voz, 16 segundos."></video>
        <div class="movie-foot"></div>
      </div>
    </div>`;
  }
  function movieStart(restored){
    const mov=$('#movie');
    const sync=()=>{
      const t=mov.currentTime;
      const id=t<4?'expreso':t<8?'cappuccino':t<11.8?'mokaccino':'';
      const box=$('.movie-foot');
      if(!box||box.dataset.now===id)return;
      box.dataset.now=id;
      box.innerHTML=id?route(pathFor(id),'pill tangerine',arrow('Ver '+name(id))):btn('menu','all','pill tangerine','Ver el menú');
    };
    mov.ontimeupdate=mov.onseeking=mov.onseeked=mov.onloadedmetadata=sync;sync();
    if(s.seconds)mov.currentTime=s.seconds;
    if(!restored&&!lowMotion.matches)mov.play().catch(()=>{});
  }
  function restoreFocus(){
    const node=$$('[data-action]').find(b=>b.dataset.action+'|'+b.dataset.val===s.focus&&b.getClientRects().length);
    if(node)node.focus({preventScroll:true});
  }
  function render(restored=false){
    hideSuggestions();
    syncQuery(inMenu()?s.term:'');
    const page=current(),old=$('#movie');
    if(old){old.ontimeupdate=old.onseeking=old.onseeked=old.onloadedmetadata=null;old.pause();}
    clearTimeout(toastTimer);$('#toast').classList.remove('show');$('#toast').replaceChildren();
    let contents,title;
    const immersive=['video','historia'].includes(page);
    document.body.dataset.page=page||'store';
    topBar.hidden=immersive;$('#foot').hidden=immersive;
    nav();
    switch(page){
      case 'nuevos':contents=signatureLine()+deliveryAd()+classicLink();title='Ocho sabores nuevos';break;
      case 'inicio':contents=appHome();title='Inicio de GUUAO App';break;
      case 'cafe':contents=productPage();title=name(s.r.id);break;
      case 'favoritos':contents=favorites();title='Mis favoritos';break;
      case 'carrito':case 'resumen':contents=orderPage(page==='resumen');title='Mi pedido';break;
      case 'listo':contents=complete();title='Pedido de prueba';break;
      case 'historias':contents=stories();title='Historias de la barra';break;
      case 'historia':contents=story();title=name(s.path.split('/')[1])+' · Historias';break;
      case 'video':contents=video();title='El mío…';break;
      case 'buscar':case 'menu':contents=catalog()+callout();title='Menú de cafés';break;
      case 'duo':case 'ronda':contents=groupView();title=page==='duo'?'Arma tu dúo':'Ronda de cuatro';break;
      case 'empaque':contents=packagePage();title='Así llega tu pedido';break;
      default:contents=billboard()+signatureLine()+deliveryAd()+classicLink();title='Especiales de la isla';
    }
    area.innerHTML=contents;
    document.title=page?title+' · GUUAO Café':'GUUAO Café';
    if(inMenu())updateCatalog();
    area.focus({preventScroll:true});
    scrollTo({top:restored?s.y:0,behavior:'instant'});
    if(restored)restoreFocus();
    if(!restored&&page==='buscar'&&!s.term)$('#search').focus({preventScroll:true});
    if(!restored&&page==='descubre')chooseTemp();
    if(page==='video')movieStart(restored);
  }
  async function copy(){
    const url=location.origin+urlFor(s.pack?groupPath(s.pack):linkFor(s.r));
    try{
      await navigator.clipboard.writeText(url);
      say('Enlace de tu preparación copiado');
    }catch{
      showMenuOverlay('copy',`<p>Selecciona y copia el enlace de esta preparación.</p><input class="address" readonly value="${safe(url)}" aria-label="Enlace del café">`,'Compartir café');
      $('.address').select();
    }
  }
  function clearCart(){
    showMenuOverlay('confirm',`<p>Se quitarán los cafés de este pedido de prueba.</p><div class="confirm-row">${btn('close','','pill outline','Cancelar')}${btn('delete','','pill dark','Vaciar pedido')}</div>`,'¿Vaciar pedido?');
  }
  document.addEventListener('click',event=>{
    if(event.target===modal){const r=modal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog();return;}
    const b=event.target.closest('[data-action]');
    if(!b||b.disabled||b.closest('.main-head')||event.defaultPrevented)return;
    if(b.tagName==='A'&&(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button))return;
    event.preventDefault();
    const {action,val}=b.dataset,[k,v]=val.split('|');
    switch(action){
      case 'go':
        if(val==='menu'){closeDialog();menu();}
        else if(val===s.path){closeDialog();scrollTo({top:0,behavior:scrollMode()});}
        else go(val);
        break;
      case 'back':back();break;
      case 'top':scrollTo({top:0,behavior:scrollMode()});break;
      case 'close':closeDialog();break;
      case 'more':drawer();break;
      case 'menu':menu(val);break;
      case 'store':locationSheet();break;
      case 'ship':updateMode(val==='1');break;
      case 'confirm-point':hasPoint=true;persist();closeDialog();syncHeader();break;
      case 'menu-filter':menu(val);break;
      case 'place':destination=Number(val);persist();$$('[data-action=place]').forEach(el=>el.setAttribute('aria-pressed',el===b));break;
      case 'photo':switchScene(Number(val));break;
      case 'variety':chooseVariety(val);break;
      case 'preset':selectPreset(+val);break;
      case 'portion':changePortion(+val);break;
      case 'custom-group':tune(+val);break;
      case 'apply-group':saveGroup(+val);break;
      case 'add-group':addGroup();break;

      case 'filter':s.tab=val;s.term='';updateCatalog();break;
      case 'chooser':chooseTemp();break;
      case 'picktemp':suggest(val);break;
      case 'save':toggleFavorite(val);break;
      case 'quick':addItem(val);break;
      case 'copy':copy();break;
      case 'option':changeOption(k,+v);break;
      case 'reset':changeOption('reset');break;
      case 'cup':s.showCup=!s.showCup;$('.packshot').outerHTML=packshot(s.r);break;
      case 'zoom':showMenuOverlay('zoom',`<div class="zoom-art art-${s.r.id}">${$('.zoom-in img').outerHTML}</div>`,name(s.r.id));break;
      case 'add':addItem(keyOf(s.r),s.qty,s.edit);break;
      case 'qty':qty(k,+v);break;
      case 'edit':if(cart.has(val))go(linkFor(readKey(val)),{edit:val,qty:cart.get(val)});break;
      case 'remove':qty(val,-100);break;
      case 'clear':clearCart();break;
      case 'delete':cart.clear();persist();closeDialog();nav();area.innerHTML=orderPage();break;
      case 'time':s.when=+val;$$('.time-options .opt').forEach(el=>el.setAttribute('aria-pressed',el===b));break;
      case 'finish':
        if(!cart.size)break;
        hasPoint=true;recent={bag:[...cart],at:s.when,ship:delivery,place:destination};cart.clear();persist();go('listo',{},true);break;
      case 'repeat':repeatOrder();break;
      case 'flip':slide(s.path.split('/')[1],1-s.frame);break;
      case 'step':move(+val);break;
      case 'slide':slide(val);break;
    }
  });
  document.addEventListener('change',e=>{
    const opt=e.target.dataset.opt;
    if(opt)changeOption(opt,+e.target.value);
    if(e.target.dataset.slot!=null&&s.pack)replaceDrink(+e.target.dataset.slot,e.target.value);
  });
  $('.skip').addEventListener('click',e=>{e.preventDefault();area.focus();});
  modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||document.querySelector('dialog[open]')||e.target.closest('.main-head')||['INPUT','SELECT','VIDEO'].includes(e.target.tagName))return;
    if(current()==='historia'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}
    if(e.key==='Escape'&&s.path)back();
  });
  document.addEventListener('pointerdown',e=>{
    if(e.target.closest('[data-swipe]')&&e.isPrimary)drag={x:e.clientX,y:e.clientY};
  });
  document.addEventListener('pointercancel',()=>{drag=null;});
  document.addEventListener('pointerup',e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
    if(current()!=='historia'||Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.4)return;
    move(dx<0?1:-1);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)$('#movie')?.pause()});
  window.GuuaoHeader.mount({
    catalog:()=>menu(),
    cart:()=>go('carrito'),
    saved:()=>go('favoritos'),
    filter:openFilters,
    point:locationSheet,
    mode:pickup=>updateMode(!pickup)
  });
  attachSearch();
  render();
})();
