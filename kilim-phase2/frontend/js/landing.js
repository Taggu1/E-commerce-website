/* landing.js - the landing page sections are built from the API, nothing is hard-coded. */
(function(){
  const {esc,money,cardHTML}=Store;
  const $=id=>document.getElementById(id);

  (async function(){
    $('featured').innerHTML='<p class="muted" role="status">Loading featured products…</p>';
    $('cats').innerHTML='<p class="muted" role="status">Loading categories…</p>';
    try{
      const [featured,all,cats]=await Promise.all([
        API.getProducts({featured:'true',limit:6}),
        API.getProducts(),
        API.getCategories()
      ]);

      Store.registerProducts(all.products);
      Store.registerProducts(featured.products);

      $('featured').innerHTML=featured.products.map(cardHTML).join('');
      $('featured-empty').hidden=featured.products.length>0;

      $('stat-pieces').textContent=all.count;
      $('stat-cats').textContent=cats.length;

      $('cats').innerHTML=cats.map(c=>`
        <a class="cat-tile" href="products.html?cat=${encodeURIComponent(c.name)}">
          <span class="cat-tile__name">${esc(c.name)}</span>
          <span class="cat-tile__count">${c.count} ${c.count===1?'piece':'pieces'}</span>
        </a>`).join('');

      const cheapest=all.products.reduce((min,p)=>p.price<min?p.price:min,Infinity);
      $('stat-from').textContent=Number.isFinite(cheapest)?money(cheapest):'—';
    }catch(err){
      $('featured').innerHTML=`<p class="error">Could not load the shop: ${esc(err.message)}</p>`;
      $('cats').innerHTML=`<p class="error">Could not load categories: ${esc(err.message)}</p>`;
      $('featured-empty').hidden=true;
    }
  })();
})();
