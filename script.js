(() => {
  'use strict';

  /* ══ ANIMATION CONFIG ══ */
  const TOTAL = 96, NW = 1280, NH = 720;
  const canvas = document.getElementById('film');
  const ctx    = canvas.getContext('2d');
  const frames = new Array(TOTAL);
  let loaded = 0, current = 0, target = 0, dirty = true;

  function pad(n){ return String(n).padStart(2,'0'); }
  function clamp(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }

  function resizeCanvas(){
    const s = Math.min(window.innerWidth/NW, window.innerHeight/NH);
    canvas.width  = Math.round(NW*s);
    canvas.height = Math.round(NH*s);
    dirty = true;
  }

  function preload(){
    return new Promise(res => {
      const fill = document.querySelector('.loader-bar-fill');
      const pct  = document.querySelector('.loader-pct');
      for(let i=0;i<TOTAL;i++){
        const img = new Image();
        img.src = `frames/lala${pad(i)}.jpg`;
        img.onload = img.onerror = () => {
          loaded++;
          const p = Math.round(loaded/TOTAL*100);
          fill.style.width = p+'%';
          pct.textContent  = p+'%';
          if(loaded===TOTAL) res();
        };
        frames[i] = img;
      }
    });
  }

  function drawFrame(i){
    const img = frames[i];
    if(!img||!img.complete||!img.naturalWidth) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
  }

  function rafLoop(){
    const driver   = document.getElementById('scroll-driver');
    const maxS     = driver.scrollHeight - window.innerHeight;
    const progress = clamp(window.scrollY/maxS, 0, 1);
    target = Math.round(progress*(TOTAL-1));
    document.getElementById('progress-bar').style.width = (progress*100)+'%';

    // Show scroll cue only at very start
    const cue = document.getElementById('scroll-cue');
    if(window.scrollY>40) cue.classList.add('hidden');
    else cue.classList.remove('hidden');

    // Show navbar only once animation is complete (last frame reached)
    const navbar = document.getElementById('navbar');
    if(progress >= 1) navbar.classList.add('visible');
    else navbar.classList.remove('visible');

    if(target!==current||dirty){ current=target; drawFrame(current); dirty=false; }
    requestAnimationFrame(rafLoop);
  }

  /* ══ DATA — Bangkok prices in Baht ══ */
  const EVENTS = [
    {
      day:'22', month:'MAR', year:'2026',
      cat:'Jazz Evening', time:'9 PM',
      title:'Whiskey & Jazz',
      artist:'The Siam Quartet',
      desc:'A curated evening pairing single malt expressions from Islay with live jazz. Four courses of whiskey, four movements of music. Limited to 30 guests.',
      price:'฿1,800', priceLabel:'per person'
    },
    {
      day:'29', month:'MAR', year:'2026',
      cat:'Masterclass', time:'8 PM',
      title:'The Bourbon Session',
      artist:'Head Bartender — Khun Nattha',
      desc:'An intimate masterclass exploring the Kentucky tradition. Four expressions, blind tasting, and a cocktail made with your favourite of the night.',
      price:'฿2,200', priceLabel:'per person'
    },
    {
      day:'05', month:'APR', year:'2026',
      cat:'Private Dinner', time:'7:30 PM',
      title:'Table for Twenty',
      artist:'Chef Collaboration Night',
      desc:'Once a quarter, we close the bar to the public and open the kitchen. A long table, a single menu, and no surprises — except the good kind.',
      price:'฿3,500', priceLabel:'per cover'
    },
    {
      day:'12', month:'APR', year:'2026',
      cat:'Songkran Special', time:'9 PM',
      title:'New Year Nightcap',
      artist:'Open Bar Evening',
      desc:'Songkran, the Thai new year, deserves a proper send-off. We open an extra night with a special menu built around tropical spirits and citrus.',
      price:'฿1,200', priceLabel:'cover charge'
    },
  ];

  const MENU_CATS = [
    { key:'signatures',   label:'Signatures' },
    { key:'classics',     label:'Classics' },
    { key:'whiskey',      label:'Whiskey & Spirits' },
    { key:'bottle',       label:'Bottle Service' },
    { key:'wine',         label:'Wine & Champagne' },
    { key:'non_alc',      label:'Without Alcohol' },
  ];

  const MENU = {
    signatures: {
      title: 'House Signatures',
      desc: 'Originals from our bar. Each recipe changes with the season.',
      items: [
        { name:'Silom Gold',           desc:'Aged rum, tamarind shrub, makrut lime, smoked palm sugar.', price:'฿420', featured:true },
        { name:'The Brass Door',       desc:'Bourbon, black sesame orgeat, orange, Angostura float.', price:'฿450', featured:false },
        { name:'Bangkok Mule',         desc:'Thai rice spirit, fresh galangal, lime, ginger beer.', price:'฿380', featured:false },
        { name:'White Lychee Martini', desc:'Grey Goose, Lychee liqueur, rose water, elderflower.', price:'฿440', featured:true },
        { name:'Dark & Stormy Silk',   desc:'Goslings Black Seal, kaffir lime, house ginger beer, sea salt.', price:'฿390', featured:false },
        { name:'Midnight Negroni',     desc:'Monkey 47, Campari, Cocchi Torino, activated charcoal.', price:'฿480', featured:true },
      ]
    },
    classics: {
      title: 'The Classics',
      desc: 'Made correctly. No shortcuts.',
      items: [
        { name:'Old Fashioned',        desc:'Maker\'s Mark, Angostura, Demerara, orange peel.', price:'฿390', featured:false },
        { name:'Negroni',              desc:'Beefeater, Campari, Martini Rosso.', price:'฿380', featured:false },
        { name:'Espresso Martini',     desc:'Belvedere, Kahlúa, double espresso, vanilla.', price:'฿420', featured:true },
        { name:'Dry Martini',          desc:'Hendrick\'s, Noilly Prat, lemon twist or olive — your call.', price:'฿400', featured:false },
        { name:'Whisky Sour',          desc:'Monkey Shoulder, lemon, egg white, Angostura.', price:'฿380', featured:false },
        { name:'Sazerac',              desc:'Rittenhouse Rye, Herbsaint rinse, Peychaud\'s, sugar.', price:'฿430', featured:false },
      ]
    },
    whiskey: {
      title: 'Whiskey & Spirits',
      desc: 'A selection from our cellar of 200+ bottles. Ask for the full list.',
      items: [
        { name:'Macallan 18 Sherry',   desc:'Rich dried fruit, dark chocolate, spice. Highland, Scotland.', price:'฿1,200', featured:true },
        { name:'Yamazaki 12',          desc:'Peach, pineapple, coconut, toffee apple. Japan.', price:'฿950', featured:false },
        { name:'Pappy Van Winkle 15',  desc:'Caramel, oak, vanilla, baking spice. Kentucky, USA.', price:'฿2,800', featured:true },
        { name:'Lagavulin 16',         desc:'Iodine, peat smoke, dried fruit, sherry sweetness. Islay.', price:'฿880', featured:false },
        { name:'Don Julio 1942',       desc:'Añejo tequila. Caramel, vanilla, toasted oak. Mexico.', price:'฿980', featured:false },
        { name:'Hennessy XO',          desc:'Rich cognac. Candied fruit, roasted wood, floral notes.', price:'฿1,100', featured:false },
      ]
    },
    bottle: {
      title: 'Bottle Service',
      desc: 'For the table. Includes mixers, ice, and a dedicated host.',
      items: [
        { name:'Dom Pérignon Vintage',  desc:'The celebration bottle. With fresh fruit and chilled flutes.', price:'฿12,000', featured:true },
        { name:'Moët & Chandon Impérial',desc:'NV Brut. Clean, brioche, green apple.', price:'฿5,500', featured:false },
        { name:'Grey Goose 1L',         desc:'With your choice of four mixers.', price:'฿8,500', featured:false },
        { name:'Johnnie Walker Blue 1L', desc:'The classic gift. Gold label for the table.', price:'฿14,000', featured:true },
        { name:'Don Julio 1942 1L',      desc:'Premium tequila service with accompaniments.', price:'฿13,000', featured:false },
        { name:'House Champagne Tower',  desc:'Moët tower for 6. Performance included.', price:'฿18,000', featured:true },
      ]
    },
    wine: {
      title: 'Wine & Champagne',
      desc: 'A considered list. Not a long one.',
      items: [
        { name:'Whispering Angel Rosé',  desc:'Château d\'Esclans, Provence. Pale, delicate, dry.', price:'฿1,800', featured:true },
        { name:'Cloudy Bay Sauvignon',   desc:'Marlborough, NZ. Crisp mineral, passionfruit, citrus.', price:'฿1,600', featured:false },
        { name:'Caymus Napa Cabernet',   desc:'Bold California red. Dark fruit, vanilla, tobacco.', price:'฿2,800', featured:false },
        { name:'Sancerre Blanc',         desc:'Domaine Vacheron. Pure Loire Sauvignon Blanc.', price:'฿2,200', featured:false },
      ]
    },
    non_alc: {
      title: 'Without Alcohol',
      desc: 'Crafted with the same attention. Not an afterthought.',
      items: [
        { name:'Lalaland Shrub Soda',    desc:'House tamarind & hibiscus shrub, sparkling water, lime.', price:'฿220', featured:true },
        { name:'Thai Cold Brew Tonic',   desc:'Single-origin cold brew, Indian tonic, orange peel.', price:'฿200', featured:false },
        { name:'Coconut Kaffir Cooler',  desc:'Young coconut, kaffir lime leaf, fresh ginger, soda.', price:'฿220', featured:false },
        { name:'Rose Lemonade',          desc:'Fresh lemon, Thai rose syrup, soda, mint.', price:'฿180', featured:false },
      ]
    },
  };

  const GALLERY = [
    { url:'https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=900&q=85',  caption:'Main Bar' },
    { url:'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=900&q=85',  caption:'The Pour' },
    { url:'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=700&q=85',  caption:'Bar Counter' },
    { url:'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=700&q=85',  caption:'Lounge Seating' },
    { url:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=85',     caption:'Selection' },
    { url:'https://images.unsplash.com/photo-1527761939622-933c972c50df?w=700&q=85',  caption:'Evening Light' },
  ];

  const TABLE_TYPES = [
    { value:'bar',     label:'Bar Seats',      price:'No minimum', desc:'Two seats at the bar. The best view in the house.' },
    { value:'lounge',  label:'Lounge Table',   price:'฿1,500 min', desc:'Four seats. Private corner. Full table service.' },
    { value:'private', label:'Private Booth',  price:'฿3,000 min', desc:'Six seats. Curtained alcove. Dedicated host.' },
    { value:'buyout',  label:'Full Buyout',    price:'฿50,000 min', desc:'The entire bar. Forty guests. Your occasion, your rules.' },
  ];

  /* ══ RENDER EVENTS ══ */
  function renderEvents(){
    document.getElementById('events-list').innerHTML = EVENTS.map((e,i) =>
      `<div class="event-item reveal" style="transition-delay:${i*.12}s">
        <div class="event-date-block">
          <div class="event-day">${e.day}</div>
          <div class="event-month">${e.month} ${e.year}</div>
        </div>
        <div class="event-info">
          <p class="event-cat-tag">${e.cat}</p>
          <h3 class="event-title">${e.title}</h3>
          <p class="event-artist">${e.artist}</p>
          <p class="event-desc">${e.desc}</p>
        </div>
        <div class="event-meta">
          <div class="event-price-big">${e.price}</div>
          <div class="event-price-label">${e.priceLabel}</div>
          <div class="event-time-tag">${e.time}</div>
        </div>
      </div>`
    ).join('');
  }

  /* ══ RENDER MENU ══ */
  let activeCat = 'signatures';

  function renderMenuTabs(){
    document.getElementById('menu-tabs').innerHTML = MENU_CATS.map(c =>
      `<button class="menu-cat-btn ${c.key===activeCat?'active':''}" onclick="switchCat('${c.key}')">${c.label}</button>`
    ).join('');
  }

  function renderMenuPanels(){
    document.getElementById('menu-panels').innerHTML = MENU_CATS.map(c => {
      const d = MENU[c.key];
      return `<div class="menu-panel ${c.key===activeCat?'active':''}" id="panel-${c.key}">
        <div class="menu-panel-inner">
          <h3 class="menu-section-title">${d.title}</h3>
          <p class="menu-section-desc">${d.desc}</p>
          <div class="menu-grid">
            ${d.items.map((item,i)=>`
              <div class="menu-item reveal" style="transition-delay:${i*.06}s">
                <div class="menu-item-left">
                  <div class="menu-item-name">${item.name}${item.featured?'<span class="menu-item-badge">House Pick</span>':''}</div>
                  <p class="menu-item-desc">${item.desc}</p>
                </div>
                <div class="menu-item-price">${item.price}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>`;
    }).join('');
  }

  window.switchCat = function(key){
    activeCat = key;
    renderMenuTabs();
    document.querySelectorAll('.menu-panel').forEach(p => p.classList.toggle('active', p.id==='panel-'+key));
    observeReveal();
  };

  /* ══ RENDER GALLERY ══ */
  function renderGallery(){
    document.getElementById('gallery-grid').innerHTML = GALLERY.map((img,i) =>
      `<div class="gallery-item reveal" style="transition-delay:${i*.08}s" onclick="openLightbox('${img.url}','${img.caption}')">
        <img src="${img.url}" alt="${img.caption}" loading="lazy"/>
        <div class="gallery-item-overlay"><span class="gallery-caption">${img.caption}</span></div>
      </div>`
    ).join('');
  }

  window.openLightbox = function(src,alt){
    const lb = document.getElementById('lightbox');
    document.getElementById('lightbox-img').src = src;
    document.getElementById('lightbox-img').alt = alt;
    lb.classList.add('open');
  };
  window.closeLightbox = function(){ document.getElementById('lightbox').classList.remove('open'); };

  /* ══ RENDER TABLE OPTIONS ══ */
  let selTable = 'bar';

  function renderTableCards(){
    document.getElementById('table-cards').innerHTML = TABLE_TYPES.map(t =>
      `<div class="table-card ${t.value===selTable?'selected':''}" onclick="selTableFn('${t.value}')">
        <div class="table-card-name">${t.label}</div>
        <div class="table-card-price">${t.price}</div>
        <div class="table-card-desc">${t.desc}</div>
        <div class="table-card-indicator"></div>
      </div>`
    ).join('');
  }

  window.selTableFn = function(val){
    selTable = val;
    renderTableCards();
  };

  /* ══ RESERVATION FORM ══ */
  window.submitRes = function(e){
    e.preventDefault();
    const btn  = document.getElementById('submit-btn');
    const name = document.getElementById('f-name').value;
    const email= document.getElementById('f-email').value;
    btn.textContent = 'One moment…';
    btn.disabled = true;
    setTimeout(() => {
      document.getElementById('res-form-wrap').style.display = 'none';
      const s = document.getElementById('res-success');
      document.getElementById('res-success-msg').textContent =
        `Thank you, ${name}. We will send confirmation to ${email} within a few hours. We look forward to your visit.`;
      s.classList.add('show');
      btn.textContent = 'Confirm Reservation';
      btn.disabled = false;
    }, 1000);
  };

  window.resetRes = function(){
    document.getElementById('res-success').classList.remove('show');
    document.getElementById('res-form-wrap').style.display = '';
    document.getElementById('res-form').reset();
    document.getElementById('party-num').textContent = '2';
    selTable = 'bar';
    renderTableCards();
  };

  /* ══ NAVBAR ══ */
  window.sTo = function(sel){
    document.querySelector(sel)?.scrollIntoView({behavior:'smooth'});
  };
  window.closeMob = function(){
    document.getElementById('mobile-menu').classList.remove('open');
  };

  function initNav(){
    const nb = document.getElementById('navbar');
    window.addEventListener('scroll', () => nb.classList.toggle('scrolled', window.scrollY>60), {passive:true});
    document.getElementById('hamburger').addEventListener('click', () => {
      document.getElementById('mobile-menu').classList.toggle('open');
    });
  }

  /* ══ REVEAL ══ */
  let revealObs;
  function observeReveal(){
    if(revealObs) revealObs.disconnect();
    revealObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if(en.isIntersecting){ en.target.classList.add('visible'); revealObs.unobserve(en.target); }
      });
    }, {threshold:.1});
    document.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObs.observe(el));
  }

  /* ══ INIT ══ */
  async function init(){
    resizeCanvas();
    window.addEventListener('resize', () => { resizeCanvas(); dirty=true; }, {passive:true});

    renderEvents();
    renderMenuTabs();
    renderMenuPanels();
    renderGallery();
    renderTableCards();
    initNav();

    document.getElementById('yr').textContent = new Date().getFullYear();
    document.getElementById('f-date').min = new Date().toISOString().split('T')[0];

    await preload();
    drawFrame(0);
    document.getElementById('loader').classList.add('done');
    requestAnimationFrame(rafLoop);

    observeReveal();
    window.addEventListener('scroll', observeReveal, {passive:true});
  }

  init();
})();
