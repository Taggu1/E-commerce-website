/* product.js - reads ?id= and renders the details page from GET /api/products/:id. */
(function(){
  const {img,esc,money,Cart,toast,cardHTML}=Store;
  const root=document.getElementById('product');

  function notFound(){
    document.title='Product not found | Kilim';
    root.innerHTML=`<div class="empty"><h2>We couldn't find that product</h2>
      <p class="muted">The link may be old, or the product was removed. Browse the full range instead.</p>
      <a class="btn" href="products.html">Back to shop</a></div>`;
  }

  (async function(){
    const id=new URLSearchParams(location.search).get('id');
    if(!id){notFound();return}

    root.innerHTML='<p class="muted" role="status">Loading product…</p>';
    let p;
    try{p=await API.getProduct(id)}
    catch(err){
      if(err.status===404||err.status===400){notFound();return}
      root.innerHTML=`<div class="empty"><h2>The shop is not answering</h2>
        <p class="muted">${esc(err.message)}</p><a class="btn" href="products.html">Back to shop</a></div>`;
      return;
    }
    Store.registerProducts([p]);

    document.title=p.name+' | Kilim';
    const out=p.stock===0;
    const shifts=[0,-18,18]; // placeholder "angles"; replace with real image paths when available
    const stockTxt=out?'<span class="pd__stock low">Sold out</span>':p.stock<=5?`<span class="pd__stock low">Only ${p.stock} left</span>`:'<span class="pd__stock ok">In stock</span>';

    root.innerHTML=`
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="products.html">Shop</a> / <a href="products.html?cat=${encodeURIComponent(p.category)}">${esc(p.category)}</a></nav>
    <div class="pd">
      <div>
        <div class="pd__main"><img id="main-img" src="${img(p)}" alt="${esc(p.name)}" width="600" height="600"></div>
        <div class="pd__thumbs">${shifts.map((s,i)=>`<button class="pd__thumb" type="button" data-shift="${s}" aria-label="View image ${i+1}" ${i===0?'aria-current="true"':''}><img src="${img(p,s)}" alt="" width="76" height="76"></button>`).join('')}</div>
      </div>
      <div class="pd__info">
        <h1>${esc(p.name)}</h1>
        <div class="muted">★ ${p.rating} &middot; ${p.reviews} reviews</div>
        <div class="pd__price price">${money(p.price)}${p.oldPrice?`<s>${money(p.oldPrice)}</s>`:''}</div>
        <p>${esc(p.blurb)}</p>
        ${stockTxt}
        <fieldset class="opt"><legend>Colour</legend><div class="opt__row">
          ${(p.colors.length?p.colors:['Natural']).map((c,i)=>`<span><input type="radio" name="color" id="c${i}" value="${esc(c)}" ${i===0?'checked':''}><label for="c${i}">${esc(c)}</label></span>`).join('')}
        </div></fieldset>
        <div class="opt"><span class="sr-only" id="q-label">Quantity</span>
          <div class="qty" role="group" aria-labelledby="q-label">
            <button type="button" id="minus" aria-label="Decrease quantity">&minus;</button>
            <output id="qty" aria-live="polite">1</output>
            <button type="button" id="plus" aria-label="Increase quantity">+</button>
          </div></div>
        <div class="pd__actions">
          <button class="btn" id="add" data-detail="1" ${out?'disabled':''}>${out?'Sold out':'Add to cart'}</button>
          <button class="btn btn--ghost" id="buy" ${out?'disabled':''}>Buy now</button>
        </div>
        <h3>Details</h3>
        <ul class="pd__details">${p.details.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>
        <div class="pd__perks"><span>Free delivery over ${money(Store.CONFIG.freeShippingOver)}</span><span>14-day returns on unused items</span></div>
      </div>
    </div>`;

    // gallery
    root.querySelectorAll('.pd__thumb').forEach(b=>b.onclick=()=>{
      root.querySelectorAll('.pd__thumb').forEach(x=>x.removeAttribute('aria-current'));
      b.setAttribute('aria-current','true');
      document.getElementById('main-img').src=img(p,Number(b.dataset.shift));
    });
    // quantity
    let qty=1;const qEl=document.getElementById('qty');
    const setQ=n=>{qty=Math.max(1,Math.min(n,p.stock||1));qEl.textContent=qty};
    document.getElementById('minus').onclick=()=>setQ(qty-1);
    document.getElementById('plus').onclick=()=>setQ(qty+1);
    // cart actions
    const color=()=>(root.querySelector('input[name=color]:checked')||{}).value||'';
    document.getElementById('add').onclick=()=>{Cart.add(p.id,qty,color());toast(`${qty} × ${p.name} added to cart`)};
    document.getElementById('buy').onclick=()=>{Cart.add(p.id,qty,color());location.href='cart.html'};

    // related items, same category, from the API
    try{
      const {products}=await API.getProducts({category:p.category});
      Store.registerProducts(products);
      const rel=products.filter(x=>x.id!==p.id).slice(0,4);
      if(rel.length){document.getElementById('related').innerHTML=rel.map(cardHTML).join('');document.getElementById('related-wrap').hidden=false}
    }catch(err){
      document.getElementById('related').innerHTML=`<p class="error">Could not load related products: ${esc(err.message)}</p>`;
      document.getElementById('related-wrap').hidden=false;
    }
  })();
})();
