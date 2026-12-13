// Tideledger Cove — original species, baits, upgrades and quests. No external assets.
export const SPECIES = [
  // id, name, rarity, zone(0 shallows..3 abyss), weight kg [min,max], base value, fight, colours, pattern
  {id:'sprat',   name:'Pale Sprat',       rarity:'Common',    zone:0, w:[0.1,0.6],  val:6,   fight:0.35, c:['#cfe8ef','#7fb6c9','#eaf7fa'], pat:'plain'},
  {id:'dace',    name:'Copper Dace',      rarity:'Common',    zone:0, w:[0.3,1.2],  val:11,  fight:0.45, c:['#f2c078','#b96f35','#ffe3b0'], pat:'stripe'},
  {id:'perch',   name:'Lantern Perch',    rarity:'Common',    zone:1, w:[0.5,2.0],  val:18,  fight:0.55, c:['#9fd08a','#4d7c46','#e8f3c8'], pat:'bars'},
  {id:'koi',     name:'Sunspill Koi',     rarity:'Uncommon',  zone:0, w:[1.0,4.5],  val:42,  fight:0.7,  c:['#ffb347','#e25822','#fff1d6'], pat:'spots'},
  {id:'trout',   name:'Mistveil Trout',   rarity:'Uncommon',  zone:1, w:[0.8,3.8],  val:48,  fight:0.85, c:['#a8c8d8','#5d7f96','#f4d8e0'], pat:'spots'},
  {id:'pike',    name:'Reed Pike',        rarity:'Uncommon',  zone:1, w:[1.5,6.0],  val:55,  fight:1.0,  c:['#7fae6d','#3c5c38','#d8e8b8'], pat:'bars'},
  {id:'eel',     name:'Velvet Eel',       rarity:'Rare',      zone:2, w:[1.0,5.0],  val:85,  fight:1.05, c:['#8d7fc9','#463a7d','#d9d2ff'], pat:'plain', eel:true},
  {id:'sturgeon',name:'Ledger Sturgeon',  rarity:'Rare',      zone:2, w:[4.0,14.0], val:130, fight:1.3,  c:['#9aa7b4','#4c5a68','#e6edf2'], pat:'plates'},
  {id:'moonfish',name:'Moonmoth Fish',    rarity:'Rare',      zone:2, w:[0.6,2.6],  val:150, fight:0.9,  c:['#e8e4ff','#8f86d8','#ffffff'], pat:'glow'},
  {id:'marlin',  name:'Gale Marlin',      rarity:'Epic',      zone:3, w:[8.0,30.0], val:260, fight:1.65, c:['#5fb8d8','#1d5f8a','#d8f4ff'], pat:'stripe', bill:true},
  {id:'oarfish', name:'Ribbon Oarfish',   rarity:'Epic',      zone:3, w:[6.0,22.0], val:320, fight:1.45, c:['#f0b8c8','#b85a7d','#ffe8f0'], pat:'ribbon', eel:true},
  {id:'turtle',  name:'Old Coin Turtle',  rarity:'Epic',      zone:1, w:[3.0,9.0],  val:210, fight:1.15, c:['#8ab87a','#4a6b3a','#f0e0a8'], pat:'shell', turtle:true},
  {id:'levi',    name:'Aurora Leviathan', rarity:'Legendary', zone:3, w:[18.0,45.0],val:900, fight:2.1,  c:['#7ef0c8','#1d7d8a','#eafff6'], pat:'glow'},
  {id:'boot',    name:'Soggy Boot',       rarity:'Junk',      zone:0, w:[0.4,0.9],  val:1,   fight:0.2,  c:['#8a6b4a','#5c4630','#c8a878'], pat:'boot'},
];
export const RARITY_COLOR = {Common:'#bfe3d8',Uncommon:'#8fe08a',Rare:'#6ec8ff',Epic:'#d89aff',Legendary:'#ffd75e',Junk:'#b8a88f'};
export const BAITS = [
  {id:'crumb', name:'Crumb',      desc:'shallows bite fast',      zoneBias:-1, bite:0.75, rare:0.8,  col:'#e8d8a8'},
  {id:'worm',  name:'Dusk Worm',  desc:'honest all-rounder',      zoneBias:0,  bite:1.0,  rare:1.0,  col:'#e08a9a'},
  {id:'lure',  name:'Glass Lure', desc:'rare fish notice it',     zoneBias:1,  bite:1.15, rare:1.7,  col:'#7ef0e0'},
  {id:'feast', name:'Star Feast', desc:'legendaries dream of it', zoneBias:2,  bite:1.35, rare:2.6,  col:'#ffd75e'},
];
export const UPGRADES = [
  {id:'rod',  name:'Rod',      icon:'🎣', tiers:['Willow Wand','Cedar Cast','Carbon Arc','Tideglass Rod','Aurora Rod'],    desc:'wider green tension zone'},
  {id:'line', name:'Line',     icon:'🧵', tiers:['Twine','Braided Hemp','Silkline','Moonwire','Leviathan Cable'],           desc:'tension drains slower, fewer snaps'},
  {id:'lure', name:'Lure Box', icon:'✨', tiers:['Pocket Tin','Painted Lures','Glass Minnows','Glow Tackle','Star Tackle'], desc:'faster bites, rarer fish'},
  {id:'boat', name:'Boat',     icon:'⛵', tiers:['Dock Only','Rowboat','Sail Skiff','Lantern Cutter','Dawn Galleon'],      desc:'cast farther, longer days'},
];
export const UPGRADE_COST = [0, 60, 160, 380, 850];
export const WEATHERS = [
  {id:'calm',   name:'Glass Calm',  bite:1.0,  rare:1.0},
  {id:'breeze', name:'Salt Breeze', bite:0.9,  rare:1.15},
  {id:'golden', name:'Golden Hour', bite:0.8,  rare:1.6},
  {id:'rain',   name:'Soft Rain',   bite:0.85, rare:1.3},
];
export const QUEST_POOL = [
  {id:'catch5',  text:'Land 5 fish today',        goal:5,   reward:40,  metric:'catches'},
  {id:'earn200', text:'Ledger 200 coins of fish', goal:200, reward:60,  metric:'earned'},
  {id:'rare2',   text:'Land 2 Rare-or-better',    goal:2,   reward:90,  metric:'rare'},
  {id:'heavy8',  text:'Land a fish over 8 kg',    goal:8,   reward:80,  metric:'heaviest'},
  {id:'combo3',  text:'Reach a ×3 catch streak',  goal:3,   reward:70,  metric:'bestStreak'},
  {id:'deep2',   text:'Land 2 fish from the deep',goal:2,   reward:75,  metric:'deep'},
  {id:'perfect', text:'Hook 2 perfect bites',     goal:2,   reward:65,  metric:'perfects'},
];
export const ZONES = ['Shallows','Reedbed','Deepwater','The Abyss'];
export const ANGLER_QUIPS = [
  'The ledger never lies. The fish do.',
  'Cast far, reel gentle, write it down.',
  'Dawn fish, dusk coins.',
  'Every splash is a line in the book.',
];
