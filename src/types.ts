export type FishId = 'guppy' | 'betta' | 'angelfish' | 'goldfish' | 'koi';

export type FishGrade = 'B' | 'A' | 'S';

export type DistanceTier = 'near' | 'mid' | 'far';

export type ShippingTierId = 'economy' | 'standard' | 'express';

export type PackingGearId =
  | 'breathing_bag'
  | 'foam_box'
  | 'oxygen_tablet'
  | 'fragile_sticker';

export type DeliveryOutcome = 'success' | 'stressed' | 'leak';

export type NavTab = 'orders' | 'stock' | 'ledger';

export interface FishSpecies {
  id: FishId;
  name: string;
  englishName: string;
  image: string;
  description: string;
  baseCost: number;
  baseSellPrice: number;
  fragility: number; // 1 (อึด) to 5 (เปราะบางมาก)
  fragilityRiskBase: number; // % base risk contribution
  accentHex: string;
  careTip: string;
}

export interface GradeInfo {
  id: FishGrade;
  label: string;
  shortLabel: string;
  costMultiplier: number;
  priceMultiplier: number;
  fragilityBonus: number;
  textColorClass: string;
}

export interface PackingGear {
  id: PackingGearId;
  name: string;
  shortNote: string;
  cost: number;
  riskReduction: number;
}

export interface ShippingTier {
  id: ShippingTierId;
  name: string;
  eta: string;
  cost: number;
  riskDelta: number; // positive adds risk, negative reduces risk
  shortNote: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: number;
  customerName: string;
  province: string;
  distance: DistanceTier;
  fishId: FishId;
  requiredGrade: FishGrade;
  quantity: number;
  unitOfferPrice: number;
  totalOfferPrice: number;
  customerNote: string;
  createdAt: number;
  demandMultiplier: number;
}

export interface StockByGrade {
  B: number;
  A: number;
  S: number;
}

export type Inventory = Record<FishId, StockByGrade>;

export type MarketPrices = Record<
  FishId,
  {
    multiplier: number; // e.g., 0.85 to 1.30
    trend: 'up' | 'down' | 'flat';
    demandLabel: string;
  }
>;

export interface LedgerEntry {
  id: string;
  orderNumber: number;
  day: number;
  timestamp: number;
  customerName: string;
  province: string;
  distance: DistanceTier;
  fishId: FishId;
  fishName: string;
  grade: FishGrade;
  quantity: number;
  shippingTier: ShippingTierId;
  packingIds: PackingGearId[];
  riskPercent: number;
  outcome: DeliveryOutcome;
  grossOffer: number;
  actualRevenue: number;
  fishCost: number;
  packingCost: number;
  shippingCost: number;
  penaltyCost: number;
  netProfit: number;
  ratingDelta: number;
  reviewText: string;
  tipText: string;
}

export interface RiskBreakdown {
  totalRisk: number;
  level: 'low' | 'medium' | 'high';
  levelLabel: string;
  factors: Array<{ label: string; delta: number }>;
}

export interface GameState {
  shopName: string;
  hasSeenWelcome: boolean;
  cash: number;
  rating: number;
  completedOrders: number;
  totalShipped: number;
  day: number;
  ordersInDay: number;
  oxygen: number; // 0-100
  waterQuality: number; // 0-100
  inventory: Inventory;
  market: MarketPrices;
  orders: CustomerOrder[];
  ledger: LedgerEntry[];
  nextOrderNumber: number;
  soundEnabled: boolean;
}
