/* common.js - SHARED. Load on EVERY page with `defer`, AFTER api.js.
   Exposes window.Store: config, catalog, cart, helpers, toast.
   Each page needs:  <body data-page="home|products|product|cart|manage"> and
   <div id="site-header"></div> ... <div id="site-footer"></div>            */
(function(){
  const CONFIG={brand:'Kilim',currency:'EGP',shipping:75,freeShippingOver:1500,cartKey:'kilim_cart'};
  const NAV=[{href:'index.html',label:'Home',page:'home'},{href:'products.html',label:'Shop',page:'products'},{href:'cart.html',label:'Cart',page:'cart',badge:true},{href:'manage.html',label:'Manage',page:'manage'}];
  // Teammates: add new pages (login, about...) to NAV and they appear on every page.

  /* ----- helpers ----- */
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>Number(n).toLocaleString('en-US')+' '+CONFIG.currency;
  const byId=id=>window.PRODUCTS.find(p=>String(p.id)===String(id));

  /* ----- catalog: the product list, loaded from the API ----- */
  window.PRODUCTS=[];
  let catalogPromise=null;
  function registerProducts(list){
    if(!Array.isArray(list))return;
    const map=new Map(window.PRODUCTS.map(p=>[String(p.id),p]));
    list.forEach(p=>{if(p&&p.id!=null)map.set(String(p.id),p)});
    window.PRODUCTS=Array.from(map.values());
  }
  function loadCatalog(force=false){
    if(force||!catalogPromise){
      catalogPromise=window.API.getProducts()
        .then(list=>{window.PRODUCTS=list.products;return window.PRODUCTS})
        .catch(err=>{catalogPromise=null;throw err});
    }
    return catalogPromise;
  }

  /* Placeholder artwork (SVG data-URI, 1:1). If the product has `image` in the
     database, that wins. */
  function img(p,hueShift=0){
    if(p.image&&!hueShift)return p.image;
    const h=((p.hue||210)+hueShift+360)%360,bg=`hsl(${h} 100% 72%)`,fg=`hsl(${(h+150)%360} 100% 62%)`,fg2='#fff';
    const S={
      stripes:[0,1,2,3,4].map(i=>`<rect x="60" y="${80+i*52}" width="280" height="34" fill="${i%2?fg2:fg}"/>`).join(''),
      bowl:`<path d="M80 190h240a120 110 0 0 1-240 0z" fill="${fg}"/><ellipse cx="200" cy="190" rx="120" ry="18" fill="${fg2}"/>`,
      board:`<rect x="70" y="140" width="260" height="120" rx="40" fill="${fg}"/><circle cx="110" cy="200" r="9" fill="${bg}"/>`,
      lamp:`<path d="M130 120h140l40 90H90z" fill="${fg}"/><rect x="194" y="210" width="12" height="90" fill="${fg2}"/><rect x="150" y="300" width="100" height="14" rx="7" fill="${fg}"/>`,
      candle:[110,180,250].map((x,i)=>`<rect x="${x}" y="${170+i*14}" width="42" height="${120-i*14}" rx="4" fill="${i%2?fg2:fg}"/><ellipse cx="${x+21}" cy="${160+i*14}" rx="7" ry="14" fill="${fg2}"/>`).join(''),
      vase:`<path d="M175 70h50v60c0 20 60 40 60 110 0 40-40 60-85 60s-85-20-85-60c0-70 60-90 60-110z" fill="${fg}"/>`,
      grid:[0,1,2,3].flatMap(r=>[0,1,2,3].map(c=>`<circle cx="${100+c*66}" cy="${100+r*66}" r="22" fill="${fg}"/>`)).join(''),
      basket:`<path d="M80 150h240l-24 150H104z" fill="${fg}"/><path d="M96 200h208M100 250h200" stroke="${fg2}" stroke-width="8"/>`
    };
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/><g stroke="#000" stroke-width="7" stroke-linejoin="round">${S[p.shape]||S.bowl}</g></svg>`;
    return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
  }

  /* ----- cart (localStorage; each line keyed "id|color") ----- */
  const Cart={
    _read(){try{return JSON.parse(localStorage.getItem(CONFIG.cartKey))||[]}catch(e){return[]}},
    _write(a){try{localStorage.setItem(CONFIG.cartKey,JSON.stringify(a))}catch(e){}window.dispatchEvent(new Event('cart:change'))},
    items(){return this._read().map(i=>({...i,product:byId(i.id)})).filter(i=>i.product)},
    add(id,qty=1,color=''){const a=this._read(),k=String(id)+'|'+color,f=a.find(i=>i.key===k),p=byId(id);if(!p)return;
      const max=p.stock;
      if(f)f.qty=Math.min(f.qty+qty,max);else a.push({key:k,id:String(id),color,qty:Math.min(qty,max)});this._write(a)},
    setQty(key,qty){const a=this._read(),f=a.find(i=>i.key===key);if(!f)return;const p=byId(f.id);if(!p)return;f.qty=Math.max(1,Math.min(qty,p.stock));this._write(a)},
    remove(key){this._write(this._read().filter(i=>i.key!==key))},
    clear(){this._write([])},
    count(){return this._read().reduce((n,i)=>n+i.qty,0)},
    subtotal(){return this.items().reduce((n,i)=>n+i.qty*i.product.price,0)}
  };

  /* ----- product card markup (shared) ----- */
  function cardHTML(p){
    const out=p.stock===0;
    return `<article class="card">
      <a class="card__media" href="product.html?id=${encodeURIComponent(p.id)}" aria-label="${esc(p.name)}">
        <img src="${img(p)}" alt="${esc(p.name)}" width="400" height="400" loading="lazy">
        ${p.oldPrice?'<span class="badge badge--sale">Sale</span>':''}${out?'<span class="badge">Sold out</span>':''}
      </a>
      <div class="card__body">
        <p class="card__cat">${esc(p.category)}</p>
        <h3 class="card__title"><a href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3>
        <div class="card__rating" aria-label="Rated ${p.rating} out of 5">★ ${p.rating} (${p.reviews})</div>
        <div class="card__row">
          <span class="price">${money(p.price)}${p.oldPrice?`<s>${money(p.oldPrice)}</s>`:''}</span>
          <button class="btn btn--sm" data-add="${esc(p.id)}" ${out?'disabled':''}>${out?'Sold out':'Add to cart'}</button>
        </div></div></article>`;
  }
  /* one click handler for any [data-add] button on any page */
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-add]');if(!b||b.dataset.add===''||b.dataset.detail)return;
    const id=b.dataset.add;
    let p=byId(id);
    if(!p){
      try{
        p=await window.API.getProduct(id);
        registerProducts([p]);
      }catch(err){
        toast(err.message||'Could not add product to cart');
        return;
      }
    }
    Cart.add(p.id,1,(p.colors&&p.colors[0])||'');
    toast(p.name+' added to cart');
  });

  /* ----- toast ----- */
  function toast(msg){
    let box=document.querySelector('.toasts');
    if(!box){box=document.createElement('div');box.className='toasts';box.setAttribute('role','status');document.body.appendChild(box)}
    const t=document.createElement('div');t.className='toast';t.textContent=msg;box.appendChild(t);setTimeout(()=>t.remove(),2600);
  }

  /* ----- header / footer ----- */
  function getTheme(){return localStorage.getItem('kilim_theme')||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
  function applyTheme(theme){
    document.documentElement.setAttribute('data-theme',theme);
    try{localStorage.setItem('kilim_theme',theme)}catch(e){}
    const btn=document.getElementById('theme-toggle');
    if(btn)btn.textContent=theme==='dark'?'Light Theme':'Dark Theme';
  }
  applyTheme(getTheme());
  function updateBadge(){document.querySelectorAll('[data-cart-count]').forEach(b=>{const n=Cart.count();b.textContent=n;b.hidden=!n})}
  function renderChrome(){
    const saved=getTheme();
    applyTheme(saved);
    const msg=`★ FREE DELIVERY OVER ${CONFIG.freeShippingOver} ${CONFIG.currency} ★ HANDMADE IN EGYPT ★ 14-DAY RETURNS ★ CODE KILIM10 = 10% OFF `;
    const mq=`<span>${msg.repeat(4)}</span>`.repeat(2);
    const page=document.body.dataset.page,h=document.getElementById('site-header'),f=document.getElementById('site-footer');
    if(h){h.className='site-header';h.innerHTML=`<div class="marquee" aria-hidden="true"><div class="marquee__track">${mq}</div></div><div class="container site-header__bar">
      <a class="brand" href="index.html">${CONFIG.brand}</a>
      <nav class="nav" id="nav" aria-label="Main">${NAV.map(n=>`<a href="${n.href}" ${n.page===page?'aria-current="page"':''}>${n.label}${n.badge?'<span class="count" data-cart-count hidden>0</span>':''}</a>`).join('')}</nav>
      <div style="display:flex;align-items:center;gap:.5rem">
        <button type="button" class="btn btn--sm btn--ghost" id="theme-toggle" aria-label="Toggle Light or Dark Theme">${saved==='dark'?'Light Theme':'Dark Theme'}</button>
        <button class="icon-btn menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false">☰</button>
      </div></div>`;
      h.querySelector('#menu-btn').onclick=e=>{const o=h.querySelector('#nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
      h.querySelector('#theme-toggle').onclick=()=>{const next=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';applyTheme(next)};}
    if(f){f.className='site-footer';f.innerHTML=`<div class="container site-footer__cols">
      <div><strong>${CONFIG.brand}</strong><p class="muted">Handmade home goods from Egyptian workshops.</p></div>
      <ul><li><a href="products.html">Shop all</a></li><li><a href="cart.html">Your cart</a></li><li><a href="manage.html">Manage products</a></li></ul>
      <p class="muted">&copy; ${new Date().getFullYear()} ${CONFIG.brand}. Delivery across Egypt in 2-5 days.</p></div>`;}
    updateBadge();
  }
  window.addEventListener('cart:change',updateBadge);
  window.addEventListener('storage',updateBadge);
  document.addEventListener('DOMContentLoaded',renderChrome);

  window.Store={CONFIG,Cart,esc,money,byId,img,toast,cardHTML,loadCatalog,registerProducts};
})();
