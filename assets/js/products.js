/* ==========================================================================
   LUMIÈRE - Mock Product Database
   ========================================================================== */

// Helper to generate elegant modern SVG images dynamically so we don't rely on flaky external links
// This creates luxury-styled minimalist silhouettes with matching color palettes
function createProductSVG(bg, stroke, text, shapeType) {
  let shapeHTML = '';
  if (shapeType === 'lamp') {
    shapeHTML = `<path d="M100 130 L100 70 A25 25 0 0 1 150 70 L150 130 Z M80 130 L170 130 L170 140 L80 140 Z M125 140 L125 170 M95 170 L155 170" stroke="${stroke}" stroke-width="4" fill="none" />`;
  } else if (shapeType === 'candle') {
    shapeHTML = `<rect x="90" y="80" width="70" height="90" rx="10" stroke="${stroke}" stroke-width="4" fill="none" />
                 <path d="M125 80 L125 65" stroke="${stroke}" stroke-width="4" />
                 <path d="M125 60 C120 50 130 40 125 30 C120 40 130 50 125 60 Z" fill="${stroke}" />`;
  } else if (shapeType === 'headphones') {
    shapeHTML = `<path d="M70 120 A60 60 0 0 1 180 120" stroke="${stroke}" stroke-width="6" fill="none" />
                 <rect x="55" y="110" width="25" height="40" rx="8" fill="${stroke}" />
                 <rect x="170" y="110" width="25" height="40" rx="8" fill="${stroke}" />
                 <path d="M68 120 L68 150 M182 120 L182 150" stroke="${stroke}" stroke-width="2" />`;
  } else if (shapeType === 'carafe') {
    shapeHTML = `<path d="M110 50 L140 50 L150 90 L160 170 L90 170 L100 90 Z" stroke="${stroke}" stroke-width="4" fill="none" />
                 <rect x="175" y="120" width="30" height="50" rx="5" stroke="${stroke}" stroke-width="3" fill="none" />`;
  } else if (shapeType === 'clock') {
    shapeHTML = `<circle cx="125" cy="120" r="50" stroke="${stroke}" stroke-width="4" fill="none" />
                 <line x1="125" y1="120" x2="125" y2="90" stroke="${stroke}" stroke-width="4" stroke-linecap="round" />
                 <line x1="125" y1="120" x2="150" y2="135" stroke="${stroke}" stroke-width="3" stroke-linecap="round" />
                 <circle cx="125" cy="120" r="4" fill="${stroke}" />`;
  } else if (shapeType === 'blanket') {
    shapeHTML = `<rect x="70" y="70" width="110" height="90" rx="4" stroke="${stroke}" stroke-width="3" fill="none" />
                 <line x1="90" y1="70" x2="90" y2="160" stroke="${stroke}" stroke-width="2" />
                 <line x1="110" y1="70" x2="110" y2="160" stroke="${stroke}" stroke-width="2" />
                 <line x1="130" y1="70" x2="130" y2="160" stroke="${stroke}" stroke-width="2" />
                 <line x1="150" y1="70" x2="150" y2="160" stroke="${stroke}" stroke-width="2" />`;
  } else if (shapeType === 'chair') {
    shapeHTML = `<path d="M90 70 L160 70 L160 120 L90 120 Z M90 120 L160 120 L160 130 L90 130 Z M100 130 L90 175 M150 130 L160 175 M125 130 L125 170 M105 175 L145 175" stroke="${stroke}" stroke-width="4" fill="none" stroke-linejoin="round" />`;
  } else if (shapeType === 'charger') {
    shapeHTML = `<rect x="60" y="90" width="130" height="60" rx="8" stroke="${stroke}" stroke-width="4" fill="none" />
                 <circle cx="100" cy="120" r="15" stroke="${stroke}" stroke-width="2" fill="none" />
                 <circle cx="155" cy="120" r="10" stroke="${stroke}" stroke-width="2" fill="none" />
                 <line x1="100" y1="110" x2="100" y2="130" stroke="${stroke}" stroke-width="2" />
                 <line x1="90" y1="120" x2="110" y2="120" stroke="${stroke}" stroke-width="2" />`;
  } else if (shapeType === 'diffuser') {
    shapeHTML = `<path d="M100 160 L150 160 L135 90 C130 75 120 75 115 90 Z" stroke="${stroke}" stroke-width="4" fill="none" />
                 <path d="M125 70 C120 60 130 50 125 40 C120 50 130 60 125 70 Z M125 40 C123 35 127 30 125 25" stroke="${stroke}" stroke-width="1.5" fill="none" opacity="0.6" />`;
  } else {
    shapeHTML = `<rect x="80" y="80" width="90" height="90" rx="8" stroke="${stroke}" stroke-width="4" fill="none" />`;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 250">
      <rect width="250" height="250" fill="${bg}" />
      <g transform="translate(0, 0)">
        ${shapeHTML}
      </g>
      <text x="125" y="220" font-family="'Inter', sans-serif" font-size="9" fill="${stroke}" font-weight="600" letter-spacing="1.5" text-anchor="middle">${text.toUpperCase()}</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const PRODUCTS = [
  {
    id: 1,
    title: "Aether Smart Lamp",
    subtitle: "Minimalist ambiance desk lamp with gesture control",
    category: "lighting",
    categoryLabel: "Lamps & Lighting",
    rating: 4.8,
    reviewsCount: 34,
    price: 18500,
    salePrice: 14900,
    badge: "sale",
    badgeLabel: "Sale -20%",
    inventory: "In Stock",
    colors: ["#b8975a", "#111111", "#e8e8e8"],
    colorNames: ["Champagne Gold", "Charcoal Black", "Pure Alabaster"],
    description: "An elegant sculptural light source engineered for modern working and living environments. The Aether Smart Lamp responds to intuitive hand movements to cycle brightness and temperature, blending organic ergonomics with intelligent smart home integration.",
    specifications: {
      "Dimensions": "42cm H x 15cm W x 15cm D",
      "Material": "Anodized Aerospace Aluminum, Handblown Opal Glass",
      "Light Source": "Dynamic Dimmable LED (2700K - 6500K)",
      "Smart Connect": "Apple HomeKit, Google Home, Amazon Alexa",
      "Weight": "1.8 kg",
      "Power": "12W USB-C Input"
    },
    images: [
      createProductSVG("#faf9f6", "#b8975a", "Aether Lamp Gold", "lamp"),
      createProductSVG("#111111", "#ffffff", "Aether Lamp Dark", "lamp"),
      createProductSVG("#ffffff", "#111111", "Aether Lamp Alabaster", "lamp")
    ]
  },
  {
    id: 2,
    title: "Iris Scented Candle Duo",
    subtitle: "Soy-wax aromatherapy vessels in artisan stoneware",
    category: "wellness",
    categoryLabel: "Home Wellness",
    rating: 4.9,
    reviewsCount: 56,
    price: 6500,
    salePrice: null,
    badge: "new",
    badgeLabel: "New Arrival",
    inventory: "In Stock",
    colors: ["#c5a880", "#7a9e7e"],
    colorNames: ["Sandalwood Amber", "Sage & Fig"],
    description: "Curated scents hand-poured into textured ceramic vessels designed for reuse. The Iris Duo combines heavy notes of warm cedarwood, black amber, and herbal sage to ground your home environment and promote peaceful focus.",
    specifications: {
      "Wax Weight": "2 x 220g (7.8 oz)",
      "Burn Time": "50 Hours per vessel",
      "Wax Type": "100% Biodegradable Soy Wax",
      "Wick Type": "FSC-Certified Organic Wood Wick",
      "Vessel Material": "Hand-thrown Speckled Stoneware",
      "Origin": "Hand-poured in Denmark"
    },
    images: [
      createProductSVG("#faf9f6", "#c5a880", "Amber Stoneware", "candle"),
      createProductSVG("#f7f4eb", "#7a9e7e", "Sage Stoneware", "candle")
    ]
  },
  {
    id: 3,
    title: "Haptic Designer Headphones",
    subtitle: "Over-ear active noise canceling headphones",
    category: "tech",
    categoryLabel: "Personal Tech",
    rating: 4.7,
    reviewsCount: 112,
    price: 38000,
    salePrice: 32000,
    badge: "hot",
    badgeLabel: "Best Seller",
    inventory: "Low Stock",
    colors: ["#b8975a", "#111111"],
    colorNames: ["Champagne Gold", "Obsidian Black"],
    description: "Immersive audio paired with sculptural luxury. Crafted with lambskin ear cushions, memory foam cores, and CNC-milled aluminum armatures, these headphones deliver precision-tuned acoustic profiles alongside state-of-the-art hybrid ANC.",
    specifications: {
      "Driver Size": "40mm Custom Electro-dynamic Neodymium Drivers",
      "Battery Life": "Up to 35 Hours (ANC On)",
      "Bluetooth": "Bluetooth 5.2 (aptX Adaptive, AAC)",
      "Cushion Material": "Premium Italian Lambskin Leather",
      "Frequency Range": "20Hz - 22,000Hz",
      "Charger": "Fast Charge USB-C (5 mins = 4 hours)"
    },
    images: [
      createProductSVG("#faf9f6", "#b8975a", "Haptic Gold", "headphones"),
      createProductSVG("#111111", "#b8975a", "Haptic Obsidian", "headphones")
    ]
  },
  {
    id: 4,
    title: "Opal Glass Carafe Set",
    subtitle: "Minimalist water carafe with dual drinking tumblers",
    category: "decor",
    categoryLabel: "Decor & Dining",
    rating: 4.6,
    reviewsCount: 28,
    price: 9500,
    salePrice: null,
    badge: null,
    badgeLabel: "",
    inventory: "In Stock",
    colors: ["#e8e8e8"],
    colorNames: ["Clear Frosted Glass"],
    description: "A functional sculpture for your guest room or bedside table. Mouthblown by master glassblowers in Poland, the clean cylindrical design nests a dual glass tumbler setup atop the carafe neck, creating a beautiful desktop monolith.",
    specifications: {
      "Carafe Capacity": "1.2 Liters (40 oz)",
      "Tumbler Capacity": "2 x 300ml (10 oz)",
      "Glass Type": "Lead-Free Borosilicate Glass",
      "Thermal Range": "-20°C to 150°C",
      "Dishwasher Safe": "Yes, Top Rack Recommended",
      "Includes": "1 Carafe, 2 Tumbler Glasses"
    },
    images: [
      createProductSVG("#ffffff", "#555555", "Opal Carafe Set", "carafe")
    ]
  },
  {
    id: 5,
    title: "Chronos Desk Clock",
    subtitle: "Solid brushed brass sweep-movement analog clock",
    category: "decor",
    categoryLabel: "Decor & Dining",
    rating: 4.9,
    reviewsCount: 19,
    price: 14500,
    salePrice: 12500,
    badge: "sale",
    badgeLabel: "Sale",
    inventory: "In Stock",
    colors: ["#b8975a"],
    colorNames: ["Brushed Brass"],
    description: "Honoring traditional weight and metallic purity. The Chronos Desk Clock is carved from a solid block of marine-grade brass, showcasing a brushed radial face and custom champagne hands powered by a silent Swiss quartz mechanism.",
    specifications: {
      "Diameter": "12cm Base x 12.5cm Height",
      "Case Material": "Brushed Solid Marine Brass",
      "Movement": "Swiss Silent Sweep Quartz Movement",
      "Battery Type": "1 x AA Battery (Included)",
      "Glass": "Anti-reflective Sapphire Crystal Glass Face",
      "Weight": "1.2 kg"
    },
    images: [
      createProductSVG("#faf9f6", "#b8975a", "Chronos Brass", "clock")
    ]
  },
  {
    id: 6,
    title: "Tessera Merino Wool Blanket",
    subtitle: "Premium woven merino throw with geometric fringes",
    category: "decor",
    categoryLabel: "Decor & Dining",
    rating: 4.8,
    reviewsCount: 42,
    price: 22000,
    salePrice: null,
    badge: "new",
    badgeLabel: "New Style",
    inventory: "In Stock",
    colors: ["#c5a880", "#111111"],
    colorNames: ["Oatmeal Heather", "Slate Charcoal"],
    description: "Spun from hyper-soft, ethically sourced organic merino wool. This heavy throw blanket features a double-faced jacquard check design, framing minimalist visual patterns with hand-knotted fringe edges for premium weight and softness.",
    specifications: {
      "Dimensions": "140cm x 200cm (55\" x 79\")",
      "Material": "100% Extrafine Organic Merino Wool",
      "Weave Style": "Double-Faced Jacquard",
      "Fringes": "10cm Hand-tied fringe accents",
      "Dry Clean Only": "Yes, highly recommended",
      "Weight": "950g GSM Luxury Weight"
    },
    images: [
      createProductSVG("#faf9f6", "#c5a880", "Oatmeal Blanket", "blanket"),
      createProductSVG("#111111", "#ffffff", "Charcoal Blanket", "blanket")
    ]
  },
  {
    id: 7,
    title: "Mono Ergonomic Desk Chair",
    subtitle: "Sculptural task chair with responsive posture support",
    category: "furniture",
    categoryLabel: "Furniture & Styling",
    rating: 4.5,
    reviewsCount: 14,
    price: 78000,
    salePrice: 69000,
    badge: "hot",
    badgeLabel: "High Demand",
    inventory: "Out of Stock",
    colors: ["#111111", "#e8e8e8"],
    colorNames: ["Carbon Graphite", "Mineral White"],
    description: "Redefining workspace aesthetics and health. The Mono task chair features a single continuous flex spine and intelligent elastomeric mesh suspension that dynamically adapts to your weight distribution and posture for complete comfort.",
    specifications: {
      "Spine Frame": "Cast Recycled Aluminum",
      "Suspension": "Hyper-breathable Elastomeric Mesh",
      "Adjustability": "Gas-lift Height, Tilt Tension, Lumbar Depth",
      "Weight Capacity": "Up to 135 kg (300 lbs)",
      "Castors": "Soft PU Castors for Hardwood and Carpet Floors",
      "Warranty": "5-Year Limited Structural Warranty"
    },
    images: [
      createProductSVG("#111111", "#ffffff", "Mono Graphite", "chair"),
      createProductSVG("#ffffff", "#111111", "Mono Mineral", "chair")
    ]
  },
  {
    id: 8,
    title: "Zenith Wireless Charge Tray",
    subtitle: "Multi-device wireless charging tray in full-grain leather",
    category: "tech",
    categoryLabel: "Personal Tech",
    rating: 4.7,
    reviewsCount: 37,
    price: 16500,
    salePrice: null,
    badge: null,
    badgeLabel: "",
    inventory: "In Stock",
    colors: ["#c5a880", "#111111"],
    colorNames: ["Tuscan Tan", "Midnight Black"],
    description: "An organized charging station disguised as a high-end leather accessory valet. Handcrafted from vegetable-tanned Italian leather, the Zenith Charger powers up to three devices concurrently with dedicated internal smart coil circuits.",
    specifications: {
      "Qi Charging Coils": "3 Independent 10W Coils (30W Total Output)",
      "Tray Material": "Vegetable-tanned Full-Grain Tuscan Leather",
      "Core structure": "Precision-weighted Solid Zinc Base",
      "Compatibility": "Apple iPhone, AirPods, Qi-enabled Android devices",
      "Power Connection": "USB-C input (requires 30W adapter, included)",
      "LED Indicator": "Subtle under-mount ambient glow status indicator"
    },
    images: [
      createProductSVG("#f7f4eb", "#c5a880", "Zenith Tan Tray", "charger"),
      createProductSVG("#111111", "#ffffff", "Zenith Obsidian", "charger")
    ]
  },
  {
    id: 9,
    title: "Aura Ultrasonic Diffuser",
    subtitle: "Matte ceramic aromatherapy mist humidifier",
    category: "wellness",
    categoryLabel: "Home Wellness",
    rating: 4.8,
    reviewsCount: 48,
    price: 11000,
    salePrice: 8900,
    badge: "sale",
    badgeLabel: "Sale -20%",
    inventory: "In Stock",
    colors: ["#e8e8e8", "#c5a880"],
    colorNames: ["Basalt Stone White", "Terracotta Clay"],
    description: "Purify and scent your air in style. Aura transforms water and essential oil blends into a dry cool mist via high-frequency sonic vibration. Wrapped in a heavy double-fired stoneware sleeve, it doubles as an atmospheric sculpture.",
    specifications: {
      "Water Capacity": "120 ml",
      "Mist Run Time": "3-Hour Continuous / 6-Hour Intermittent",
      "Sleeve Material": "Handcrafted Heavy Matte Ceramic",
      "Acoustics": "Whisper-quiet Ultrasonic Tech (<15dB)",
      "Lighting": "Warm under-glow LED nightlight (independent)",
      "Auto-Shutoff": "Automatic low-water safety cutoff"
    },
    images: [
      createProductSVG("#ffffff", "#555555", "Aura Stone White", "diffuser"),
      createProductSVG("#f7f4eb", "#c5a880", "Aura Terracotta", "diffuser")
    ]
  },
  {
    id: 10,
    title: "Mesa Travertine Bookends",
    subtitle: "Geometric sculptural book support blocks",
    category: "decor",
    categoryLabel: "Decor & Dining",
    rating: 4.9,
    reviewsCount: 15,
    price: 12500,
    salePrice: null,
    badge: "new",
    badgeLabel: "Designer Pick",
    inventory: "In Stock",
    colors: ["#faf9f6"],
    colorNames: ["Porous Travertine Cream"],
    description: "Embodying raw masonry and timeless geometries. Carved directly from Italian travertine limestone quarry block, these bookends display natural porous textures and warm earth tones, bringing weight and architectural context to your bookshelves.",
    specifications: {
      "Dimensions": "2 x (16cm H x 8cm W x 8cm D)",
      "Material": "Solid Natural Italian Travertine Limestone",
      "Finish": "Honed Matte, Natural Porosity Preserved",
      "Weight": "4.2 kg (Combined Pair Weight)",
      "Friction Pads": "Hypoallergenic rubberized base pads prevent slipping",
      "Variant": "Includes 1 Arch block and 1 Pyramid block"
    },
    images: [
      createProductSVG("#faf9f6", "#b8975a", "Mesa Travertine", "decor")
    ]
  },
  {
    id: 11,
    title: "Lumen Pendant Light",
    subtitle: "Hanging ceiling fixture in hand-turned bronze",
    category: "lighting",
    categoryLabel: "Lamps & Lighting",
    rating: 4.6,
    reviewsCount: 22,
    price: 34500,
    salePrice: null,
    badge: null,
    badgeLabel: "",
    inventory: "In Stock",
    colors: ["#b8975a"],
    colorNames: ["Oil-Rubbed Bronze"],
    description: "A focal centerpiece radiating warmth. Hang the Lumen singly or in multiples over dining counters or entry corridors. It balances heavy, hand-turned metallic sockets with clear sandblasted fluted glass shades for diffused, glare-free light.",
    specifications: {
      "Shade Dimensions": "28cm Diameter x 32cm Height",
      "Cable Length": "2.5m Adjustable Braided Silk Cord",
      "Socket Material": "Solid Cast Bronze, Hand-rubbed Finish",
      "Glass Style": "Sandblasted Fluted Borosilicate Glass",
      "Fitting": "Standard E27, Max 40W (Includes retro LED filament bulb)",
      "Ceiling Canopy": "Matching 12cm Bronze Ceiling Plate"
    },
    images: [
      createProductSVG("#f7f4eb", "#b8975a", "Lumen Pendant", "lamp")
    ]
  },
  {
    id: 12,
    title: "Solis Smart Thermostat",
    subtitle: "Circular glass climate control interface hub",
    category: "tech",
    categoryLabel: "Personal Tech",
    rating: 4.8,
    reviewsCount: 45,
    price: 24500,
    salePrice: 19900,
    badge: "sale",
    badgeLabel: "Sale -18%",
    inventory: "Low Stock",
    colors: ["#111111", "#ffffff"],
    colorNames: ["Piano Black Glass", "Opaque Frost White"],
    description: "Intelligent indoor climate tuning wrapped in elegance. Featuring a full-bleed OLED touchscreen inside a rotating hand-polished metal ring, the Solis learns your thermal schedules and optimizes home efficiency autonomously.",
    specifications: {
      "Display": "2.4-inch Full-color Circular Active OLED (320x320)",
      "Connectivity": "Wi-Fi 802.11b/g/n (2.4GHz), Bluetooth LE",
      "Sensors": "Temperature, Humidity, Ambient Light, Proximity Radar",
      "Compatibility": "Fits 95% of 24V HVAC Systems (C-wire required)",
      "Software Control": "iOS/Android Dedicated App, HomeKit/Alexa API Integration",
      "Ring Material": "High-Grade CNC Brushed Stainless Steel"
    },
    images: [
      createProductSVG("#111111", "#ffffff", "Solis Black Glass", "clock"),
      createProductSVG("#ffffff", "#111111", "Solis Frost White", "clock")
    ]
  }
];

// Helper functions for ease of use across pages
const ProductDB = {
  getAll: () => PRODUCTS,
  getById: (id) => PRODUCTS.find(p => p.id === parseInt(id)),
  getByCategory: (cat) => cat === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === cat),
  search: (query) => {
    if (!query) return [];
    const q = query.toLowerCase();
    return PRODUCTS.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.subtitle.toLowerCase().includes(q) || 
      p.categoryLabel.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  },
  getCategories: () => {
    const categories = [
      { id: 'all', name: 'All Products', count: PRODUCTS.length },
      { id: 'lighting', name: 'Lamps & Lighting', count: PRODUCTS.filter(p => p.category === 'lighting').length },
      { id: 'wellness', name: 'Home Wellness', count: PRODUCTS.filter(p => p.category === 'wellness').length },
      { id: 'tech', name: 'Personal Tech', count: PRODUCTS.filter(p => p.category === 'tech').length },
      { id: 'decor', name: 'Decor & Dining', count: PRODUCTS.filter(p => p.category === 'decor').length },
      { id: 'furniture', name: 'Furniture & Styling', count: PRODUCTS.filter(p => p.category === 'furniture').length }
    ];
    return categories;
  }
};
