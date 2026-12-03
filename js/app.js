/* app.js — init, mystery/random buttons, shortcuts */
on('#mysteryBtn','click', e => {
  ensureAudio();
  const p = pick(PRODUCTS);
  coinRain(20); burst(innerWidth/2, innerHeight*.5, 42);
  addToCart(p.id, null, true);
  toast('Mystery Drop → ' + p.name, 'hot');
  arp([659,880,1046], 62, .055);
  addDopa(12);
  flyToCart(e.currentTarget, p.emoji);
});
on('#randomBtn','click', () => {
  const p = pick(PRODUCTS);
  state.q = ''; $('#search').value = ''; state.cat = 'all';
  chipsEl.querySelectorAll('.cat-btn').forEach(c => c.classList.toggle('active', c.dataset.cat === 'all'));
  state.sort = 'heat'; $('#sort').value = 'heat';
  computeList();
  requestAnimationFrame(() => {
    const el = grid.querySelector('[data-id="'+p.id+'"]');
    if (el){
      el.scrollIntoView({ behavior:'smooth', block:'center' });
      el.style.borderColor = '#fb8b24';
      el.style.boxShadow = '0 0 0 2px rgba(251,139,36,.35), 0 8px 24px rgba(95,15,64,.2)';
      setTimeout(() => { el.style.borderColor = ''; el.style.boxShadow = ''; }, 2000);
      burst(innerWidth/2, innerHeight/2, 24);
      blip(900,.1,'sine',.055);
    }
  });
});
document.addEventListener('keydown', e => { if (e.key === 'Escape'){ closeCart(); if (!delivery.running) closeModal(); } });
$('#statProducts').textContent = PRODUCTS.length;
updateBadges(); renderCart(); computeList(); buildHeroCarousel(); startAdStrip();
setTimeout(() => toast('Welcome to VESPER. Everything is free. Nothing is real.', 'cool'), 900);
