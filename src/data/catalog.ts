import {
  CustomerOrder,
  DistanceTier,
  FishGrade,
  FishId,
  FishSpecies,
  GameState,
  GradeInfo,
  Inventory,
  MarketPrices,
  PackingGear,
  PackingGearId,
  RiskBreakdown,
  ShippingTier,
  ShippingTierId,
} from '../types';

export const TANK_CARE_COSTS = {
  refillOxygen: 20,
  changeWater: 35,
};

export const ORDERS_PER_DAY = 3;

export const FISH_SPECIES: FishSpecies[] = [
  {
    id: 'guppy',
    name: 'ปลาหางนกยูงฟูลเรด',
    englishName: 'Full Red Guppy',
    image: '/src/assets/images/fish_guppy_fullred_1798196345390.jpg',
    description: 'เลี้ยงง่าย สีแดงสด ขายคล่อง เหมาะสำหรับมือใหม่เริ่มปั้นทุน',
    baseCost: 55,
    baseSellPrice: 120,
    fragility: 1,
    fragilityRiskBase: 14,
    accentHex: '#e11d48',
    careTip: 'แข็งแรง ทนน้ำได้ดี แต่ระยะไกลควรใส่ถุงหายใจ',
  },
  {
    id: 'betta',
    name: 'ปลากัดฮาล์ฟมูน',
    englishName: 'Halfmoon Betta',
    image: '/src/assets/images/fish_betta_halfmoon_1798196343795.jpg',
    description: 'ครีบหางบานสวยสะดุดตา เป็นที่ต้องการสูงในกลุ่มนักสะสม',
    baseCost: 95,
    baseSellPrice: 200,
    fragility: 2,
    fragilityRiskBase: 20,
    accentHex: '#2563eb',
    careTip: 'หางบอบบาง ควรแปะ Fragile และแยกถุงกันกระแทก',
  },
  {
    id: 'angelfish',
    name: 'ปลาเทวดาแพลทินัม',
    englishName: 'Platinum Angelfish',
    image: '/src/assets/images/fish_angelfish_platinum_1798196346005.jpg',
    description: 'ทรงสามเหลี่ยมสง่างาม เกล็ดขาวมุก นิยมเลี้ยงในตู้ไม้น้ำ',
    baseCost: 130,
    baseSellPrice: 265,
    fragility: 3,
    fragilityRiskBase: 26,
    accentHex: '#0284c7',
    careTip: 'ไวต่อคุณภาพน้ำ ควรเปลี่ยนน้ำสม่ำเสมอและเติมออกซิเจน',
  },
  {
    id: 'goldfish',
    name: 'ปลาทองรันชู',
    englishName: 'Ranchu Goldfish',
    image: '/src/assets/images/fish_goldfish_ranchu_1798196344815.jpg',
    description: 'ตัวกลมปุ๊กปิ๊ก ลายส้มขาวน่ารัก ต้องใช้ออกซิเจนมากระหว่างทาง',
    baseCost: 165,
    baseSellPrice: 330,
    fragility: 4,
    fragilityRiskBase: 32,
    accentHex: '#ea580c',
    careTip: 'ใช้ออกซิเจนสูงมาก แนะนำถุงหายใจ + เม็ดออกซิเจน',
  },
  {
    id: 'koi',
    name: 'ปลาคาร์ปโคฮากุ',
    englishName: 'Kohaku Koi',
    image: '/src/assets/images/fish_koi_kohaku_1798196345452.jpg',
    description: 'ปลามงคลเกรดพรีเมียม กำไรต่อบิลสูง แต่เปราะบางและต้องแพ็กดีที่สุด',
    baseCost: 240,
    baseSellPrice: 480,
    fragility: 5,
    fragilityRiskBase: 38,
    accentHex: '#dc2626',
    careTip: 'มูลค่าสูง ควรใช้กล่องโฟม + ส่งด่วนพิเศษเสมอ',
  },
];

export const FISH_MAP: Record<FishId, FishSpecies> = FISH_SPECIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FishId, FishSpecies>,
);

export const GRADES: GradeInfo[] = [
  {
    id: 'B',
    label: 'เกรด B · มาตรฐาน',
    shortLabel: 'เกรด B',
    costMultiplier: 1.0,
    priceMultiplier: 1.0,
    fragilityBonus: 0,
    textColorClass: 'text-slate-700',
  },
  {
    id: 'A',
    label: 'เกรด A · คัดพิเศษ',
    shortLabel: 'เกรด A',
    costMultiplier: 1.35,
    priceMultiplier: 1.4,
    fragilityBonus: 4,
    textColorClass: 'text-sky-700',
  },
  {
    id: 'S',
    label: 'เกรด S · ประกวด',
    shortLabel: 'เกรด S',
    costMultiplier: 1.85,
    priceMultiplier: 2.0,
    fragilityBonus: 8,
    textColorClass: 'text-amber-700',
  },
];

export const GRADE_MAP: Record<FishGrade, GradeInfo> = GRADES.reduce(
  (acc, g) => {
    acc[g.id] = g;
    return acc;
  },
  {} as Record<FishGrade, GradeInfo>,
);

export const PACKING_GEARS: PackingGear[] = [
  {
    id: 'breathing_bag',
    name: 'ถุงหายใจ',
    shortNote: 'แลกเปลี่ยนอากาศ ลดเครียด',
    cost: 15,
    riskReduction: 10,
  },
  {
    id: 'foam_box',
    name: 'กล่องโฟม',
    shortNote: 'กันกระแทกและคุมอุณหภูมิ',
    cost: 35,
    riskReduction: 16,
  },
  {
    id: 'oxygen_tablet',
    name: 'ออกซิเจนเสริม',
    shortNote: 'เหมาะกับทางไกลและปลาใหญ่',
    cost: 20,
    riskReduction: 11,
  },
  {
    id: 'fragile_sticker',
    name: 'สติ๊กเกอร์ Fragile',
    shortNote: 'เตือนขนส่งให้จับอย่างระวัง',
    cost: 10,
    riskReduction: 6,
  },
];

export const PACKING_MAP: Record<PackingGearId, PackingGear> =
  PACKING_GEARS.reduce(
    (acc, p) => {
      acc[p.id] = p;
      return acc;
    },
    {} as Record<PackingGearId, PackingGear>,
  );

export const SHIPPING_TIERS: ShippingTier[] = [
  {
    id: 'economy',
    name: 'ประหยัด',
    eta: '3–4 วัน',
    cost: 35,
    riskDelta: 12,
    shortNote: 'ค่าส่งถูกที่สุด แต่ใช้เวลานาน',
  },
  {
    id: 'standard',
    name: 'มาตรฐาน',
    eta: '2 วัน',
    cost: 65,
    riskDelta: 0,
    shortNote: 'สมดุลทั้งราคาและความปลอดภัย',
  },
  {
    id: 'express',
    name: 'ด่วนพิเศษ',
    eta: '1 วัน',
    cost: 115,
    riskDelta: -16,
    shortNote: 'ถึงไว ลดความเสี่ยงปลาเครียดมาก',
  },
];

export const SHIPPING_MAP: Record<ShippingTierId, ShippingTier> =
  SHIPPING_TIERS.reduce(
    (acc, s) => {
      acc[s.id] = s;
      return acc;
    },
    {} as Record<ShippingTierId, ShippingTier>,
  );

export const DISTANCE_INFO: Record<
  DistanceTier,
  { label: string; shortLabel: string; riskBonus: number; priceBonus: number; provinces: string[] }
> = {
  near: {
    label: 'ใกล้ (ในพื้นที่)',
    shortLabel: 'ระยะใกล้',
    riskBonus: 4,
    priceBonus: 0,
    provinces: ['กรุงเทพฯ', 'นนทบุรี', 'สมุทรปราการ', 'ปทุมธานี', 'นครปฐม'],
  },
  mid: {
    label: 'ปานกลาง (ต่างจังหวัด)',
    shortLabel: 'ระยะกลาง',
    riskBonus: 14,
    priceBonus: 25,
    provinces: ['ชลบุรี', 'อยุธยา', 'ขอนแก่น', 'นครราชสีมา', 'ระยอง'],
  },
  far: {
    label: 'ไกล (ข้ามภาค)',
    shortLabel: 'ระยะไกล',
    riskBonus: 26,
    priceBonus: 60,
    provinces: ['เชียงใหม่', 'เชียงราย', 'ภูเก็ต', 'หาดใหญ่', 'อุบลราชธานี'],
  },
};

const CUSTOMER_NAMES = [
  'คุณต้นน้ำ',
  'น้องมินต์',
  'พี่ก้อง',
  'คุณแพรวา',
  'น้องภูมิ',
  'พี่เจ',
  'คุณอาย',
  'คุณบีม',
  'น้องปัน',
  'พี่ตั้ม',
  'คุณฟ้า',
  'น้องนนท์',
];

const CUSTOMER_NOTES: Record<DistanceTier, string[]> = {
  near: [
    'อยู่ไม่ไกล แพ็กเรียบร้อยส่งมาได้เลยครับ',
    'ซื้อไปลงตู้ใหม่ที่บ้าน รออยู่นะคะ',
    'ขอปลาร่าเริง สีสวยตรงปกครับ',
  ],
  mid: [
    'ส่งต่างจังหวัด ฝากดูแลออกซิเจนให้ทีนะครับ',
    'ชอบร้านนี้ รีวิวดี ฝากแพ็กแน่นๆ นะคะ',
    'เปิดคาเฟ่ อยากได้ปลาสวยๆ ลงตู้หน้าร้านครับ',
  ],
  far: [
    'อยู่ไกลหน่อย ฝากใส่กล่องโฟมกันกระแทกด้วยนะครับ',
    'ปลาเกรดสวย รอรับถึงบ้านอย่างปลอดภัยนะคะ',
    'ส่งข้ามภาค แนะนำขนส่งไวๆ จะดีมากเลยครับ',
  ],
};

export function getUnitBuyCost(fishId: FishId, grade: FishGrade): number {
  const fish = FISH_MAP[fishId];
  const g = GRADE_MAP[grade];
  return Math.round((fish.baseCost * g.costMultiplier) / 5) * 5;
}

export function getMarketUnitPrice(
  fishId: FishId,
  grade: FishGrade,
  market: MarketPrices,
): number {
  const fish = FISH_MAP[fishId];
  const g = GRADE_MAP[grade];
  const mult = market[fishId]?.multiplier ?? 1;
  return Math.round((fish.baseSellPrice * g.priceMultiplier * mult) / 5) * 5;
}

export function getTotalStockCount(inventory: Inventory): number {
  let total = 0;
  for (const fish of FISH_SPECIES) {
    total += inventory[fish.id].B + inventory[fish.id].A + inventory[fish.id].S;
  }
  return total;
}

export function getSpeciesStockCount(
  inventory: Inventory,
  fishId: FishId,
): number {
  const s = inventory[fishId];
  return s.B + s.A + s.S;
}

export function generateMarketPrices(previous?: MarketPrices): MarketPrices {
  const next = {} as MarketPrices;
  for (const fish of FISH_SPECIES) {
    const raw = 0.86 + Math.random() * 0.42; // 0.86 to 1.28
    const multiplier = Math.round(raw * 100) / 100;
    const prevMult = previous?.[fish.id]?.multiplier ?? 1;
    let trend: 'up' | 'down' | 'flat' = 'flat';
    if (multiplier - prevMult > 0.03) trend = 'up';
    else if (prevMult - multiplier > 0.03) trend = 'down';

    let demandLabel = 'ราคาปกติ';
    if (multiplier >= 1.15) demandLabel = 'ต้องการสูงมาก';
    else if (multiplier >= 1.05) demandLabel = 'กำลังมาแรง';
    else if (multiplier <= 0.92) demandLabel = 'ตลาดซบเซา';

    next[fish.id] = { multiplier, trend, demandLabel };
  }
  return next;
}

export function createCustomerOrder(
  orderNumber: number,
  market: MarketPrices,
  day: number,
): CustomerOrder {
  // Slightly weight towards hardy fish early on
  const fishPool: FishId[] =
    day <= 2
      ? ['guppy', 'guppy', 'betta', 'betta', 'angelfish', 'goldfish', 'koi']
      : ['guppy', 'betta', 'angelfish', 'goldfish', 'koi'];
  const fishId = fishPool[Math.floor(Math.random() * fishPool.length)];

  const gradeRoll = Math.random();
  let requiredGrade: FishGrade = 'B';
  if (gradeRoll > 0.82) requiredGrade = 'S';
  else if (gradeRoll > 0.45) requiredGrade = 'A';

  const distRoll = Math.random();
  let distance: DistanceTier = 'near';
  if (distRoll > 0.68) distance = 'far';
  else if (distRoll > 0.32) distance = 'mid';

  const quantity =
    fishId === 'guppy'
      ? Math.random() > 0.45
        ? 2
        : 1
      : fishId === 'koi'
        ? 1
        : Math.random() > 0.72
          ? 2
          : 1;

  const distInfo = DISTANCE_INFO[distance];
  const province =
    distInfo.provinces[Math.floor(Math.random() * distInfo.provinces.length)];
  const customerName =
    CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)];
  const notePool = CUSTOMER_NOTES[distance];
  const customerNote = notePool[Math.floor(Math.random() * notePool.length)];

  const marketUnit = getMarketUnitPrice(fishId, requiredGrade, market);
  // Slight customer offer variation + distance shipping compensation
  const offerNoise = 1.0 + Math.random() * 0.14;
  const unitOfferPrice = Math.round((marketUnit * offerNoise) / 5) * 5;
  const totalOfferPrice = unitOfferPrice * quantity + distInfo.priceBonus;

  return {
    id: `ord-${orderNumber}-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    orderNumber,
    customerName,
    province,
    distance,
    fishId,
    requiredGrade,
    quantity,
    unitOfferPrice,
    totalOfferPrice,
    customerNote,
    createdAt: Date.now(),
    demandMultiplier: market[fishId]?.multiplier ?? 1,
  };
}

export function calculateRisk(params: {
  fishId: FishId;
  grade: FishGrade;
  distance: DistanceTier;
  packingIds: PackingGearId[];
  shippingTier: ShippingTierId;
  oxygen: number;
  waterQuality: number;
  quantity: number;
}): RiskBreakdown {
  const fish = FISH_MAP[params.fishId];
  const gradeInfo = GRADE_MAP[params.grade];
  const distInfo = DISTANCE_INFO[params.distance];
  const shipping = SHIPPING_MAP[params.shippingTier];

  const factors: Array<{ label: string; delta: number }> = [];

  let risk = fish.fragilityRiskBase;
  factors.push({
    label: `ความเปราะบาง${fish.name}`,
    delta: fish.fragilityRiskBase,
  });

  if (gradeInfo.fragilityBonus > 0) {
    risk += gradeInfo.fragilityBonus;
    factors.push({
      label: `ปลา${gradeInfo.shortLabel}`,
      delta: gradeInfo.fragilityBonus,
    });
  }

  risk += distInfo.riskBonus;
  factors.push({
    label: distInfo.shortLabel,
    delta: distInfo.riskBonus,
  });

  if (params.quantity > 1) {
    const qtyRisk = (params.quantity - 1) * 5;
    risk += qtyRisk;
    factors.push({
      label: `จำนวน ${params.quantity} ตัว`,
      delta: qtyRisk,
    });
  }

  if (params.oxygen < 70) {
    const oxPenalty = Math.round((70 - params.oxygen) * 0.35);
    if (oxPenalty > 0) {
      risk += oxPenalty;
      factors.push({
        label: `ออกซิเจนตู้ต่ำ (${Math.round(params.oxygen)}%)`,
        delta: oxPenalty,
      });
    }
  }

  if (params.waterQuality < 70) {
    const wPenalty = Math.round((70 - params.waterQuality) * 0.38);
    if (wPenalty > 0) {
      risk += wPenalty;
      factors.push({
        label: `คุณภาพน้ำต่ำ (${Math.round(params.waterQuality)}%)`,
        delta: wPenalty,
      });
    }
  }

  for (const id of params.packingIds) {
    const gear = PACKING_MAP[id];
    if (gear) {
      risk -= gear.riskReduction;
      factors.push({
        label: gear.name,
        delta: -gear.riskReduction,
      });
    }
  }

  if (shipping.riskDelta !== 0) {
    risk += shipping.riskDelta;
    factors.push({
      label: `ขนส่ง${shipping.name}`,
      delta: shipping.riskDelta,
    });
  }

  const totalRisk = Math.max(3, Math.min(85, Math.round(risk)));

  let level: RiskBreakdown['level'] = 'low';
  let levelLabel = 'ปลอดภัยดี';
  if (totalRisk >= 35) {
    level = 'high';
    levelLabel = 'เสี่ยงสูง';
  } else if (totalRisk >= 18) {
    level = 'medium';
    levelLabel = 'เสี่ยงปานกลาง';
  }

  return {
    totalRisk,
    level,
    levelLabel,
    factors,
  };
}

export function getInitialInventory(): Inventory {
  return {
    guppy: { B: 3, A: 2, S: 0 },
    betta: { B: 2, A: 1, S: 1 },
    angelfish: { B: 2, A: 1, S: 0 },
    goldfish: { B: 2, A: 1, S: 0 },
    koi: { B: 1, A: 1, S: 0 },
  };
}

export function createInitialGameState(): GameState {
  const market = generateMarketPrices();
  const orders: CustomerOrder[] = [
    createCustomerOrder(1, market, 1),
    createCustomerOrder(2, market, 1),
    createCustomerOrder(3, market, 1),
  ];

  // Guarantee first order is easily fulfillable with starting stock so players win early
  orders[0] = {
    ...orders[0],
    fishId: 'guppy',
    requiredGrade: 'B',
    quantity: 1,
    distance: 'near',
    province: 'กรุงเทพฯ',
    unitOfferPrice: getMarketUnitPrice('guppy', 'B', market) + 20,
    totalOfferPrice: getMarketUnitPrice('guppy', 'B', market) + 20,
    customerNote: 'ออเดอร์แรกครับ ส่งในพื้นที่ แพ็กให้ปลอดภัยนะครับ',
  };

  return {
    shopName: 'ร้านปลาฟินน์',
    hasSeenWelcome: false,
    cash: 1500,
    rating: 4.5,
    completedOrders: 0,
    totalShipped: 0,
    day: 1,
    ordersInDay: 0,
    oxygen: 92,
    waterQuality: 90,
    inventory: getInitialInventory(),
    market,
    orders,
    ledger: [],
    nextOrderNumber: 4,
    soundEnabled: true,
  };
}

export function formatBaht(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}฿${Math.abs(Math.round(amount)).toLocaleString('th-TH')}`;
}

export function getPackingCost(ids: PackingGearId[]): number {
  return ids.reduce((sum, id) => sum + (PACKING_MAP[id]?.cost ?? 0), 0);
}
