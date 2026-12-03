/* state.js — app state, cart, sponsored pickers */
const state = { q:'', cat:'all', sort:'heat', shown:0, batch:28, list:[], wish:new Set(), midBannerShown:false };
const cart = new Map();
const sponsoredPool = shuffle(PRODUCTS.slice()).slice(0, 80);
let sponsoredIdx = 0;
function nextSponsored(){ if (sponsoredIdx >= sponsoredPool.length) sponsoredIdx = 0; return sponsoredPool[sponsoredIdx++]; }
function pickAdProduct(){ return pick(PRODUCTS); }
function pickDiverseProducts(n){
  const byCat = {};
  PRODUCTS.forEach(p => { (byCat[p.cat] = byCat[p.cat] || []).push(p); });
  const cats = shuffle(Object.keys(byCat));
  return cats.slice(0, n).map(c => pick(byCat[c]));
}
