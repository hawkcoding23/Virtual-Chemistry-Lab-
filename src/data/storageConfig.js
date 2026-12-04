// Centralized storage configuration for chemical almirah organization
// Maps chemicals to their proper storage categories based on chemical properties

export const ALMIRAH_CATEGORIES = [
  {
    id: 'acids',
    label: 'ACIDS',
    color: '#e53e3e',
    icon: '🧪',
    description: 'Inorganic and organic acids',
    hazardClass: 'Corrosive',
    compatibleWith: ['salts', 'elements-gases'],
    incompatibleWith: ['bases', 'organics', 'indicators'],
    shelves: ['Strong Mineral Acids', 'Weak Organic Acids', 'Oxidizing Acids', 'Specialty Acids'],
  },
  {
    id: 'bases',
    label: 'BASES',
    color: '#3182ce',
    icon: '🧪',
    description: 'Metal hydroxides and basic oxides',
    hazardClass: 'Corrosive',
    compatibleWith: ['salts', 'elements-gases'],
    incompatibleWith: ['acids', 'organics', 'indicators'],
    shelves: ['Strong Alkali Hydroxides', 'Weak Bases', 'Carbonates & Bicarbonates', 'Ammonia Solutions'],
  },
  {
    id: 'salts',
    label: 'SALTS',
    color: '#38a169',
    icon: '🧂',
    description: 'Neutral, acidic, and basic salts',
    hazardClass: 'General',
    compatibleWith: ['acids', 'bases', 'elements-gases', 'organics'],
    incompatibleWith: [],
    shelves: ['Chlorides', 'Sulfates', 'Nitrates', 'Carbonates & Phosphates', 'Specialty Salts'],
  },
  {
    id: 'indicators',
    label: 'INDICATORS',
    color: '#d69e2e',
    icon: '🎨',
    description: 'pH indicators and redox indicators',
    hazardClass: 'Low',
    compatibleWith: ['organics'],
    incompatibleWith: ['acids', 'bases'],
    shelves: ['pH Indicators (Solid)', 'pH Indicators (Solution)', 'Redox Indicators', 'Specialty Indicators'],
  },
  {
    id: 'organics',
    label: 'ORGANICS',
    color: '#805ad5',
    icon: '🌿',
    description: 'Organic compounds and solvents',
    hazardClass: 'Flammable/Toxic',
    compatibleWith: ['salts', 'indicators'],
    incompatibleWith: ['acids', 'bases', 'elements-gases'],
    shelves: ['Alcohols & Phenols', 'Aldehydes & Ketones', 'Carboxylic Acids & Esters', 'Hydrocarbons & Halogenated', 'Organic Reagents'],
  },
  {
    id: 'elements-gases',
    label: 'ELEMENTS & GASES',
    color: '#dd6b20',
    icon: '⚗️',
    description: 'Pure elements, metals, and gas cylinders',
    hazardClass: 'Varied',
    compatibleWith: ['acids', 'bases', 'salts'],
    incompatibleWith: ['organics'],
    shelves: ['Active Metals', 'Noble Metals', 'Non-metals', 'Compressed Gases', 'Alloys & Specialty'],
  },
];

// Apparatus storage categories (for equipment room)
export const APPARATUS_CATEGORIES = [
  {
    id: 'glassware',
    label: 'GLASSWARE',
    color: '#4a90d9',
    icon: '🧪',
    items: [
      'beaker-50ml', 'beaker-100ml', 'beaker-250ml', 'beaker-500ml', 'beaker-1000ml',
      'test-tube', 'test-tube-rack', 'boiling-tube',
      'conical-flask-50ml', 'conical-flask-100ml', 'conical-flask-250ml', 'conical-flask-500ml',
      'volumetric-flask-50ml', 'volumetric-flask-100ml', 'volumetric-flask-250ml', 'volumetric-flask-500ml', 'volumetric-flask-1000ml',
      'measuring-cylinder-10ml', 'measuring-cylinder-25ml', 'measuring-cylinder-50ml', 'measuring-cylinder-100ml', 'measuring-cylinder-250ml', 'measuring-cylinder-500ml', 'measuring-cylinder-1000ml',
      'reagent-bottle-100ml', 'reagent-bottle-250ml', 'reagent-bottle-500ml', 'reagent-bottle-1000ml',
      'dropping-bottle-30ml', 'dropping-bottle-60ml', 'dropping-bottle-125ml',
      'pipette-graduated-10ml', 'pipette-graduated-25ml', 'pipette-volumetric-10ml', 'pipette-volumetric-25ml', 'pipette-volumetric-50ml',
      'burette-25ml', 'burette-50ml',
      'funnel-50mm', 'funnel-75mm', 'funnel-100mm', 'separating-funnel-100ml', 'separating-funnel-250ml', 'separating-funnel-500ml',
      'glass-rod-200mm', 'glass-rod-300mm',
      'watch-glass-50mm', 'watch-glass-75mm', 'watch-glass-100mm',
      'evaporating-dish-60mm', 'evaporating-dish-80mm', 'evaporating-dish-100mm',
      'crucible-25ml', 'crucible-50ml', 'crucible-lid',
      'mortar-pestle-80mm', 'mortar-pestle-120mm',
      'petri-dish-90mm', 'petri-dish-100mm',
      'dropper-glass', 'dropper-plastic',
      'wash-bottle-250ml', 'wash-bottle-500ml',
    ],
  },
  {
    id: 'heating',
    label: 'HEATING EQUIPMENT',
    color: '#e53e3e',
    icon: '🔥',
    items: [
      'bunsen-burner', 'spirit-lamp',
      'tripod-stand', 'wire-gauze', 'heat-mat',
      'test-tube-holder', 'tongs-crucible', 'tongs-beaker',
      'clamp-universal', 'clamp-burette', 'clamp-test-tube',
      'retort-stand', 'retort-stand-base', 'boss-head',
      'lighter-piezo', 'lighter-flint',
    ],
  },
  {
    id: 'tools',
    label: 'LABORATORY TOOLS',
    color: '#38a169',
    icon: '🔧',
    items: [
      'tweezers-pointed', 'tweezers-blunt', 'forceps',
      'spatula-metal', 'spatula-porcelain', 'scoopula',
      'thermometer-mercury-110', 'thermometer-mercury-360', 'thermometer-digital',
      'balance-digital-200g', 'balance-digital-500g', 'balance-analytical',
      'timer-digital', 'stopwatch',
      'ph-meter', 'conductivity-meter',
    ],
  },
  {
    id: 'safety',
    label: 'SAFETY EQUIPMENT',
    color: '#dd6b20',
    icon: '🛡️',
    items: [
      'fume-hood', 'eyewash-station', 'safety-shower',
      'fire-extinguisher-abc', 'fire-extinguisher-co2', 'fire-blanket',
      'safety-goggles', 'lab-coat', 'gloves-nitrile', 'gloves-latex', 'gloves-heat',
      'face-shield', 'spill-kit-acid', 'spill-kit-base', 'spill-kit-solvent',
      'waste-container-sharps', 'waste-container-chemical', 'waste-container-bio',
    ],
  },
  {
    id: 'furniture',
    label: 'LAB FURNITURE',
    color: '#718096',
    icon: '🪑',
    items: [
      'workbench-island', 'workbench-wall', 'workbench-corner',
      'cabinet-base', 'cabinet-wall', 'cabinet-corner',
      'storage-rack-chemical', 'storage-rack-glassware',
      'drawer-unit-3', 'drawer-unit-4', 'drawer-unit-5',
      'sink-single', 'sink-double', 'tap-single', 'tap-double', 'tap-eyewash',
      'stool-lab', 'chair-lab', 'chair-office',
      'door-lab', 'window-lab', 'light-led-panel', 'light-emergency',
    ],
  },
];

// Chemical-to-almirah mapping function
export function getAlmirahForChemical(chemical) {
  if (!chemical) return 'salts';

  const name = (chemical.name || chemical.formula || '').toLowerCase();
  const formula = (chemical.formula || '').toLowerCase();
  const category = (chemical.category || '').toLowerCase();
  const tags = chemical.tags || [];

  // Check explicit category first
  if (category.includes('acid') || tags.some(t => t.toLowerCase().includes('acid'))) {
    // Check for organic acids
    if (name.includes('acetic') || name.includes('citric') || name.includes('oxalic') ||
        name.includes('formic') || name.includes('benzoic') || name.includes('lactic') ||
        name.includes('tartaric') || name.includes('succinic') || name.includes('salicylic')) {
      return 'organics';
    }
    return 'acids';
  }

  if (category.includes('base') || category.includes('alkali') ||
      tags.some(t => t.toLowerCase().includes('base') || t.toLowerCase().includes('alkali') ||
                     t.toLowerCase().includes('hydroxide') || t.toLowerCase().includes('carbonate'))) {
    return 'bases';
  }

  if (category.includes('indicator') || tags.some(t => t.toLowerCase().includes('indicator'))) {
    return 'indicators';
  }

  if (category.includes('organic') || tags.some(t => t.toLowerCase().includes('organic') ||
                                                   t.toLowerCase().includes('solvent') ||
                                                   t.toLowerCase().includes('alcohol') ||
                                                   t.toLowerCase().includes('ether') ||
                                                   t.toLowerCase().includes('ester'))) {
    return 'organics';
  }

  if (category.includes('element') || category.includes('gas') || category.includes('metal') ||
      tags.some(t => t.toLowerCase().includes('element') || t.toLowerCase().includes('gas') ||
                     t.toLowerCase().includes('metal') || t.toLowerCase().includes('alloy'))) {
    return 'elements-gases';
  }

  // Formula-based detection
  // Strong acids
  if (formula.match(/^h(cl|br|i|f|no3|2so4|clo4|clo3|2cro4|2cr2o7|3po4)/i)) {
    return 'acids';
  }

  // Bases - hydroxides, oxides of metals, carbonates, ammonia
  if (formula.match(/^(na|k|ca|mg|ba|sr|nh4)oh/i) ||
      formula.match(/^(na|k|ca|mg|ba|sr)2(o|co3)/i) ||
      formula.match(/^nh3$/i) || formula.match(/^nh4oh/i)) {
    return 'bases';
  }

  // Salts - most common ionic compounds
  if (formula.match(/^(na|k|nh4|ca|mg|ba|sr|fe|cu|zn|ag|pb|al)(cl|br|i|no3|2so4|3po4|2co3|choo|coo|cn)/i) ||
      formula.match(/^(cu|fe|zn|ag|pb|al|ni|co|mn)(cl2|br2|i2|so4|(no3)2|(coo)2)/i)) {
    return 'salts';
  }

  // Elements and gases
  if (formula.match(/^(h2|n2|o2|cl2|f2|br2|i2|he|ne|ar|kr|xe|rn)$/i) ||
      formula.match(/^(fe|cu|zn|ag|au|pt|pd|ni|co|mn|cr|al|mg|ca|na|k|li|pb|sn|bi|sb|as|si|b|c|p|s)$/i)) {
    return 'elements-gases';
  }

  // Organic compounds (contain C-H bonds typically)
  if (formula.match(/^c\d*h\d*/i) || name.includes('organic') ||
      name.includes('ethanol') || name.includes('methanol') || name.includes('acetone') ||
      name.includes('ether') || name.includes('benzene') || name.includes('toluene') ||
      name.includes('chloroform') || name.includes('carbon tetrachloride')) {
    return 'organics';
  }

  // Default to salts for unknown ionic compounds
  return 'salts';
}

// Get shelf within almirah for a chemical
export function getShelfForChemical(chemical) {
  if (!chemical) return 0;

  const name = (chemical.name || '').toLowerCase();
  const formula = (chemical.formula || '').toLowerCase();
  const almirah = getAlmirahForChemical(chemical);

  switch (almirah) {
    case 'acids':
      if (formula.match(/^h(cl|br|i|f|no3|2so4|clo4|clo3)$/i)) return 0; // Strong mineral acids
      if (name.includes('acetic') || name.includes('citric') || name.includes('oxalic') ||
          name.includes('formic') || name.includes('benzoic') || name.includes('lactic') ||
          name.includes('tartaric') || name.includes('succinic') || name.includes('salicylic')) return 1; // Weak organic
      if (formula.match(/^h(clo4|clo3|2cr2o7|no3|2so4)$/i)) return 2; // Oxidizing acids
      return 3; // Specialty

    case 'bases':
      if (formula.match(/^(na|k|ca|ba)oh$/i)) return 0; // Strong alkali
      if (formula.match(/^(mg|fe|al|zn|cu|ni|co|mn)oh/i) || name.includes('ammonia')) return 1; // Weak bases
      if (formula.match(/^(na|k|ca|mg|ba)2co3/i) || formula.match(/^(na|k)hco3/i)) return 2; // Carbonates
      return 3; // Ammonia solutions

    case 'salts':
      if (formula.match(/cl$/i) || formula.match(/cl2$/i)) return 0; // Chlorides
      if (formula.match(/so4$/i) || formula.match(/so4$/i)) return 1; // Sulfates
      if (formula.match(/no3$/i) || formula.match(/\(no3\)2$/i)) return 2; // Nitrates
      if (formula.match(/co3$/i) || formula.match(/po4$/i)) return 3; // Carbonates/Phosphates
      return 4; // Specialty

    case 'indicators':
      if (name.includes('solid') || name.includes('powder')) return 0;
      if (name.includes('solution') || name.includes('indicator solution')) return 1;
      if (name.includes('redox') || name.includes('methylene blue') || name.includes('diphenylamine')) return 2;
      return 3; // Specialty

    case 'organics':
      if (name.includes('alcohol') || name.includes('ethanol') || name.includes('methanol') ||
          name.includes('propanol') || name.includes('butanol') || name.includes('phenol')) return 0;
      if (name.includes('aldehyde') || name.includes('ketone') || name.includes('acetone') ||
          name.includes('formalin') || name.includes('benzaldehyde')) return 1;
      if (name.includes('acid') && (name.includes('acetic') || name.includes('benzoic') ||
          name.includes('oxalic') || name.includes('citric') || name.includes('formic') ||
          name.includes('ester') || name.includes('acetate'))) return 2;
      if (name.includes('hydrocarbon') || name.includes('benzene') || name.includes('toluene') ||
          name.includes('chloroform') || name.includes('carbon tetrachloride') || name.includes('ether')) return 3;
      return 4; // Organic reagents

    case 'elements-gases':
      if (name.includes('sodium') || name.includes('potassium') || name.includes('calcium') ||
          name.includes('magnesium') || name.includes('lithium') || name.includes('aluminum')) return 0;
      if (name.includes('gold') || name.includes('silver') || name.includes('platinum') ||
          name.includes('palladium') || name.includes('copper') || name.includes('mercury')) return 1;
      if (name.includes('carbon') || name.includes('sulfur') || name.includes('phosphorus') ||
          name.includes('iodine') || name.includes('silicon') || name.includes('boron')) return 2;
      if (name.includes('gas') || name.includes('hydrogen') || name.includes('nitrogen') ||
          name.includes('oxygen') || name.includes('chlorine') || name.includes('helium')) return 3;
      return 4; // Alloys & specialty

    default:
      return 0;
  }
}

// Get apparatus category for an equipment item
export function getApparatusCategory(apparatusId) {
  for (const cat of APPARATUS_CATEGORIES) {
    if (cat.items.includes(apparatusId)) {
      return cat.id;
    }
  }
  return 'glassware'; // default
}

// Get all apparatus required for an experiment category
export const EXPERIMENT_APPARATUS_MAP = {
  'acid-base-titration': [
    'burette-50ml', 'pipette-volumetric-25ml', 'conical-flask-250ml',
    'beaker-100ml', 'beaker-250ml', 'funnel-75mm', 'clamp-burette',
    'retort-stand', 'white-tile', 'wash-bottle-250ml'
  ],
  'redox-titration': [
    'burette-50ml', 'pipette-volumetric-25ml', 'conical-flask-250ml',
    'beaker-100ml', 'beaker-250ml', 'measuring-cylinder-25ml',
    'clamp-burette', 'retort-stand', 'white-tile'
  ],
  'qualitative-analysis': [
    'test-tube', 'test-tube-rack', 'test-tube-holder', 'dropper-glass',
    'spatula-metal', 'bunsen-burner', 'tripod-stand', 'wire-gauze',
    'lighter-piezo', 'tongs-crucible', 'watch-glass-75mm'
  ],
  'salt-analysis': [
    'test-tube', 'test-tube-rack', 'test-tube-holder', 'dropper-glass',
    'spatula-metal', 'bunsen-burner', 'tripod-stand', 'wire-gauze',
    'lighter-piezo', 'tongs-crucible', 'watch-glass-75mm', 'crucible-25ml', 'crucible-lid'
  ],
  'preparation': [
    'beaker-250ml', 'beaker-500ml', 'conical-flask-250ml', 'measuring-cylinder-100ml',
    'glass-rod-200mm', 'funnel-75mm', 'filter-paper', 'wash-bottle-250ml',
    'bunsen-burner', 'tripod-stand', 'wire-gauze', 'evaporating-dish-100mm'
  ],
  'crystallization': [
    'beaker-250ml', 'beaker-500ml', 'conical-flask-250ml', 'glass-rod-200mm',
    'funnel-75mm', 'filter-paper', 'evaporating-dish-100mm', 'watch-glass-75mm',
    'bunsen-burner', 'tripod-stand', 'wire-gauze', 'wash-bottle-250ml'
  ],
  'distillation': [
    'distillation-flask', 'condenser-liebig', 'thermometer-mercury-110',
    'receiver-flask', 'clamp-universal', 'retort-stand', 'bunsen-burner',
    'tripod-stand', 'wire-gauze', 'heat-mat'
  ],
  'extraction': [
    'separating-funnel-250ml', 'conical-flask-250ml', 'beaker-100ml',
    'measuring-cylinder-50ml', 'dropper-glass', 'clamp-universal', 'retort-stand',
    'stand-ring', 'filter-paper', 'funnel-75mm'
  ],
  'chromatography': [
    'chromatography-jar', 'chromatography-paper', 'capillary-tube',
    'beaker-100ml', 'dropper-glass', 'ruler', 'pencil', 'spray-bottle'
  ],
  'electrochemistry': [
    'beaker-250ml', 'voltmeter', 'amperemeter', 'variable-resistor',
    'copper-electrode', 'zinc-electrode', 'connecting-wires', 'salt-bridge',
    'filter-paper', 'kno3-solution'
  ],
  'thermochemistry': [
    'calorimeter', 'thermometer-digital', 'beaker-100ml', 'measuring-cylinder-50ml',
    'glass-rod-200mm', 'stopwatch', 'balance-digital-200g'
  ],
  'kinetics': [
    'conical-flask-100ml', 'measuring-cylinder-25ml', 'measuring-cylinder-50ml',
    'stopwatch', 'thermometer-mercury-110', 'water-bath', 'test-tube',
    'test-tube-rack', 'burette-25ml'
  ],
  'synthesis': [
    'round-bottom-flask-100ml', 'condenser-reflux', 'thermometer-mercury-110',
    'dropping-funnel-100ml', 'separating-funnel-250ml', 'bunsen-burner',
    'tripod-stand', 'wire-gauze', 'clamp-universal', 'retort-stand',
    'receiver-flask', 'measuring-cylinder-50ml', 'dropper-glass'
  ],
};

// Apparatus display names
export const APPARATUS_DISPLAY_NAMES = {
  'beaker-50ml': 'Beaker (50 mL)',
  'beaker-100ml': 'Beaker (100 mL)',
  'beaker-250ml': 'Beaker (250 mL)',
  'beaker-500ml': 'Beaker (500 mL)',
  'beaker-1000ml': 'Beaker (1000 mL)',
  'test-tube': 'Test Tube',
  'test-tube-rack': 'Test Tube Rack',
  'boiling-tube': 'Boiling Tube',
  'conical-flask-50ml': 'Conical Flask (50 mL)',
  'conical-flask-100ml': 'Conical Flask (100 mL)',
  'conical-flask-250ml': 'Conical Flask (250 mL)',
  'conical-flask-500ml': 'Conical Flask (500 mL)',
  'volumetric-flask-50ml': 'Volumetric Flask (50 mL)',
  'volumetric-flask-100ml': 'Volumetric Flask (100 mL)',
  'volumetric-flask-250ml': 'Volumetric Flask (250 mL)',
  'volumetric-flask-500ml': 'Volumetric Flask (500 mL)',
  'volumetric-flask-1000ml': 'Volumetric Flask (1000 mL)',
  'measuring-cylinder-10ml': 'Measuring Cylinder (10 mL)',
  'measuring-cylinder-25ml': 'Measuring Cylinder (25 mL)',
  'measuring-cylinder-50ml': 'Measuring Cylinder (50 mL)',
  'measuring-cylinder-100ml': 'Measuring Cylinder (100 mL)',
  'measuring-cylinder-250ml': 'Measuring Cylinder (250 mL)',
  'measuring-cylinder-500ml': 'Measuring Cylinder (500 mL)',
  'measuring-cylinder-1000ml': 'Measuring Cylinder (1000 mL)',
  'reagent-bottle-100ml': 'Reagent Bottle (100 mL)',
  'reagent-bottle-250ml': 'Reagent Bottle (250 mL)',
  'reagent-bottle-500ml': 'Reagent Bottle (500 mL)',
  'reagent-bottle-1000ml': 'Reagent Bottle (1000 mL)',
  'dropping-bottle-30ml': 'Dropping Bottle (30 mL)',
  'dropping-bottle-60ml': 'Dropping Bottle (60 mL)',
  'dropping-bottle-125ml': 'Dropping Bottle (125 mL)',
  'pipette-graduated-10ml': 'Graduated Pipette (10 mL)',
  'pipette-graduated-25ml': 'Graduated Pipette (25 mL)',
  'pipette-volumetric-10ml': 'Volumetric Pipette (10 mL)',
  'pipette-volumetric-25ml': 'Volumetric Pipette (25 mL)',
  'pipette-volumetric-50ml': 'Volumetric Pipette (50 mL)',
  'burette-25ml': 'Burette (25 mL)',
  'burette-50ml': 'Burette (50 mL)',
  'funnel-50mm': 'Funnel (50 mm)',
  'funnel-75mm': 'Funnel (75 mm)',
  'funnel-100mm': 'Funnel (100 mm)',
  'separating-funnel-100ml': 'Separating Funnel (100 mL)',
  'separating-funnel-250ml': 'Separating Funnel (250 mL)',
  'separating-funnel-500ml': 'Separating Funnel (500 mL)',
  'glass-rod-200mm': 'Glass Rod (200 mm)',
  'glass-rod-300mm': 'Glass Rod (300 mm)',
  'watch-glass-50mm': 'Watch Glass (50 mm)',
  'watch-glass-75mm': 'Watch Glass (75 mm)',
  'watch-glass-100mm': 'Watch Glass (100 mm)',
  'evaporating-dish-60mm': 'Evaporating Dish (60 mm)',
  'evaporating-dish-80mm': 'Evaporating Dish (80 mm)',
  'evaporating-dish-100mm': 'Evaporating Dish (100 mm)',
  'crucible-25ml': 'Crucible (25 mL)',
  'crucible-50ml': 'Crucible (50 mL)',
  'crucible-lid': 'Crucible Lid',
  'mortar-pestle-80mm': 'Mortar & Pestle (80 mm)',
  'mortar-pestle-120mm': 'Mortar & Pestle (120 mm)',
  'petri-dish-90mm': 'Petri Dish (90 mm)',
  'petri-dish-100mm': 'Petri Dish (100 mm)',
  'dropper-glass': 'Glass Dropper',
  'dropper-plastic': 'Plastic Dropper',
  'wash-bottle-250ml': 'Wash Bottle (250 mL)',
  'wash-bottle-500ml': 'Wash Bottle (500 mL)',
  'bunsen-burner': 'Bunsen Burner',
  'spirit-lamp': 'Spirit Lamp',
  'tripod-stand': 'Tripod Stand',
  'wire-gauze': 'Wire Gauze',
  'heat-mat': 'Heat-resistant Mat',
  'test-tube-holder': 'Test Tube Holder',
  'tongs-crucible': 'Crucible Tongs',
  'tongs-beaker': 'Beaker Tongs',
  'clamp-universal': 'Universal Clamp',
  'clamp-burette': 'Burette Clamp',
  'clamp-test-tube': 'Test Tube Clamp',
  'retort-stand': 'Retort Stand',
  'retort-stand-base': 'Retort Stand Base',
  'boss-head': 'Boss Head',
  'lighter-piezo': 'Piezo Lighter',
  'lighter-flint': 'Flint Lighter',
  'tweezers-pointed': 'Pointed Tweezers',
  'tweezers-blunt': 'Blunt Tweezers',
  'forceps': 'Forceps',
  'spatula-metal': 'Metal Spatula',
  'spatula-porcelain': 'Porcelain Spatula',
  'scoopula': 'Scoopula',
  'thermometer-mercury-110': 'Mercury Thermometer (0-110°C)',
  'thermometer-mercury-360': 'Mercury Thermometer (0-360°C)',
  'thermometer-digital': 'Digital Thermometer',
  'balance-digital-200g': 'Digital Balance (200g)',
  'balance-digital-500g': 'Digital Balance (500g)',
  'balance-analytical': 'Analytical Balance',
  'timer-digital': 'Digital Timer',
  'stopwatch': 'Stopwatch',
  'ph-meter': 'pH Meter',
  'conductivity-meter': 'Conductivity Meter',
  'fume-hood': 'Fume Hood',
  'eyewash-station': 'Eyewash Station',
  'safety-shower': 'Safety Shower',
  'fire-extinguisher-abc': 'Fire Extinguisher (ABC)',
  'fire-extinguisher-co2': 'Fire Extinguisher (CO₂)',
  'fire-blanket': 'Fire Blanket',
  'safety-goggles': 'Safety Goggles',
  'lab-coat': 'Lab Coat',
  'gloves-nitrile': 'Nitrile Gloves',
  'gloves-latex': 'Latex Gloves',
  'gloves-heat': 'Heat-resistant Gloves',
  'face-shield': 'Face Shield',
  'spill-kit-acid': 'Acid Spill Kit',
  'spill-kit-base': 'Base Spill Kit',
  'spill-kit-solvent': 'Solvent Spill Kit',
  'waste-container-sharps': 'Sharps Waste Container',
  'waste-container-chemical': 'Chemical Waste Container',
  'waste-container-bio': 'Biological Waste Container',
  'workbench-island': 'Island Workbench',
  'workbench-wall': 'Wall Workbench',
  'workbench-corner': 'Corner Workbench',
  'cabinet-base': 'Base Cabinet',
  'cabinet-wall': 'Wall Cabinet',
  'cabinet-corner': 'Corner Cabinet',
  'storage-rack-chemical': 'Chemical Storage Rack',
  'storage-rack-glassware': 'Glassware Storage Rack',
  'drawer-unit-3': '3-Drawer Unit',
  'drawer-unit-4': '4-Drawer Unit',
  'drawer-unit-5': '5-Drawer Unit',
  'sink-single': 'Single Sink',
  'sink-double': 'Double Sink',
  'tap-single': 'Single Tap',
  'tap-double': 'Double Tap',
  'tap-eyewash': 'Eyewash Tap',
  'stool-lab': 'Lab Stool',
  'chair-lab': 'Lab Chair',
  'chair-office': 'Office Chair',
  'door-lab': 'Lab Door',
  'window-lab': 'Lab Window',
  'light-led-panel': 'LED Panel Light',
  'light-emergency': 'Emergency Light',
  'white-tile': 'White Tile',
  'filter-paper': 'Filter Paper',
  'distillation-flask': 'Distillation Flask',
  'condenser-liebig': 'Liebig Condenser',
  'receiver-flask': 'Receiver Flask',
  'stand-ring': 'Ring Stand',
  'chromatography-jar': 'Chromatography Jar',
  'chromatography-paper': 'Chromatography Paper',
  'capillary-tube': 'Capillary Tube',
  'spray-bottle': 'Spray Bottle',
  'ruler': 'Ruler',
  'pencil': 'Pencil',
  'voltmeter': 'Voltmeter',
  'amperemeter': 'Ammeter',
  'variable-resistor': 'Variable Resistor',
  'copper-electrode': 'Copper Electrode',
  'zinc-electrode': 'Zinc Electrode',
  'connecting-wires': 'Connecting Wires',
  'salt-bridge': 'Salt Bridge',
  'kno3-solution': 'KNO₃ Solution',
  'calorimeter': 'Calorimeter',
  'water-bath': 'Water Bath',
  'round-bottom-flask-100ml': 'Round Bottom Flask (100 mL)',
  'condenser-reflux': 'Reflux Condenser',
  'dropping-funnel-100ml': 'Dropping Funnel (100 mL)',
};