/* manage.js - add, edit and delete products (Part 4.3), plus the orders the
   visitors created (the second collection, read-only here). */
(function(){
  const {esc,money}=Store;
  const $=id=>document.getElementById(id);
  const form=$('product-form');
  let editingId=null;     // null = the form adds a new product

  function say(text,kind){
    const box=$('form-msg');
    box.textContent=text;
    box.className='form-msg '+(kind||'ok');
  }

  function formData(){
    const data={
      name:$('p-name').value.trim(),
      category:$('p-category').value.trim(),
      price:$('p-price').value,
      oldPrice:$('p-oldPrice').value===''?null:$('p-oldPrice').value,
      stock:$('p-stock').value,
      rating:$('p-rating').value,
      reviews:$('p-reviews').value,
      blurb:$('p-blurb').value.trim(),
      details:$('p-details').value,
      colors:$('p-colors').value,
      hue:$('p-hue').value,
      shape:$('p-shape').value,
      featured:$('p-featured').checked
    };
    ['stock','rating','reviews','hue'].forEach(k=>{
      if(data[k]===''||data[k]===null)delete data[k];
    });
    return data;
  }

  function fillForm(p){
    editingId=p.id;
    $('p-name').value=p.name;
    $('p-category').value=p.category;
    $('p-price').value=p.price;
    $('p-oldPrice').value=p.oldPrice==null?'':p.oldPrice;
    $('p-stock').value=p.stock;
    $('p-rating').value=p.rating;
    $('p-reviews').value=p.reviews;
    $('p-blurb').value=p.blurb||'';
    $('p-details').value=(p.details||[]).join('\n');
    $('p-colors').value=(p.colors||[]).join(', ');
    $('p-hue').value=p.hue==null?210:p.hue;
    $('p-shape').value=p.shape||'bowl';
    $('p-featured').checked=!!p.featured;
    $('form-title').textContent='Edit product';
    $('submit-btn').textContent='Save changes';
    $('cancel-btn').hidden=false;
    $('p-name').focus();
    scrollTo({top:0,behavior:'smooth'});
  }

  function resetForm(){
    editingId=null;
    form.reset();
    $('form-title').textContent='Add a product';
    $('submit-btn').textContent='Add product';
    $('cancel-btn').hidden=true;
  }

  async function drawCategories(){
    try{
      const cats=await API.getCategories();
      $('category-list').innerHTML=cats.map(c=>`<option value="${esc(c.name)}"></option>`).join('');
    }catch(err){
      Store.toast('Could not load category suggestions: '+err.message);
    }
  }

  async function drawTable(){
    const tbody=$('rows');
    tbody.innerHTML='<tr><td colspan="6" class="muted" role="status">Loading products…</td></tr>';
    $('rows-empty').hidden=true;
    try{
      const {products}=await API.getProducts({sort:'name'});
      Store.registerProducts(products);
      $('product-count').textContent=products.length;
      tbody.innerHTML=products.map(p=>`<tr>
        <td><a href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></td>
        <td>${esc(p.category)}</td>
        <td class="num">${money(p.price)}</td>
        <td class="num">${p.stock}</td>
        <td>${p.featured?'★':'—'}</td>
        <td class="row-actions">
          <button class="btn btn--sm btn--ghost" data-edit="${esc(p.id)}">Edit</button>
          <button class="btn btn--sm btn--danger" data-del="${esc(p.id)}">Delete</button>
        </td></tr>`).join('');
      $('rows-empty').hidden=products.length>0;
      tbody.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
        const p=products.find(x=>x.id===b.dataset.edit);
        if(p)fillForm(p);
      });
      tbody.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
        const p=products.find(x=>x.id===b.dataset.del);
        if(!p)return;
        if(!confirm(`Delete "${p.name}"? This cannot be undone.`))return;
        try{
          await API.deleteProduct(p.id);
          if(editingId===p.id)resetForm();
          say(`Deleted "${p.name}".`);
          await Promise.all([drawTable(),drawOrders(),drawCategories()]);
          if(window.Store.loadCatalog){
            window.Store.loadCatalog(true).catch(err=>Store.toast('Catalog refresh failed: '+err.message));
          }
        }catch(err){say(err.message,'bad')}
      });
    }catch(err){
      tbody.innerHTML=`<tr><td colspan="6" class="error">Could not load the products: ${esc(err.message)}</td></tr>`;
    }
  }

  async function drawOrders(){
    const tbody=$('order-rows');
    tbody.innerHTML='<tr><td colspan="7" class="muted" role="status">Loading orders…</td></tr>';
    $('orders-empty').hidden=true;
    try{
      const {orders}=await API.getOrders();
      $('order-count').textContent=orders.length;
      tbody.innerHTML=orders.map(o=>`<tr>
        <td>${esc(o.orderNumber)}</td>
        <td>${esc(o.customerName)}<br><span class="muted">${esc(o.phone)}</span></td>
        <td>${esc(o.city)}</td>
        <td>${o.items.map(i=>`${i.qty}× ${esc(i.name)}`).join('<br>')}</td>
        <td class="num">${money(o.total)}</td>
        <td>${esc(o.status)}</td>
        <td>${new Date(o.createdAt).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'})}</td>
      </tr>`).join('');
      $('orders-empty').hidden=orders.length>0;
    }catch(err){
      tbody.innerHTML=`<tr><td colspan="7" class="error">Could not load the orders: ${esc(err.message)}</td></tr>`;
    }
  }

  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const btn=$('submit-btn');
    btn.disabled=true;
    btn.textContent='Saving…';
    try{
      const data=formData();
      if(editingId){
        await API.updateProduct(editingId,data);
        say('Product updated.');
      }else{
        await API.createProduct(data);
        say('Product added.');
      }
      resetForm();
      await Promise.all([drawTable(),drawOrders(),drawCategories()]);
      if(window.Store.loadCatalog){
        window.Store.loadCatalog(true).catch(err=>Store.toast('Catalog refresh failed: '+err.message));
      }
    }catch(err){
      say(err.errors&&err.errors.length?err.errors.join(' '):err.message,'bad');
    }finally{
      btn.disabled=false;
      btn.textContent=editingId?'Save changes':'Add product';
    }
  });

  $('cancel-btn').onclick=()=>{resetForm();say('')};

  drawCategories();
  drawTable();
  drawOrders();
})();
