/* ─────────────────────────────────────────────
   data.js — BananAI v3 — Banana variety info
   ───────────────────────────────────────────── */

'use strict';

const BANANA_DATA = {
  saba: {
    display:  'Saba',
    local:    'Cardaba Banana',
    emoji:    '🍌',
    desc:     'Saba is the go-to cooking banana in the Philippines. Starchy and firm, it\'s perfect for banana cue, turon, and nilupak. Its angular ridges and compact shape make it instantly recognizable. Saba has a higher starch content than sweet dessert varieties — it\'s best cooked rather than eaten raw.',
    nutrition: { calories: '122', carbs: '31g', potassium: '499mg', fiber: '2.6g', sugar: '12g', vitC: '8.7mg' },
    cookTips: 'Best cooked. Excellent for banana cue (skewered, fried in caramelized sugar), turon (spring roll), ginanggang (grilled), saba con hielo, and nilupak (mashed with butter and sugar). Can also be boiled in soups (sinabawang saging) for savory dishes.',
    tags: ['Cooking Banana', 'Starchy', 'Frying', 'Boiling', 'Native']
  },
  lakatan: {
    display:  'Lakatan',
    local:    'Sweet Fragrant Banana',
    emoji:    '⭐',
    desc:     'Lakatan is the gold standard dessert banana in the Philippines — sweet, deeply fragrant, and vibrant orange-yellow inside. Filipinos love it fresh or as a snack. It has a thicker skin than Latundan and a stronger, richer flavor. The orange flesh distinguishes it from all other Philippine varieties.',
    nutrition: { calories: '105', carbs: '27g', potassium: '422mg', fiber: '3.1g', sugar: '14g', vitC: '10.3mg' },
    cookTips: 'Best eaten fresh at peak ripeness when the skin is fully yellow with brown speckles. Excellent in banana splits, smoothies, and banana bread. Its rich flavor survives baking well. Avoid refrigerating — store at room temperature until ripe.',
    tags: ['Dessert', 'Fresh Eating', 'Sweet', 'Fragrant', 'Orange Flesh']
  },
  latundan: {
    display:  'Latundan',
    local:    'Apple / Silk Banana',
    emoji:    '🍋',
    desc:     'Latundan (locally called "Tundan") has thin, delicate skin and a soft, creamy, mildly tangy flesh. Often called the "apple banana" for its slight tartness when not fully ripe. It\'s smaller and more delicate than Lakatan, with a smoother, paler yellow skin and a subtler fragrance.',
    nutrition: { calories: '89', carbs: '23g', potassium: '358mg', fiber: '2.6g', sugar: '12g', vitC: '9.1mg' },
    cookTips: 'Best eaten fresh when the skin is yellow and just beginning to show small brown dots. Its thin skin means it bruises easily — handle gently. Great for baby food due to its soft texture. Makes excellent banana ice cream and smoothies.',
    tags: ['Dessert', 'Thin Skin', 'Mild', 'Tangy', 'Delicate']
  },
  red_banana: {
    display:  'Red Banana',
    local:    'Morado / Red Dacca',
    emoji:    '❤️',
    desc:     'Red Banana stands out with its stunning maroon-purple peel. The flesh is denser and sweeter than Cavendish, with subtle hints of raspberry and a rich beta-carotene content. The red pigment contains powerful antioxidants. It\'s ripe when the skin softens and develops a slightly wrinkled appearance.',
    nutrition: { calories: '110', carbs: '28g', potassium: '400mg', fiber: '3.5g', sugar: '15g', vitC: '11.2mg' },
    cookTips: 'Best eaten fresh when fully ripe — the skin should be deep red-purple and slightly soft. High beta-carotene makes it nutritionally superior for eye health. Can be used in baking where the raspberry-like flavor adds complexity. Pairs beautifully with coconut milk and cacao.',
    tags: ['Antioxidant-Rich', 'Sweet', 'Beta-Carotene', 'Dessert', 'Rare']
  },
  pisang_raja: {
    display:  'Pisang Raja',
    local:    'King Banana / Banana Raja',
    emoji:    '👑',
    desc:     'Pisang Raja — "King Banana" — has thick golden skin and an intensely sweet, rich flesh. Prized across Southeast Asia, it\'s excellent eaten fresh or grilled in traditional desserts. The name means "King" in Malay/Tagalog, reflecting its superior sweetness and prestige. The flesh is cream-colored and very smooth.',
    nutrition: { calories: '116', carbs: '30g', potassium: '430mg', fiber: '2.8g', sugar: '18g', vitC: '7.8mg' },
    cookTips: 'Can be eaten fresh or grilled. For traditional goreng pisang raja (banana fritters), use slightly underripe fruit for better texture. Excellent grilled whole in its skin over charcoal until the skin turns black — the flesh caramelizes naturally. Its high sugar content makes it ideal for banana jam.',
    tags: ['King Banana', 'Southeast Asian', 'Sweet', 'Grilling', 'Premium']
  },
};

// Confidence threshold — below this = "No Banana Detected"
const CONFIDENCE_THRESHOLD = 0.55;

// Build guide cards
(function buildGuide() {
  const row = document.getElementById('guideRow');
  if (!row) return;
  Object.entries(BANANA_DATA).forEach(([key, info]) => {
    const card = document.createElement('div');
    card.className = 'guide-card';
    card.dataset.key = key;
    card.innerHTML = `
      <span class="gc-emoji">${info.emoji}</span>
      <span class="gc-name">${info.display}</span>
      <span class="gc-local">${info.local}</span>`;
    row.appendChild(card);
  });
})();
