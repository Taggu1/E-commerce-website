/* cart.js - cart lines, totals, promo code, checkout validation.
   The order is saved with POST /api/orders (the second collection). */
(function(){
  const {Cart,money,esc,img,CONFIG,toast}=Store;
  const $=id=>document.getElementById(id);
  const PROMOS={KILIM10:.10};           // code -> discount rate, same list the API uses
  let promo=null;
  let busy=false;

  function totals(){
    const sub=Cart.subtotal(),disc=promo?Math.round(sub*PROMOS[promo]):0,after=sub-disc;
    const ship=sub===0||after>=CONFIG.freeShippingOver?0:CONFIG.shipping;
    return {sub,disc,ship,total:after+ship};
  }
  function render(){
    const items=Cart.items(),has=items.length>0;
    $('empty').hidden=has||!$('done').hidden;$('cart').hidden=!has;
    $('lines').innerHTML=items.map(i=>`<li class="line">
      <a href="product.html?id=${encodeURIComponent(i.id)}"><img src="${img(i.product)}" alt="" width="88" height="88"></a>
      <div>
        <a class="line__name" href="product.html?id=${encodeURIComponent(i.id)}">${esc(i.product.name)}</a>
        <div class="line__meta">${i.color?esc(i.color)+' &middot; ':''}${money(i.product.price)} each</div>
        <div class="stepper" role="group" aria-label="Quantity for ${esc(i.product.name)}">
          <button type="button" data-dec="${esc(i.key)}" aria-label="Decrease">&minus;</button>
          <output>${i.qty}</output>
          <button type="button" data-inc="${esc(i.key)}" aria-label="Increase" ${i.qty>=i.product.stock?'disabled':''}>+</button>
        </div>
      </div>
      <div class="line__side"><strong>${money(i.qty*i.product.price)}</strong>
        <button class="line__rm" type="button" data-rm="${esc(i.key)}">Remove</button></div></li>`).join('');
    const t=totals();
    $('sub').textContent=money(t.sub);
    $('disc-row').hidden=!t.disc;$('disc').textContent='−'+money(t.disc);
    $('ship').textContent=t.ship?money(t.ship):'Free';
    $('total').textContent=money(t.total);
  }

  $('lines').addEventListener('click',e=>{
    const get=a=>e.target.closest(`[data-${a}]`);
    let b;
    if(b=get('rm'))Cart.remove(b.dataset.rm);
    else if(b=get('inc')){const l=Cart.items().find(i=>i.key===b.dataset.inc);if(l)Cart.setQty(l.key,l.qty+1)}
    else if(b=get('dec')){const l=Cart.items().find(i=>i.key===b.dataset.dec);if(l)(l.qty>1?Cart.setQty(l.key,l.qty-1):Cart.remove(l.key))}
  });
  window.addEventListener('cart:change',render);

  $('clear').onclick=()=>{if(confirm('Remove everything from your cart?'))Cart.clear()};
  $('apply').onclick=()=>{
    const code=$('promo').value.trim().toUpperCase(),m=$('promo-msg');
    if(PROMOS[code]){promo=code;m.textContent=`Code ${code} applied: ${PROMOS[code]*100}% off`;m.className='error ok'}
    else{promo=null;m.textContent=code?'That code isn\'t valid. Check the spelling and try again.':'Enter a promo code first.';m.className='error'}
    render();
  };

  /* ----- checkout validation ----- */
  const rules={
    name:v=>v.trim().length>=3||'Enter your full name.',
    phone:v=>/^01[0125]\d{8}$/.test(v.replace(/\s/g,''))||'Enter an 11-digit Egyptian mobile number, like 01012345678.',
    address:v=>v.trim().length>=8||'Enter your street, building and apartment.',
    city:v=>!!v||'Choose a city.'
  };
  function check(name){
    const el=$(name),ok=rules[name](el.value),box=el.closest('.field');
    box.classList.toggle('invalid',ok!==true);box.querySelector('.error').textContent=ok===true?'':ok;
    return ok===true;
  }
  Object.keys(rules).forEach(n=>$(n).addEventListener('blur',()=>check(n)));

  $('checkout').addEventListener('submit',async e=>{
    e.preventDefault();
    const valid=Object.keys(rules).map(check).every(Boolean);
    if(!valid){const first=document.querySelector('.field.invalid input,.field.invalid select');first&&first.focus();toast('Fix the highlighted fields to place your order.');return}
    if(busy)return;

    const items=Cart.items();
    if(!items.length){toast('Your cart is empty.');return}

    const btn=$('place'), msg=$('order-msg');
    busy=true;btn.disabled=true;btn.textContent='Placing order…';msg.textContent='';msg.className='error';

    try{
      const order=await API.createOrder({
        customerName:$('name').value.trim(),
        phone:$('phone').value.replace(/\s/g,''),
        address:$('address').value.trim(),
        city:$('city').value,
        notes:$('notes').value.trim(),
        payment:(document.querySelector('input[name=pay]:checked')||{}).value||'cod',
        promoCode:promo||'',
        items:items.map(i=>({productId:i.id,qty:i.qty,color:i.color}))
      });
      $('order-no').textContent=order.orderNumber;
      $('order-phone').textContent=order.phone;
      Cart.clear();             // triggers render(), which hides the cart
      $('done').hidden=false;$('empty').hidden=true;
      scrollTo({top:0});
    }catch(err){
      msg.textContent=err.errors&&err.errors.length?err.errors.join(' '):err.message;
      toast('The order was not saved. Check the message and try again.');
    }finally{
      busy=false;btn.disabled=false;btn.textContent='Place order';
    }
  });

  (async function init(){
    try{await Store.loadCatalog()}
    catch(err){
      $('cart-loading').hidden=true;
      $('empty').hidden=false;
      $('empty').innerHTML=`<h2>The shop is not answering</h2><p class="muted">${esc(err.message)}</p><a class="btn" href="products.html">Try the shop page</a>`;
      return;
    }
    $('cart-loading').hidden=true;
    render();
  })();
})();
