/* data.js — brands, categories, generated products */
const BRANDS = ['Auralis','Kova','Nimbo','Terra','Solace','Vantage','Ember','Lumen','Marlowe','Onyx','Pico','Halo','Rune','Sable','Wisp','Zephyr','Cobalt','Drift','Fable','Grove','Vesper','Arc','Bloom','Cinder','Dune','Echo','Flux','Glimmer','Harbor','Iris','Juno','Kite','Loft','Mesa','Nova','Orbit','Prism','Quill','Rift','Slate','Tide','Umber','Vale','Wren','Yara','Zest','Atlas','Brio','Cove','Mire'];
const SUFFIX = ['','','','',' Pro',' Mini',' X2',' Lite',' Plus',' Edition',' II',' Air',' Max',' Studio'];
const CATS = [
  {id:'audio',name:'Audio',emoji:'🎧',color:'#0f4c5c',lo:900,hi:24000,emojis:['🎧','🎙️','🔊','📻','💿','🎚️'],nouns:['Wireless Earbuds','Over-Ear Headphones','Turntable','Bookshelf Speaker','Soundbar','Studio Mic','DAC Amp','Vinyl Record','Braided Cable','Portable Speaker']},
  {id:'tech',name:'Electronics',emoji:'⌚',color:'#5f0f40',lo:1200,hi:32000,emojis:['⌚','📱','🖥️','⌨️','🖱️','🔋'],nouns:['Smartwatch','Drone','Mechanical Keyboard','Gaming Mouse','Ring Light','Webcam','Power Bank','VR Headset','Tablet Stand','Charging Puck']},
  {id:'home',name:'Home',emoji:'🕯️',color:'#e36414',lo:400,hi:12000,emojis:['🕯️','🛋️','💡','☕','🪞','🧺'],nouns:['Soy Candle','Throw Blanket','Desk Lamp','Stoneware Mug','Framed Print','Diffuser','Coaster Set','Ceramic Planter','Woven Rug','Arch Mirror']},
  {id:'beauty',name:'Beauty',emoji:'💄',color:'#9a031e',lo:250,hi:4500,emojis:['💄','🧴','💅','✨','🌸','🫧'],nouns:['Lip Glaze','Vitamin C Serum','Clay Mask','Liquid Highlighter','Nail Lacquer','Body Mist','Claw Clip','Sheet Mask','Gentle Cleanser','Glitter Gel']},
  {id:'books',name:'Books',emoji:'📚',color:'#5f0f40',lo:199,hi:2200,emojis:['📚','📖','📓','📔','🔖','🗒️'],nouns:['Hardcover Novel','Art Book','Linen Journal','Cookbook','Graphic Novel','Poetry Zine','Weekly Planner','Sticker Book','Notebook Set','Puzzle Book']},
  {id:'gaming',name:'Gaming',emoji:'🎮',color:'#9a031e',lo:400,hi:15000,emojis:['🎮','🕹️','🎲','🧸','👾','🏆'],nouns:['Controller Skin','Game Card','Vinyl Figurine','XL Mousepad','Gaming Headset','Dice Set','Keycap Set','Plushie','Framed Poster','Console Stand']},
  {id:'fitness',name:'Fitness',emoji:'🧘',color:'#0f4c5c',lo:300,hi:9000,emojis:['🧘','🥤','🏋️','🏃','💪','🤸'],nouns:['Yoga Mat','Insulated Bottle','Resistance Bands','Adjustable Dumbbell','Foam Roller','Speed Rope','Gym Duffel','Wrist Wraps','Kettlebell','Microfibre Towel']},
  {id:'fashion',name:'Fashion',emoji:'👕',color:'#e36414',lo:500,hi:12000,emojis:['👕','👖','🧢','👜','🕶️','🧣'],nouns:['Boxy Hoodie','Cargo Pants','Bucket Hat','Heavyweight Tee','Denim Jacket','Canvas Tote','Sunglasses','Crew Socks','Ribbed Beanie','Chain Necklace']},
  {id:'plants',name:'Plants',emoji:'🪴',color:'#0f4c5c',lo:150,hi:5000,emojis:['🪴','🌵','🌿','🌱','🍃','🌸'],nouns:['Monstera','Golden Cactus','Pothos','Ceramic Planter','Brass Mister','Grow Light','Soil Mix','Propagation Vase','Moss Pole','Seed Pack']},
  {id:'pets',name:'Pets',emoji:'🐾',color:'#e36414',lo:150,hi:6000,emojis:['🐾','🐱','🐶','🦴','🧶','🎀'],nouns:['Catnip Toy','Dog Bandana','Chew Bone','Pet Bed','Freeze-Dried Treats','Feather Wand','Leather Collar','Grooming Brush','Water Fountain','Tiny Costume']},
  {id:'art',name:'Art',emoji:'🎨',color:'#9a031e',lo:200,hi:6000,emojis:['🎨','🖌️','✏️','🖍️','📐','✂️'],nouns:['Acrylic Paint Set','Sketchbook','Brush Kit','Glitter Pens','Polymer Clay','Washi Tape','Tabletop Easel','Marker Set','Stretched Canvas','Sticker Pack']},
  {id:'outdoors',name:'Outdoors',emoji:'🏕️',color:'#0f4c5c',lo:500,hi:18000,emojis:['🏕️','🔦','🎒','🧭','⛺','🔥'],nouns:['Enamel Camp Mug','Hammock','Lantern','Trail Backpack','Trekking Poles','Down Sleeping Bag','Fire Starter','Dry Bag','Brass Compass','Head Torch']},
  {id:'kitchen',name:'Kitchen',emoji:'🍳',color:'#e36414',lo:300,hi:12000,emojis:['🍳','🔪','🥣','🧂','🫖','🥢'],nouns:['Cast Iron Skillet','Chef Knife','Pour-Over Set','Mixing Bowls','Spice Rack','Wooden Board','Milk Frother','Ramen Bowls','Citrus Press','Lunch Box']},
  {id:'curio',name:'Curiosity',emoji:'🦆',color:'#5f0f40',lo:99,hi:2500,emojis:['🦆','🍞','🎩','👀','🪩','🧊'],nouns:['Rubber Duck','Squeaky Toast','Tiny Top Hat','Googly Eyes','Slime Kit','Fidget Cube','Mood Ring','Single Sock','Pet Rock','Disco Ball']}
];
const BADGES = ['Trending','New In',"Editor's Pick",'Limited','Bestseller','Bundle','Restocked'];
const PRODUCTS = (() => {
  const out = []; const seen = new Set(); let pid = 1;
  CATS.forEach(cat => {
    const combos = [];
    for (const b of BRANDS) for (const n of cat.nouns) combos.push([b,n]);
    shuffle(combos);
    let made = 0, i = 0;
    while (made < 43 && i < combos.length){
      const [b,n] = combos[i++];
      const name = b + ' ' + n + pick(SUFFIX);
      if (seen.has(name)) continue;
      seen.add(name);
      const price = Math.round(ri(cat.lo,cat.hi)/10)*10 - 1;
      const off = ri(10,60);
      const was = Math.round(price/(1-off/100)/10)*10 - 1;
      out.push({id:pid++,name,cat:cat.id,catName:cat.name,color:cat.color,emoji:pick(cat.emojis),price,was,off,
        rating:rnd(3.9,5).toFixed(1),reviews:ri(18,12400),
        badge:Math.random()<.3?pick(BADGES):null,
        stock:Math.random()<.22?ri(1,8):null,heat:ri(1,100)});
      made++;
    }
  });
  return out;
})();
const BY_ID = new Map(PRODUCTS.map(p => [p.id, p]));
