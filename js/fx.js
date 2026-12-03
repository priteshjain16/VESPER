/* fx.js — particles, coin rain, toasts, combo, joy level, fly-to-cart */
const fx = $('#fx'), fxctx = fx.getContext('2d');
const DPR = Math.min(window.devicePixelRatio || 1, 2);
let P = [], rafId = null; const MAX_P = 150;
function sizeFx(){ fx.width = innerWidth*DPR; fx.height = innerHeight*DPR; fx.style.width = innerWidth+'px'; fx.style.height = innerHeight+'px'; fxctx.setTransform(DPR,0,0,DPR,0,0); }
sizeFx();
addEventListener('resize', sizeFx, { passive:true });
const COLORS = ['#fb8b24','#e36414','#9a031e','#5f0f40','#0f4c5c','#ffd9a0'];
function spawn(x, y, o = {}){
  if (P.length > MAX_P) return;
  P.push({ x, y, vx: o.vx ?? rnd(-6,6), vy: o.vy ?? rnd(-13,-4), g: o.g ?? .30,
    size: o.size ?? rnd(3,7), color: o.color ?? pick(COLORS), rot: rnd(0,Math.PI*2), vr: rnd(-.25,.25),
    life:1, decay: o.decay ?? rnd(.008,.017), emoji: o.emoji ?? null });
  if (!rafId) rafId = requestAnimationFrame(loop);
}
function burst(x, y, n = 30, o = {}){ for (let i=0;i<n;i++) spawn(x, y, o); }
function coinRain(n = 24){ for (let i=0;i<n;i++) spawn(rnd(0,innerWidth), rnd(-180,-10), { emoji:'🪙', vx:rnd(-1.4,1.4), vy:rnd(1.4,5), g:.12, size:rnd(5,10), decay:.0035, vr:rnd(-.08,.08) }); }
function loop(){
  fxctx.clearRect(0,0,innerWidth,innerHeight);
  for (let i = P.length-1; i >= 0; i--){
    const p = P[i];
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
    if (p.life <= 0 || p.y > innerHeight+120){ P.splice(i,1); continue; }
    fxctx.save(); fxctx.globalAlpha = Math.max(0, Math.min(1, p.life*1.6));
    fxctx.translate(p.x,p.y); fxctx.rotate(p.rot);
    if (p.emoji){ fxctx.font = (p.size*2.3)+'px serif'; fxctx.textAlign='center'; fxctx.textBaseline='middle'; fxctx.fillText(p.emoji,0,0); }
    else { fxctx.fillStyle = p.color; fxctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.62); }
    fxctx.restore();
  }
  if (P.length) rafId = requestAnimationFrame(loop);
  else { rafId = null; fxctx.clearRect(0,0,innerWidth,innerHeight); }
}
const toastsEl = $('#toasts');
function toast(msg, kind = ''){
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg;
  toastsEl.appendChild(t);
  while (toastsEl.children.length > 3) toastsEl.firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 1700);
}
const comboEl = $('#combo');
let combo = 0, comboTimer = null;
function bumpCombo(){ combo++; clearTimeout(comboTimer); comboTimer = setTimeout(() => { combo = 0; comboEl.classList.remove('show'); }, 2400); if (combo >= 2){ comboEl.textContent = '×'+combo+' COMBO'; comboEl.classList.add('show'); } }
function comboMult(){ return Math.min(1 + Math.floor(combo/3)*.5, 4); }
let dopa = 0, level = 1;
const dopaFill = $('#dopaFill'), dopaPct = $('#dopaPct'), levelEl = $('#level');
function addDopa(n){
  dopa += n; let leveled = false;
  while (dopa >= 100){ dopa -= 100; level++; leveled = true; }
  dopaFill.style.transform = 'scaleX(' + (dopa/100) + ')';
  dopaPct.textContent = Math.round(dopa) + '%';
  levelEl.textContent = level;
  if (leveled) levelUp();
}
function levelUp(){
  burst(innerWidth/2, innerHeight*.4, 55, { vy: rnd(-17,-6) });
  coinRain(12);
  toast('JOY LEVEL ' + level + ' — your dopamine is immaculate', 'hot');
  arp([523,659,784,1046,1318], 70, .055);
  if (navigator.vibrate) navigator.vibrate([14,40,14]);
}
function flyToCart(fromEl, emoji = '🪙'){
  if (!fromEl) return;
  const a = fromEl.getBoundingClientRect();
  const b = $('#cartBtn').getBoundingClientRect();
  const dx = (b.left+b.width/2) - (a.left+a.width/2);
  const dy = (b.top+b.height/2) - (a.top+a.height/2);
  const el = document.createElement('div'); el.className = 'fly'; el.textContent = emoji;
  el.style.left = (a.left+a.width/2)+'px'; el.style.top = (a.top+a.height/2)+'px';
  el.style.transform = 'translate(-50%,-50%)';
  document.body.appendChild(el);
  const anim = el.animate([
    { transform:'translate(-50%,-50%) translate(0,0) scale(1)', opacity:1 },
    { transform:`translate(-50%,-50%) translate(${dx*.5}px,${dy*.5-70}px) scale(1.28)`, opacity:1, offset:.5 },
    { transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.3)`, opacity:.2 }
  ], { duration:700, easing:'cubic-bezier(.35,.05,.5,1)' });
  anim.onfinish = () => el.remove();
}
