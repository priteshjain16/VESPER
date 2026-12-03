/* checkout.js — modal flow, payment, delivery tracker */
const panes = modal.querySelectorAll('.pane');
const stepBars = modal.querySelectorAll('.co-step');
const PAY_METHODS = [
  {id:'vibe',ico:'💜',name:'VibePay',sub:'Instant · 0 fees · 0 real money'},
  {id:'nova',ico:'💳',name:'NovaCard',sub:'•••• 4242 · Expires never'},
  {id:'upi',ico:'📱',name:'Imagipay UPI',sub:'shopper@imaginary'},
  {id:'coin',ico:'🪙',name:'Vesper Coin Vault',sub:'Balance: 1,248,000 coins'},
  {id:'later',ico:'🕰️',name:'Pay Later (never)',sub:'Due: heat death of universe'}
];
let selectedPay = null, lastOrder = null;
function showPane(name){ panes.forEach(p => p.hidden = p.dataset.pane !== name); }
function setStep(n){ stepBars.forEach((b,i) => { b.classList.toggle('done', i < n); b.classList.toggle('active', i === n); }); }
function openModal(){ modal.classList.add('open'); updateBodyScroll(); }
function closeModal(){ modal.classList.remove('open'); updateBodyScroll(); if (delivery.running) stopDelivery(); }
function openCheckout(){
  if (!cart.size){ toast('Your kart is empty', 'hot'); blip(200,.12); return; }
  let html = '', total = 0;
  for (const [id, q] of cart){
    const p = BY_ID.get(id); if (!p) continue;
    html += '<div class="sum-item"><span>'+p.emoji+' '+p.name+' ×'+q+'</span><b>🪙 '+fmt(p.price*q)+'</b></div>';
    total += p.price * q;
  }
  $('#sumList').innerHTML = html;
  $('#sumTotal').textContent = '🪙 ' + fmt(total);
  $('#payGrid').innerHTML = PAY_METHODS.map(m => '<button class="pay-opt" data-pay="'+m.id+'"><span class="p-ico">'+m.ico+'</span><span class="p-txt"><span class="p-nm">'+m.name+'</span><span class="p-sub">'+m.sub+'</span></span><span class="p-tick">✓</span></button>').join('');
  selectedPay = null;
  const payBtn = $('#payNow');
  payBtn.disabled = true;
  payBtn.textContent = 'Pay 🪙 '+fmt(total)+' · ₹0 real money';
  setStep(0); showPane('summary');
  $('#modalX').style.display = '';
  $('#coTitle').textContent = 'CHECKOUT';
  openModal(); ensureAudio(); blip(620,.08);
}
on('#checkoutBtn','click', () => { closeCart(); setTimeout(openCheckout, 260); });
on('#modalX','click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal && !delivery.running) closeModal(); });
on('#toPay','click', () => { setStep(1); showPane('pay'); blip(720,.08); });
on('#payGrid','click', e => {
  const opt = e.target.closest('[data-pay]'); if (!opt) return;
  $('#payGrid').querySelectorAll('.pay-opt').forEach(o => o.classList.remove('sel'));
  opt.classList.add('sel'); selectedPay = opt.dataset.pay; $('#payNow').disabled = false; blip(880,.07);
  const r = opt.getBoundingClientRect(); burst(r.left+r.width/2, r.top+r.height/2, 8, { vy: rnd(-6,-2), size: rnd(2,4) });
});
const PROC_MSGS = ['Authorising vibes…','Reserving imaginary stock…','Alerting the courier…','Polishing the receipt…'];
on('#payNow','click', () => {
  if (!selectedPay) return;
  setStep(2); showPane('proc');
  let i = 0; $('#procTxt').textContent = PROC_MSGS[0];
  const msgTimer = setInterval(() => { i++; if (i < PROC_MSGS.length){ $('#procTxt').textContent = PROC_MSGS[i]; blip(500+i*90, .06, 'sine', .04); } }, 620);
  setTimeout(() => { clearInterval(msgTimer); setStep(3); showPane('track'); startDelivery(); arp([523,659,784,1046], 70, .055); }, 2400);
});
const TOTAL_MS = 120000;
const routeEl = document.getElementById('route');
const routeProg = document.getElementById('routeProgress');
const courier = document.getElementById('courier');
const cHalo = document.getElementById('cHalo');
const etaTxt = document.getElementById('etaTxt');
const delProg = document.getElementById('delProg');
const delSteps = document.getElementById('delSteps');
const doneBtn = document.getElementById('doneBtn');
const trackTitle = document.getElementById('trackTitle');
const trackSub = document.getElementById('trackSub');
const skipBtn = document.getElementById('skipBtn');
const ROUTE_LEN = routeEl.getTotalLength();
const delivery = { running:false, delivered:false, elapsed:0, lastNow:0, speed:1, raf:null };
function fmtTime(ms){ const s = Math.max(0, Math.ceil(ms/1000)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function setTrackSteps(k){ delSteps.querySelectorAll('.d-step').forEach((el,i) => el.classList.toggle('on', i <= k)); }
function updateDelivery(now){
  if (!delivery.running) return;
  const dt = Math.min(100, now - delivery.lastNow);
  delivery.lastNow = now; delivery.elapsed += dt * delivery.speed;
  const p = Math.min(1, delivery.elapsed / TOTAL_MS);
  const remaining = Math.max(0, TOTAL_MS - delivery.elapsed);
  const pt = routeEl.getPointAtLength(p * ROUTE_LEN);
  courier.setAttribute('transform', 'translate('+pt.x+','+pt.y+')');
  routeProg.setAttribute('stroke-dasharray', (p*ROUTE_LEN)+' '+ROUTE_LEN);
  delProg.style.transform = 'scaleX(' + p + ')';
  cHalo.setAttribute('r', 15 * (1 + Math.sin(now/280)*0.14));
  etaTxt.textContent = fmtTime(remaining);
  doneBtn.textContent = p >= 1 ? 'Delivered ✓' : 'Arriving in ' + fmtTime(remaining) + '…';
  if (p < .14){ setTrackSteps(0); trackTitle.textContent = 'Order confirmed'; }
  else if (p < .28){ setTrackSteps(1); trackTitle.textContent = 'Packed & sealed'; }
  else if (p < .92){ setTrackSteps(2); trackTitle.textContent = 'On the way to you'; }
  else if (p < 1){ setTrackSteps(3); trackTitle.textContent = 'Arriving now'; }
  if (p >= 1){ finishDelivery(); return; }
  delivery.raf = requestAnimationFrame(updateDelivery);
}
function startDelivery(){
  if (delivery.raf) cancelAnimationFrame(delivery.raf);
  delivery.running = true; delivery.delivered = false; delivery.elapsed = 0; delivery.speed = 1;
  lastOrder = 'VSP-' + String(ri(100000,999999));
  trackSub.textContent = 'ORDER #' + lastOrder; trackTitle.textContent = 'Order confirmed';
  etaTxt.textContent = '2:00'; delProg.style.transform = 'scaleX(0)';
  routeProg.setAttribute('stroke-dasharray', '0 ' + ROUTE_LEN);
  courier.setAttribute('transform', 'translate(34,206)');
  setTrackSteps(0); doneBtn.disabled = true; doneBtn.textContent = 'Arriving in 2:00…';
  $('#modalX').style.display = 'none'; skipBtn.style.display = ''; skipBtn.disabled = false; skipBtn.textContent = 'SKIP WAIT ⏩';
  delivery.raf = requestAnimationFrame(function first(t){ delivery.lastNow = t; updateDelivery(t); });
}
function stopDelivery(){ delivery.running = false; if (delivery.raf) cancelAnimationFrame(delivery.raf); delivery.raf = null; $('#modalX').style.display = ''; skipBtn.style.display = 'none'; }
function finishDelivery(){
  delivery.running = false; delivery.delivered = true;
  if (delivery.raf) cancelAnimationFrame(delivery.raf); delivery.raf = null;
  etaTxt.textContent = '0:00'; delProg.style.transform = 'scaleX(1)';
  routeProg.setAttribute('stroke-dasharray', ROUTE_LEN + ' ' + ROUTE_LEN);
  courier.setAttribute('transform', 'translate(366,40)');
  setTrackSteps(3); trackTitle.textContent = 'Delivered ✦';
  trackSub.textContent = 'ORDER #' + lastOrder + ' · ₹0 REAL MONEY CHARGED';
  doneBtn.disabled = false; doneBtn.textContent = 'Shop Again →';
  $('#modalX').style.display = ''; skipBtn.style.display = 'none';
  const rect = modalCard.getBoundingClientRect();
  burst(rect.left+rect.width/2, rect.top+rect.height*0.35, 75, { vy: rnd(-19,-7) });
  setTimeout(() => coinRain(28), 150);
  setTimeout(() => burst(innerWidth*.25, innerHeight*.4, 32), 320);
  setTimeout(() => burst(innerWidth*.75, innerHeight*.4, 32), 480);
  arp([523,659,784,1046,1318,1568], 85, .055);
  toast('Delivered in 2 minutes. ₹0 spent.', 'hot');
  if (navigator.vibrate) navigator.vibrate([18,50,18,50,36]);
}
on(skipBtn,'click', () => { if (!delivery.running || delivery.speed > 1) return; delivery.speed = 14; skipBtn.textContent = 'SPEEDING UP…'; skipBtn.disabled = true; blip(900,.1,'sine',.05); toast('Skipping the wait ⏩'); });
on(doneBtn,'click', () => {
  if (!delivery.delivered) return;
  closeModal(); cart.clear(); updateBadges(); renderCart();
  state.sort = 'heat'; $('#sort').value = 'heat'; state.cat = 'all';
  chipsEl.querySelectorAll('.cat-btn').forEach(c => c.classList.toggle('active', c.dataset.cat === 'all'));
  computeList();
  window.scrollTo({ top: 0, behavior:'smooth' });
  toast('Fresh start. Go fill it again.', 'cool');
});
