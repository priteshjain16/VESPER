/* catalog.js — hero carousel, ad strip, grid, filters, wishlist, search, sort */
let heroSlides = [], heroIndex = 0, heroTimer = null;
function heroSlideHTML(p){
  return '<div class="hero-slide">' +
    '<div class="hero-slide-content">' +
      '<div class="hero-slide-tag">'+(p.badge||'Featured')+'</div>' +
      '<h2 class="hero-slide-title">'+p.name+'</h2>' +
      '<p class="hero-slide-desc">'+p.catName+' · '+p.off+'% OFF today</p>' +
      '<div class="hero-slide-price"><span class="hero-slide-now">🪙 '+fmt(p.price)+'</span><span class="hero-slide-was">'+fmt(p.was)+'</span></div>' +
      '<button class="hero-slide-cta" data-add="'+p.id+'">Add to Kart →</button>' +
    '</div>' +
    '<div class="hero-slide-visual" style="--accent:'+p.color+'">' +
      '<div class="hero-slide-glow"></div><span class="hero-slide-emoji">'+p.emoji+'</span>' +
    '</div>' +
  '</div>';
}
function buildHeroCarousel(){
  heroSlides = pickDiverseProducts(4);
  const track = $('#heroTrack'), dots = $('#heroDots');
  if (!track || !dots) return;
  track.innerHTML = heroSlides.map(heroSlideHTML).join('');
  dots.innerHTML = heroSlides.map((_,i) => '<button class="hero-dot'+(i===0?' active':'')+'" data-hero="'+i+'" aria-label="Slide '+(i+1)+'"></button>').join('');
  heroIndex = 0; updateHero(); startHeroAuto();
}
function updateHero(){
  const track = $('#heroTrack');
  if (!track || !heroSlides.length) return;
  track.style.transform = 'translateX(-'+(heroIndex*100)+'%)';
  $('#heroDots').querySelectorAll('.hero-dot').forEach((d,i) => d.classList.toggle('active', i === heroIndex));
}
function goHero(i){ if (!heroSlides.length) return; heroIndex = ((i%heroSlides.length)+heroSlides.length)%heroSlides.length; updateHero(); restartHeroAuto(); }
function startHeroAuto(){ if (heroTimer) clearInterval(heroTimer); if (!heroSlides.length) return; heroTimer = setInterval(() => { heroIndex = (heroIndex+1)%heroSlides.length; updateHero(); }, 5500); }
function restartHeroAuto(){ if (heroTimer) clearInterval(heroTimer); startHeroAuto(); }
on('#heroPrev','click', () => goHero(heroIndex-1));
on('#heroNext','click', () => goHero(heroIndex+1));
on('#heroDots','click', e => { const d = e.target.closest('[data-hero]'); if (d) goHero(+d.dataset.hero); });
const heroCarousel = $('#heroCarousel');
if (heroCarousel){
  heroCarousel.addEventListener('mouseenter', () => { if (heroTimer) clearInterval(heroTimer); });
  heroCarousel.addEventListener('mouseleave', startHeroAuto);
  let tx = 0;
  heroCarousel.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive:true });
  heroCarousel.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) goHero(heroIndex + (dx < 0 ? 1 : -1)); }, { passive:true });
}
let stripTimer = null;
function buildAdStrip(){
  const strip = $('#adStrip'); if (!strip) return;
  const p = pickAdProduct();
  const cat = CATS.find(c => c.id === p.cat);
  const catName = cat ? cat.name : p.catName;
  const variants = [
    {icon:'✦',text:'Sponsored: '+p.name+' · '+p.off+'% off today',cta:'View'},
    {icon:'⚡',text:'Flash Sale · Extra '+ri(5,20)+'% off all '+catName,cta:'Shop'},
    {icon:'🪙',text:'New here? Get '+ri(300,800)+' imaginary coins free',cta:'Claim'},
    {icon:'🚚',text:'Free 2-minute delivery · 0 real money · Always',cta:'Learn'},
    {icon:'🔥',text:'Trending: '+p.name+' · '+fmtK(p.reviews)+' imaginary shoppers',cta:'See'},
    {icon:'👑',text:"Editor's Pick: "+p.name+' · ★ '+p.rating,cta:'Explore'}
  ];
  const v = pick(variants);
  strip.innerHTML = '<span class="ad-strip-icon">'+v.icon+'</span><span class="ad-strip-text">'+v.text+'</span><button class="ad-strip-cta">'+v.cta+'</button>';
}
function startAdStrip(){ buildAdStrip(); if (stripTimer) clearInterval(stripTimer); stripTimer = setInterval(buildAdStrip, 8000); }
const grid = $('#grid'), sentinel = $('#sentinel'), countEl = $('#count');
const gridTitle = $('#gridTitle'), gridSub = $('#gridSub');
const SORT_LABELS = { heat:'Trending Now', 'price-asc':'Lowest Price', 'price-desc':'Premium Picks', rating:'Top Rated', discount:'Biggest Discounts' };
const SORT_SUBS = { heat:'Most wanted by imaginary shoppers', 'price-asc':'Sorted cheap to cheapest', 'price-desc':'The expensive fantasy', rating:'Five-star imaginary goods', discount:'Maximum imaginary savings' };
function updateTitle(){
  if (state.cat === 'wish'){ gridTitle.textContent = 'Wishlist'; gridSub.textContent = 'Things you secretly want'; return; }
  if (state.cat === 'all'){ gridTitle.textContent = SORT_LABELS[state.sort]; gridSub.textContent = SORT_SUBS[state.sort]; return; }
  const cat = CATS.find(c => c.id === state.cat);
  gridTitle.textContent = cat ? cat.name : 'Products'; gridSub.textContent = SORT_LABELS[state.sort];
}
function computeList(){
  let list = PRODUCTS.slice();
  if (state.cat === 'wish') list = list.filter(p => state.wish.has(p.id));
  else if (state.cat !== 'all') list = list.filter(p => p.cat === state.cat);
  if (state.q){ const q = state.q; list = list.filter(p => p.name.toLowerCase().includes(q) || p.catName.toLowerCase().includes(q)); }
  switch (state.sort){
    case 'price-asc': list.sort((a,b) => a.price - b.price); break;
    case 'price-desc': list.sort((a,b) => b.price - a.price); break;
    case 'rating': list.sort((a,b) => b.rating - a.rating); break;
    case 'discount': list.sort((a,b) => b.off - a.off); break;
    default: list.sort((a,b) => b.heat - a.heat);
  }
  state.list = list; state.shown = 0; state.midBannerShown = false;
  grid.innerHTML = ''; updateTitle();
  if (!list.length){ grid.innerHTML = '<div class="empty">Nothing here. <b>Try another search or filter.</b></div>'; countEl.textContent = '0 products'; sentinel.style.display = 'none'; return; }
  renderBatch();
}
function cardHTML(p, i, sponsored){
  const wished = state.wish.has(p.id);
  return '<article class="card'+(sponsored?' sponsored':'')+'" data-id="'+p.id+'" style="--i:'+(i%12)+';--cat-color:'+p.color+'">' +
    '<div class="thumb"><div class="glow"></div>' +
      '<span class="discount-badge">'+p.off+'% OFF</span>' +
      '<button class="wish-btn'+(wished?' on':'')+'" data-wish="'+p.id+'" aria-label="Wishlist">'+(wished?SVG_HEART_FILLED:SVG_HEART_OUTLINE)+'</button>' +
      '<span class="emoji">'+p.emoji+'</span>' +
      (p.badge?'<span class="assured-tag">'+p.badge+'</span>':'') +
    '</div>' +
    '<div class="card-body">' +
      (sponsored?'<div class="sponsored-chip">SPONSORED</div>':'') +
      '<div class="cat-label">'+p.catName+'</div>' +
      '<h3 class="p-name">'+p.name+'</h3>' +
      '<div class="rating-line"><span class="rating-pill">'+p.rating+'</span><span class="revs">('+fmtK(p.reviews)+')</span></div>' +
      '<div class="price-row"><span class="price">🪙 '+fmt(p.price)+'</span><span class="was">'+fmt(p.was)+'</span></div>' +
      (p.stock?'<div class="stock-note">Only '+p.stock+' left</div>':'') +
      '<button class="add-btn" data-add="'+p.id+'">Add to Kart</button>' +
    '</div>' +
  '</article>';
}
function sponsoredCardHTML(p, i){ return cardHTML(p, i, true); }
function adBannerHTML(p){
  return '<div class="ad-banner" style="--accent:'+p.color+'">' +
    '<div class="ad-banner-tag">SPONSORED</div>' +
    '<div class="ad-banner-visual">'+p.emoji+'</div>' +
    '<div class="ad-banner-text"><div class="ad-banner-name">'+p.name+'</div><div class="ad-banner-meta">'+p.catName+' · ★ '+p.rating+' · '+p.off+'% off today</div></div>' +
    '<div class="ad-banner-price">🪙 '+fmt(p.price)+'</div>' +
    '<button class="ad-banner-cta" data-add="'+p.id+'">Add to Kart</button>' +
  '</div>';
}
function renderBatch(){
  const slice = state.list.slice(state.shown, state.shown + state.batch);
  if (!slice.length) return;
  const parts = [];
  slice.forEach((p,i) => {
    const gIdx = state.shown + i;
    parts.push(cardHTML(p, gIdx));
    if ((gIdx+1) % 7 === 0) parts.push(sponsoredCardHTML(nextSponsored(), gIdx));
    if (!state.midBannerShown && gIdx+1 >= 20){ parts.push(adBannerHTML(pickAdProduct())); state.midBannerShown = true; }
  });
  const tmp = document.createElement('div'); tmp.innerHTML = parts.join('');
  const frag = document.createDocumentFragment();
  while (tmp.firstChild) frag.appendChild(tmp.firstChild);
  grid.appendChild(frag);
  state.shown += slice.length;
  countEl.textContent = state.shown + ' of ' + state.list.length + ' products';
  if (state.shown >= state.list.length){ sentinel.style.display = 'grid'; sentinel.textContent = 'That is everything. You are complete. ✦'; }
  else { sentinel.style.display = 'grid'; sentinel.textContent = 'Scroll for more imaginary joy…'; }
}
new IntersectionObserver(entries => { if (entries[0].isIntersecting && state.shown < state.list.length) renderBatch(); }, { rootMargin: '700px' }).observe(sentinel);
const chipData = [{id:'all',label:'✦ All'},{id:'wish',label:'♡ Wishlist'}].concat(CATS.map(c => ({id:c.id,label:c.emoji+' '+c.name})));
const chipsEl = $('#chips');
chipsEl.innerHTML = chipData.map((c,i) => '<button class="cat-btn'+(i===0?' active':'')+'" data-cat="'+c.id+'">'+c.label+'</button>').join('');
chipsEl.addEventListener('click', e => {
  const chip = e.target.closest('[data-cat]'); if (!chip) return;
  chipsEl.querySelectorAll('.cat-btn').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  state.cat = chip.dataset.cat; blip(520,.06); computeList();
  window.scrollTo({ top: 0, behavior:'smooth' });
});
let searchT;
on('#search','input', e => { clearTimeout(searchT); const v = e.target.value.trim().toLowerCase(); searchT = setTimeout(() => { state.q = v; computeList(); }, 190); });
on('#searchBtn','click', () => { state.q = $('#search').value.trim().toLowerCase(); computeList(); });
on('#sort','change', e => { state.sort = e.target.value; blip(600,.06); computeList(); });
on('#wishBtn','click', () => { const chip = chipsEl.querySelector('[data-cat="wish"]'); if (chip) chip.click(); });
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add){ addToCart(+add.dataset.add, add, false); if (add.closest('.hero-slide')){ if (heroTimer) clearInterval(heroTimer); setTimeout(startHeroAuto, 6500); } }
});
grid.addEventListener('click', e => {
  const w = e.target.closest('[data-wish]');
  if (w){
    const id = +w.dataset.wish;
    if (state.wish.has(id)){ state.wish.delete(id); w.classList.remove('on'); w.innerHTML = SVG_HEART_OUTLINE; blip(300,.07); }
    else { state.wish.add(id); w.classList.add('on'); w.innerHTML = SVG_HEART_FILLED; blip(880,.08); addDopa(2); }
    $('#wishCount').textContent = state.wish.size;
    $('#wishCount').classList.remove('bump'); void $('#wishCount').offsetWidth; $('#wishCount').classList.add('bump');
    if (state.cat === 'wish') computeList();
  }
});
