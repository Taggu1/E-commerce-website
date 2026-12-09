/* products.js - shop page: search, category, price, sort.
   The list comes from GET /api/products, so the filters run in MongoDB. */
(function(){
  const {money,cardHTML,esc}=Store;
  const $=id=>document.getElementById(id);
  const state={q:'',cat:'All',max:3000,sort:'featured'};
  let cats=['All'];
  let latest=0;   // guards against a slow reply overwriting a newer one

  function drawChips(){
    $('chips').querySelectorAll('.chip').forEach(c=>c.remove());
    cats.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=c;
      b.setAttribute('aria-pressed',c===state.cat);b.onclick=()=>{state.cat=c;drawChips();render()};$('chips').appendChild(b)});
  }

  function params(){
    return {
      category:state.cat==='All'?'':state.cat,
      search:state.q.trim(),
      maxPrice:state.max<3000?state.max:'',
      sort:state.sort==='featured'?'featured':state.sort
    };
  }

  async function render(){
    const ticket=++latest;
    $('grid').setAttribute('aria-busy','true');
    $('empty').hidden=true;
    $('grid').innerHTML='<p class="muted" role="status">Loading products…</p>';
    try{
      const {products}=await API.getProducts(params());
      if(ticket!==latest)return;                 // a newer request already answered
      Store.registerProducts(products);
      $('grid').innerHTML=products.map(cardHTML).join('');
      $('count').textContent=products.length;
      $('empty').hidden=products.length>0;
    }catch(err){
      if(ticket!==latest)return;
      $('grid').innerHTML=`<p class="error">Could not load the products: ${esc(err.message)}</p>`;
      $('count').textContent='0';
      $('empty').hidden=true;
    }finally{
      if(ticket===latest)$('grid').removeAttribute('aria-busy');
      $('price-out').textContent=money(state.max);
    }
  }

  let timer;
  const soon=()=>{clearTimeout(timer);timer=setTimeout(render,250)};

  $('search').oninput=e=>{state.q=e.target.value;soon()};
  $('price').oninput=e=>{state.max=Number(e.target.value);soon()};
  $('sort').onchange=e=>{state.sort=e.target.value;render()};
  $('reset').onclick=()=>{Object.assign(state,{q:'',cat:'All',max:3000,sort:'featured'});$('search').value='';$('price').value=3000;$('sort').value='featured';drawChips();render()};

  (async function init(){
    // ?cat=Kitchen deep-links from the landing page and the product breadcrumb
    try{
      cats=['All',...(await API.getCategories()).map(c=>c.name)];
      const urlCat=new URLSearchParams(location.search).get('cat');
      if(urlCat&&cats.includes(urlCat))state.cat=urlCat;
    }catch(err){ /* chips stay as "All" and the grid shows the error */ }
    drawChips();
    render();
  })();
})();
