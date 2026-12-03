/* cart.js — drawer, badges, add-to-cart, rendering */
const drawer = $('#drawer'), overlay = $('#overlay'), modal = $('#modal'), modalCard = $('#modalCard');
const cartItemsEl = $('#cartItems'), cartTotalEl = $('#cartTotal');
const cartCountEl = $('#cartCount'), cartHeadCount = $('#cartHeadCount');
function updateBodyScroll(){ const anyOpen = modal.classList.contains('open') || drawer.classList.contains('open'); document.body.style.overflow = anyOpen ? 'hidden' : ''; }
function cartCount(){ let n = 0; for (const q of cart.values()) n += q; return n; }
function cartSum(){ let s = 0; for (const [id,q] of cart) s += BY_ID.get(id).price * q; return s; }
function openCart(){ drawer.classList.add('open'); overlay.classList.add('open'); renderCart(); updateBodyScroll(); }
function closeCart(){ drawer.classList.remove('open'); overlay.classList.remove('open'); updateBodyScroll(); }
function updateBadges(){
  const n = cartCount();
  cartCountEl.textContent = n;
  cartHeadCount.textContent = n + (n === 1 ? ' ITEM' : ' ITEMS');
  cartCountEl.classList.remove('bump'); void cartCountEl.offsetWidth; cartCountEl.classList.add('bump');
}
function renderCart(){
  if (!cart.size){
    cartItemsEl.innerHTML = '<div class="cart-empty"><div class="big">🛍</div>Your kart is empty.<br>That is a small tragedy.<br><b>Go add something silly.</b></div>';
    cartTotalEl.textContent = '🪙 0'; return;
  }
  let html = '';
  for (const [id, qty] of cart){
    const p = BY_ID.get(id); if (!p) continue;
    html += '<div class="ci"><div class="ci-thumb">'+p.emoji+'</div>' +
      '<div class="ci-info"><div class="ci-name">'+p.name+'</div><div class="ci-price">🪙 '+fmt(p.price)+' each</div></div>' +
      '<div class="qty"><button data-dec="'+id+'">−</button><span>'+qty+'</span><button data-inc="'+id+'">+</button></div></div>';
  }
  const sp = pickAdProduct();
  html += '<div class="cart-ad"><div class="cart-ad-tag">YOU MIGHT LIKE · SPONSORED</div>' +
    '<div class="cart-ad-row"><div class="cart-ad-thumb">'+sp.emoji+'</div>' +
    '<div class="cart-ad-info"><div class="cart-ad-name">'+sp.name+'</div><div class="cart-ad-price">🪙 '+fmt(sp.price)+'</div></div>' +
    '<button class="cart-ad-add" data-cart-add="'+sp.id+'" aria-label="Add">+</button></div></div>';
  cartItemsEl.innerHTML = html;
  cartTotalEl.textContent = '🪙 ' + fmt(cartSum());
}
function addToCart(id, srcEl, silent){
  const p = BY_ID.get(id); if (!p) return;
  cart.set(id, (cart.get(id) || 0) + 1);
  updateBadges(); bumpCombo(); addDopa(5 * comboMult());
  blip(400 + Math.min(combo,14)*40, .08, 'triangle', .055);
  flyToCart(srcEl, p.emoji);
  if (drawer.classList.contains('open')) renderCart();
  if (combo > 0 && combo % 5 === 0){ burst(innerWidth/2, innerHeight*.6, 30); toast(combo+' in a row — unstoppable', 'hot'); arp([784,988,1175], 58, .05); }
  if (!silent && Math.random() < .18){ toast(pick(['Good taste.','Ooh. Yes.','Into the kart.','This one sparks joy.','Absolutely correct.']), 'cool'); }
  if (srcEl && srcEl.tagName === 'BUTTON'){
    const btn = srcEl, original = btn.textContent;
    btn.textContent = '✓ Added'; btn.classList.add('added');
    clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = original; btn.classList.remove('added'); }, 1000);
  }
}
cartItemsEl.addEventListener('click', e => {
  const cartAdd = e.target.closest('[data-cart-add]');
  if (cartAdd){ addToCart(+cartAdd.dataset.cartAdd, cartAdd, true); renderCart(); return; }
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (inc){ const id = +inc.dataset.inc; cart.set(id, cart.get(id)+1); addDopa(2); blip(660,.06); updateBadges(); renderCart(); }
  else if (dec){ const id = +dec.dataset.dec; const q = cart.get(id)-1; if (q <= 0) cart.delete(id); else cart.set(id, q); blip(250,.07); updateBadges(); renderCart(); }
});
on('#cartBtn','click', () => { ensureAudio(); openCart(); });
on('#cartClose','click', closeCart);
on('#overlay','click', closeCart);
