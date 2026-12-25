import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Check,
  CheckCircle2,
  MapPin,
  Package,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  Wind,
  X,
} from 'lucide-react';
import {
  DISTANCE_INFO,
  FISH_MAP,
  GRADES,
  GRADE_MAP,
  PACKING_GEARS,
  SHIPPING_MAP,
  SHIPPING_TIERS,
  calculateRisk,
  formatBaht,
  getPackingCost,
  getUnitBuyCost,
} from '../data/catalog';
import {
  CustomerOrder,
  FishGrade,
  FishId,
  Inventory,
  MarketPrices,
  PackingGearId,
  ShippingTierId,
} from '../types';
import { FishAvatar } from './FishAvatar';

interface OrdersViewProps {
  orders: CustomerOrder[];
  inventory: Inventory;
  market: MarketPrices;
  cash: number;
  oxygen: number;
  waterQuality: number;
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string | null) => void;
  onRejectOrder: (orderId: string) => void;
  onRefreshOrders: () => void;
  onQuickBuyFish: (fishId: FishId, grade: FishGrade, qty: number) => void;
  onShipOrder: (payload: {
    order: CustomerOrder;
    chosenGrade: FishGrade;
    packingIds: PackingGearId[];
    shippingTier: ShippingTierId;
    riskPercent: number;
  }) => void;
}

const GEAR_ICONS: Record<PackingGearId, typeof Package> = {
  breathing_bag: ShoppingBag,
  foam_box: Box,
  oxygen_tablet: Wind,
  fragile_sticker: Tag,
};

function getFragilityLabel(level: number): string {
  if (level <= 1) return 'อึดมาก';
  if (level === 2) return 'ดูแลง่าย';
  if (level === 3) return 'ปานกลาง';
  if (level === 4) return 'เปราะบาง';
  return 'เปราะบางมาก';
}

export function OrdersView({
  orders,
  inventory,
  market,
  cash,
  oxygen,
  waterQuality,
  selectedOrderId,
  onSelectOrder,
  onRejectOrder,
  onRefreshOrders,
  onQuickBuyFish,
  onShipOrder,
}: OrdersViewProps) {
  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId],
  );

  const [chosenGrade, setChosenGrade] = useState<FishGrade>('B');
  const [selectedGear, setSelectedGear] = useState<PackingGearId[]>(['breathing_bag']);
  const [shippingTier, setShippingTier] = useState<ShippingTierId>('standard');
  const [isShipping, setIsShipping] = useState(false);

  // Sync smart defaults whenever user accepts/picks a new order
  useEffect(() => {
    if (!activeOrder) return;
    setChosenGrade(activeOrder.requiredGrade);
    if (activeOrder.distance === 'far') {
      setSelectedGear(['breathing_bag', 'foam_box']);
      setShippingTier('standard');
    } else if (activeOrder.distance === 'mid') {
      setSelectedGear(['breathing_bag']);
      setShippingTier('standard');
    } else {
      setSelectedGear(['breathing_bag']);
      setShippingTier('economy');
    }
  }, [activeOrder?.id]);

  const toggleGear = (id: PackingGearId) => {
    setSelectedGear((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Determine whether chosen grade meets required grade (B < A < S)
  const gradeRank: Record<FishGrade, number> = { B: 1, A: 2, S: 3 };

  const riskInfo = useMemo(() => {
    if (!activeOrder) return null;
    return calculateRisk({
      fishId: activeOrder.fishId,
      grade: chosenGrade,
      distance: activeOrder.distance,
      packingIds: selectedGear,
      shippingTier,
      oxygen,
      waterQuality,
      quantity: activeOrder.quantity,
    });
  }, [activeOrder, chosenGrade, selectedGear, shippingTier, oxygen, waterQuality]);

  const economics = useMemo(() => {
    if (!activeOrder) return null;
    const fishCost = getUnitBuyCost(activeOrder.fishId, chosenGrade) * activeOrder.quantity;
    const packingCost = getPackingCost(selectedGear);
    const shippingCost = SHIPPING_MAP[shippingTier].cost;
    const packAndShipCost = packingCost + shippingCost;
    const expectedRevenue = activeOrder.totalOfferPrice;
    const projectedProfit = expectedRevenue - fishCost - packingCost - shippingCost;
    return {
      fishCost,
      packingCost,
      shippingCost,
      packAndShipCost,
      expectedRevenue,
      projectedProfit,
    };
  }, [activeOrder, chosenGrade, selectedGear, shippingTier]);

  const availableStock = activeOrder
    ? inventory[activeOrder.fishId][chosenGrade]
    : 0;
  const hasEnoughStock = activeOrder ? availableStock >= activeOrder.quantity : false;
  const shortageQty = activeOrder ? Math.max(0, activeOrder.quantity - availableStock) : 0;
  const quickBuyCost = activeOrder
    ? getUnitBuyCost(activeOrder.fishId, chosenGrade) * shortageQty
    : 0;

  const canAffordShipping = economics ? cash >= economics.packAndShipCost : false;
  const canSend = Boolean(
    activeOrder && hasEnoughStock && canAffordShipping && riskInfo && !isShipping,
  );

  const handleConfirmShip = () => {
    if (!activeOrder || !riskInfo || !canSend) return;
    setIsShipping(true);
    setTimeout(() => {
      onShipOrder({
        order: activeOrder,
        chosenGrade,
        packingIds: selectedGear,
        shippingTier,
        riskPercent: riskInfo.totalRisk,
      });
      setIsShipping(false);
    }, 650);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left column: Incoming Customer Orders */}
      <div className="lg:col-span-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#0b2e42]">
              ออเดอร์ลูกค้า ({orders.length})
            </h2>
            <p className="text-xs text-[#4a6b7c]">
              กด “รับออเดอร์” เพื่อแพ็กส่ง หรือปฏิเสธเพื่อรับรายใหม่
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshOrders}
            className="min-h-[44px] px-3 rounded-xl border border-sky-200 bg-white hover:bg-sky-50 active:scale-[0.97] text-sky-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            สุ่มใหม่
          </button>
        </div>

        <div className="space-y-3">
          {orders.map((order) => {
            const fish = FISH_MAP[order.fishId];
            const dist = DISTANCE_INFO[order.distance];
            const grade = GRADE_MAP[order.requiredGrade];
            const stockCount = inventory[order.fishId][order.requiredGrade];
            const marketTrend = market[order.fishId];
            const isSelected = activeOrder?.id === order.id;
            const inStock = stockCount >= order.quantity;

            return (
              <article
                key={order.id}
                className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                  isSelected
                    ? 'border-sky-500 ring-2 ring-sky-200 shadow-md shadow-sky-900/5'
                    : 'border-sky-200/80 hover:border-sky-300 shadow-xs'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start gap-3.5">
                    <FishAvatar
                      fishId={order.fishId}
                      swim={isSelected}
                      className="w-16 h-16 rounded-2xl ring-1 ring-sky-100"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-[#4a6b7c] truncate">
                            #{order.orderNumber} · {order.customerName}
                          </p>
                          <h3 className="font-bold text-[#0b2e42] text-base leading-snug truncate">
                            {fish.name} × {order.quantity}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-emerald-700 text-base tabular-nums">
                            {formatBaht(order.totalOfferPrice)}
                          </p>
                          {marketTrend?.trend === 'up' && (
                            <p className="text-[11px] text-emerald-600 font-medium">
                              ราคาดี
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4a6b7c]">
                        <span className={`font-semibold ${grade.textColorClass}`}>
                          {grade.shortLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-sky-600" />
                          {order.province} ({dist.shortLabel})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={inStock ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>
                          ในตู้ {stockCount} ตัว
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-[#4a6b7c] leading-relaxed">
                        “{order.customerNote}”
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectOrder(order.id)}
                      className={`flex-1 min-h-[44px] px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-sky-700 text-white'
                          : 'bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-4 h-4" />
                          กำลังแพ็กบิลนี้
                        </>
                      ) : (
                        <>
                          <Package className="w-4 h-4" />
                          รับออเดอร์
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectOrder(order.id)}
                      aria-label={`ปฏิเสธออเดอร์ของ ${order.customerName}`}
                      className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.97] text-[#4a6b7c] text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <X className="w-4 h-4" />
                      ปฏิเสธ
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Right column: Safe Packing & Shipping Workbench */}
      <div className="lg:col-span-7">
        {!activeOrder || !riskInfo || !economics ? (
          <div className="bg-white rounded-2xl border border-sky-200/80 border-dashed p-8 sm:p-10 text-center flex flex-col items-center justify-center min-h-[320px]">
            <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-[#0b2e42]">
              เลือกออเดอร์ทางซ้ายเพื่อเริ่มแพ็กปลา
            </h3>
            <p className="mt-1.5 text-sm text-[#4a6b7c] max-w-sm leading-relaxed">
              ระบบจะคำนวณความเสี่ยงจากความเปราะบางของปลา ระยะทาง และอุปกรณ์แพ็กให้เห็นแบบเรียลไทม์ก่อนกดส่ง
            </p>
            {orders[0] && (
              <button
                type="button"
                onClick={() => onSelectOrder(orders[0].id)}
                className="mt-5 min-h-[44px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                เริ่มแพ็กบิล #{orders[0].orderNumber} เลย
              </button>
            )}
          </div>
        ) : (
          <section
            aria-label="โต๊ะแพ็กและจัดส่งปลา"
            className="bg-white rounded-2xl border border-sky-200/80 shadow-sm shadow-sky-900/5 overflow-hidden animate-pop-in"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 bg-[#f4fafd] border-b border-sky-100 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <FishAvatar
                  fishId={activeOrder.fishId}
                  swim
                  className="w-16 h-16 rounded-2xl ring-2 ring-white shadow-sm"
                />
                <div className="min-w-0">
                  <p className="text-xs text-[#4a6b7c]">
                    โต๊ะแพ็กบิล #{activeOrder.orderNumber} · {activeOrder.customerName} ({activeOrder.province})
                  </p>
                  <h2 className="text-lg font-bold text-[#0b2e42] truncate">
                    {FISH_MAP[activeOrder.fishId].name} × {activeOrder.quantity}
                  </h2>
                  <p className="text-xs text-[#4a6b7c] mt-0.5">
                    ความเปราะบาง: {getFragilityLabel(FISH_MAP[activeOrder.fishId].fragility)} · ระยะ: {DISTANCE_INFO[activeOrder.distance].label}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectOrder(null)}
                aria-label="ปิดโต๊ะแพ็ก"
                className="w-10 h-10 rounded-xl hover:bg-sky-100 text-[#4a6b7c] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-5">
              {/* Step 1: Select Fish Grade from Stock */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2.5">
                  <h3 className="text-sm font-bold text-[#0b2e42]">
                    1. เลือกเกรดปลาจากตู้ (ลูกค้าขอ {GRADE_MAP[activeOrder.requiredGrade].shortLabel} ขึ้นไป)
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {GRADES.map((g) => {
                    const meetsReq =
                      gradeRank[g.id] >= gradeRank[activeOrder.requiredGrade];
                    const qty = inventory[activeOrder.fishId][g.id];
                    const isActive = chosenGrade === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        disabled={!meetsReq}
                        onClick={() => setChosenGrade(g.id)}
                        className={`min-h-[56px] p-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          isActive
                            ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                            : 'border-sky-200/80 bg-white hover:bg-sky-50/50'
                        }`}
                      >
                        <p className={`text-sm font-bold ${g.textColorClass}`}>
                          {g.shortLabel}
                        </p>
                        <p className="text-[11px] text-[#4a6b7c] tabular-nums mt-0.5">
                          {meetsReq ? `คงเหลือ ${qty} ตัว` : 'ต่ำกว่าเกณฑ์'}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {!hasEnoughStock && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5">
                    <p className="text-xs text-rose-800 font-medium">
                      ปลาเกรด {chosenGrade} ไม่พอ (ขาด {shortageQty} ตัว)
                    </p>
                    <button
                      type="button"
                      disabled={cash < quickBuyCost}
                      onClick={() =>
                        onQuickBuyFish(
                          activeOrder.fishId,
                          chosenGrade,
                          shortageQty,
                        )
                      }
                      className="min-h-[38px] px-3 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-45 text-white text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
                    >
                      ซื้อด่วน +{shortageQty} ตัว ({formatBaht(quickBuyCost)})
                    </button>
                  </div>
                )}
              </div>

              {/* Step 2: Packing Gear toggles */}
              <div>
                <h3 className="text-sm font-bold text-[#0b2e42] mb-2.5">
                  2. เลือกอุปกรณ์แพ็กกันกระแทก
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PACKING_GEARS.map((gear) => {
                    const Icon = GEAR_ICONS[gear.id];
                    const checked = selectedGear.includes(gear.id);
                    return (
                      <button
                        key={gear.id}
                        type="button"
                        onClick={() => toggleGear(gear.id)}
                        className={`min-h-[60px] p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer active:scale-[0.99] ${
                          checked
                            ? 'border-sky-600 bg-sky-50/90 ring-1 ring-sky-500'
                            : 'border-sky-200/80 bg-white hover:bg-[#f4fafd]'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-sky-600 text-white'
                              : 'bg-sky-50 text-sky-700'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-semibold text-sm text-[#0b2e42] truncate">
                              {gear.name}
                            </span>
                            <span className="text-xs font-bold text-sky-700 tabular-nums shrink-0">
                              +{formatBaht(gear.cost)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#4a6b7c] mt-0.5 truncate">
                            {gear.shortNote} · ลดเสี่ยง {gear.riskReduction}%
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Shipping Tier */}
              <div>
                <h3 className="text-sm font-bold text-[#0b2e42] mb-2.5">
                  3. เลือกระดับขนส่ง
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SHIPPING_TIERS.map((tier) => {
                    const active = shippingTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setShippingTier(tier.id)}
                        className={`min-h-[68px] p-3 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.99] ${
                          active
                            ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                            : 'border-sky-200/80 bg-white hover:bg-[#f4fafd]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-sm text-[#0b2e42] inline-flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5 text-sky-600" />
                            {tier.name}
                          </span>
                          <span className="text-xs font-bold text-sky-700 tabular-nums">
                            {formatBaht(tier.cost)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#4a6b7c] mt-1">
                          {tier.eta} ·{' '}
                          <span
                            className={
                              tier.riskDelta < 0
                                ? 'text-emerald-700 font-semibold'
                                : tier.riskDelta > 0
                                  ? 'text-rose-700 font-semibold'
                                  : 'text-[#4a6b7c]'
                            }
                          >
                            {tier.riskDelta < 0
                              ? `ลดเสี่ยง ${Math.abs(tier.riskDelta)}%`
                              : tier.riskDelta > 0
                                ? `เพิ่มเสี่ยง +${tier.riskDelta}%`
                                : 'เสี่ยงปกติ'}
                          </span>
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Risk Meter + Profit Preview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-sky-100">
                {/* Risk Gauge */}
                <div className="rounded-2xl bg-[#f4fafd] p-4 border border-sky-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0b2e42] inline-flex items-center gap-1.5">
                      {riskInfo.level === 'low' ? (
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      ) : riskInfo.level === 'medium' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-rose-600" />
                      )}
                      ความเสี่ยงก่อนจัดส่ง
                    </span>
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        riskInfo.level === 'low'
                          ? 'text-emerald-700'
                          : riskInfo.level === 'medium'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {riskInfo.totalRisk}% · {riskInfo.levelLabel}
                    </span>
                  </div>
                  <div className="mt-2 h-3 rounded-full bg-sky-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        riskInfo.level === 'low'
                          ? 'bg-emerald-500'
                          : riskInfo.level === 'medium'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      }`}
                      style={{ width: `${riskInfo.totalRisk}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-[#4a6b7c]">
                    {riskInfo.factors.map((f, idx) => (
                      <span key={idx} className="tabular-nums">
                        {f.label}{' '}
                        <span
                          className={
                            f.delta < 0 ? 'text-emerald-700 font-semibold' : 'text-rose-700'
                          }
                        >
                          {f.delta > 0 ? `+${f.delta}%` : `${f.delta}%`}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Profit Estimate */}
                <div className="rounded-2xl bg-[#f4fafd] p-4 border border-sky-100 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between text-[#0b2e42]">
                    <span>ราคาขายที่ลูกค้าจ่าย</span>
                    <span className="font-semibold">
                      {formatBaht(economics.expectedRevenue)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#4a6b7c]">
                    <span>ต้นทุนปลา ({chosenGrade} × {activeOrder.quantity})</span>
                    <span>-{formatBaht(economics.fishCost)}</span>
                  </div>
                  <div className="flex justify-between text-[#4a6b7c]">
                    <span>ค่าแพ็ก + ค่าส่ง (จ่ายทันที)</span>
                    <span>-{formatBaht(economics.packAndShipCost)}</span>
                  </div>
                  <div className="pt-2 mt-1 border-t border-sky-200 flex items-baseline justify-between">
                    <span className="font-bold text-[#0b2e42] text-sm">
                      คาดว่าได้กำไรสุทธิ
                    </span>
                    <span
                      className={`text-lg font-bold ${
                        economics.projectedProfit >= 0
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {economics.projectedProfit >= 0
                        ? `+${formatBaht(economics.projectedProfit)}`
                        : formatBaht(economics.projectedProfit)}
                    </span>
                  </div>
                </div>
              </div>

              {!canAffordShipping && (
                <p className="text-xs text-rose-700 font-medium text-center">
                  เงินสดไม่พอจ่ายค่าแพ็กและค่าส่ง ({formatBaht(economics.packAndShipCost)}) ลองลดอุปกรณ์แพ็กหรือเลือกส่งแบบประหยัด
                </p>
              )}

              {/* Primary CTA */}
              <button
                type="button"
                disabled={!canSend}
                onClick={handleConfirmShip}
                className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed active:scale-[0.99] text-white font-bold text-base flex items-center justify-center gap-2.5 shadow-md shadow-sky-600/20 transition-all cursor-pointer whitespace-nowrap"
              >
                {isShipping ? (
                  <>
                    <Package className="w-5 h-5 animate-parcel" />
                    กำลังแพ็กและส่งปลาให้ขนส่ง...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    แพ็กและจัดส่งเลย (จ่ายค่าส่ง {formatBaht(economics.packAndShipCost)})
                  </>
                )}
              </button>

              {chosenGrade !== activeOrder.requiredGrade && (
                <p className="text-[11px] text-sky-700 flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  ส่งเกรดสูงกว่าที่ลูกค้าขอ ช่วยเพิ่มความประทับใจและโบนัสรีวิวร้าน!
                </p>
              )}
              {hasEnoughStock && canAffordShipping && riskInfo.level === 'low' && (
                <p className="text-[11px] text-emerald-700 flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  แพ็กพร้อมมาก โอกาสจัดส่งสำเร็จสูง!
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
