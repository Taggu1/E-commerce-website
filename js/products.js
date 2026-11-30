/* products.js - shop page: search, category, price, sort. */
(function(){
  const {PRODUCTS}=window,{money,cardHTML}=Store;
  const $=id=>document.getElementById(id);
  const state={q:'',cat:'All',max:3000,sort:'featured'};
  const cats=['All',...new Set(PRODUCTS.map(p=>p.category))];

  // read ?cat=Kitchen from the URL so other pages can deep-link
  const urlCat=new URLSearchParams(location.search).get('cat');
  if(cats.includes(urlCat))state.cat=urlCat;

  function drawChips(){
    $('chips').insertAdjacentHTML('beforeend','');
    $('chips').querySelectorAll('.chip').forEach(c=>c.remove());
    cats.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=c;
      b.setAttribute('aria-pressed',c===state.cat);b.onclick=()=>{state.cat=c;drawChips();render()};$('chips').appendChild(b)});
  }
  function render(){
    const q=state.q.trim().toLowerCase();
    let list=PRODUCTS.filter(p=>(state.cat==='All'||p.category===state.cat)&&p.price<=state.max&&
      (!q||(p.name+' '+p.category+' '+p.blurb).toLowerCase().includes(q)));
    const sorts={'price-asc':(a,b)=>a.price-b.price,'price-desc':(a,b)=>b.price-a.price,'rating':(a,b)=>b.rating-a.rating};
    if(sorts[state.sort])list=[...list].sort(sorts[state.sort]);
    $('grid').innerHTML=list.map(cardHTML).join('');
    $('count').textContent=list.length;
    $('empty').hidden=list.length>0;
    $('price-out').textContent=money(state.max);
  }
  $('search').oninput=e=>{state.q=e.target.value;render()};
  $('price').oninput=e=>{state.max=Number(e.target.value);render()};
  $('sort').onchange=e=>{state.sort=e.target.value;render()};
  $('reset').onclick=()=>{Object.assign(state,{q:'',cat:'All',max:3000,sort:'featured'});$('search').value='';$('price').value=3000;$('sort').value='featured';drawChips();render()};
  drawChips();render();
})();
