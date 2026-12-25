import { useEffect, useState } from 'react';
import {
  BarChart3,
  Fish,
  Package,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AquariumTankBar } from './components/AquariumTankBar';
import { DeliveryResultModal } from './components/DeliveryResultModal';
import { LedgerView } from './components/LedgerView';
import { OrdersView } from './components/OrdersView';
import { StockView } from './components/StockView';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  FISH_MAP,
  ORDERS_PER_DAY,
  SHIPPING_MAP,
  TANK_CARE_COSTS,
  createCustomerOrder,
  createInitialGameState,
  formatBaht,
  generateMarketPrices,
  getPackingCost,
  getTotalStockCount,
  getUnitBuyCost,
} from './data/catalog';
import {
  CustomerOrder,
  FishGrade,
  FishId,
  GameState,
  LedgerEntry,
  NavTab,
  PackingGearId,
  ShippingTierId,
} from './types';
import {
  playAcceptOrderSound,
  playBubbleSound,
  playLeakSound,
  playRestockSound,
  playSuccessSound,
  playTapSound,
  playWarningSound,
} from './utils/sound';
import { clearGameState, loadGameState, saveGameState } from './utils/storage';

const SUCCESS_REVIEWS = [
  'ปลาถึงบ้านแข็งแรงมาก ว่ายร่าเริงเลยครับ จะกลับมาอุดหนุนอีก!',
  'แพ็กดีสุดๆ น้ำใสสะอาด ไม่มีรั่วซึมเลยค่ะ ประทับใจมาก',
  'สีสวยตรงปก ครีบไม่ช้ำ ขอบคุณทางร้านที่ดูแลอย่างดีนะครับ',
];

const STRESSED_REVIEWS = [
  'ปลาถึงแล้วยังอยู่ดีแต่ดูซึมๆ นิดหน่อย ทางร้านช่วยลดราคาให้ ขอบคุณค่ะ',
  'เดินทางนานไปหน่อย ปลาดูเครียดครับ รอบหน้าขอแพ็กแน่นขึ้นนะ',
];

const LEAK_REVIEWS = [
  'เสียดายมาก ถุงรั่วระหว่างขนส่ง น้ำหายไปเยอะเลย ต้องขอเคลมนะครับ',
  'กล่องโดนกระแทกจนถุงซึม รอบหน้าแนะนำกล่องโฟมกับส่งด่วนพิเศษค่ะ',
];

const NAV_ITEMS: Array<{ id: NavTab; label: string; shortLabel: string; icon: typeof Package }> = [
  { id: 'orders', label: 'ขายและแพ็ก', shortLabel: 'ขาย/แพ็ก', icon: Package },
  { id: 'stock', label: 'สต็อกตู้ปลา', shortLabel: 'สต็อก', icon: Fish },
  { id: 'ledger', label: 'ตลาดและบัญชี', shortLabel: 'สรุปยอด', icon: BarChart3 },
];

export default function App() {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [activeTab, setActiveTab] = useState<NavTab>('orders');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<LedgerEntry | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    saveGameState(state);
  }, [state]);

  const showToast = (text: string) => {
    const id = Date.now();
    setToast({ id, text });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2600);
  };

  const totalStock = getTotalStockCount(state.inventory);
  const isStuck = state.cash < 55 && totalStock === 0;

  const handleStartShop = (shopName: string) => {
    playAcceptOrderSound(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      shopName,
      hasSeenWelcome: true,
    }));
    if (state.orders[0]) {
      setSelectedOrderId(state.orders[0].id);
    }
  };

  const handleToggleSound = () => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleTabChange = (tab: NavTab) => {
    playTapSound(state.soundEnabled);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOrder = (orderId: string | null) => {
    if (orderId) {
      playAcceptOrderSound(state.soundEnabled);
    } else {
      playTapSound(state.soundEnabled);
    }
    setSelectedOrderId(orderId);
  };

  const handleRejectOrder = (orderId: string) => {
    playTapSound(state.soundEnabled);
    setState((prev) => {
      const replacement = createCustomerOrder(
        prev.nextOrderNumber,
        prev.market,
        prev.day,
      );
      const updatedOrders = prev.orders.map((o) =>
        o.id === orderId ? replacement : o,
      );
      return {
        ...prev,
        orders: updatedOrders,
        nextOrderNumber: prev.nextOrderNumber + 1,
      };
    });
    if (selectedOrderId === orderId) {
      setSelectedOrderId(null);
    }
    showToast('ปฏิเสธออเดอร์แล้ว มีลูกค้าใหม่เข้ามาแทน');
  };

  const handleRefreshOrders = () => {
    playBubbleSound(state.soundEnabled);
    setState((prev) => {
      const nextNum = prev.nextOrderNumber;
      const newOrders = [
        createCustomerOrder(nextNum, prev.market, prev.day),
        createCustomerOrder(nextNum + 1, prev.market, prev.day),
        createCustomerOrder(nextNum + 2, prev.market, prev.day),
      ];
      return {
        ...prev,
        orders: newOrders,
        nextOrderNumber: nextNum + 3,
      };
    });
    setSelectedOrderId(null);
    showToast('สุ่มออเดอร์ลูกค้ารอบใหม่แล้ว');
  };

  const handleRefillOxygen = () => {
    if (state.oxygen >= 100) return;
    if (state.cash < TANK_CARE_COSTS.refillOxygen) {
      showToast('เงินสดไม่พอเติมออกซิเจน');
      return;
    }
    playBubbleSound(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      cash: prev.cash - TANK_CARE_COSTS.refillOxygen,
      oxygen: 100,
    }));
    showToast('เติมออกซิเจนเต็ม 100% ปลาว่ายสดชื่นขึ้นแล้ว');
  };

  const handleChangeWater = () => {
    if (state.waterQuality >= 100) return;
    if (state.cash < TANK_CARE_COSTS.changeWater) {
      showToast('เงินสดไม่พอเปลี่ยนน้ำ');
      return;
    }
    playBubbleSound(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      cash: prev.cash - TANK_CARE_COSTS.changeWater,
      waterQuality: 100,
    }));
    showToast('เปลี่ยนน้ำสะอาดเต็ม 100% ช่วยลดความเสี่ยงระหว่างส่ง');
  };

  const handleBuyFish = (fishId: FishId, grade: FishGrade, qty: number) => {
    const cost = getUnitBuyCost(fishId, grade) * qty;
    if (state.cash < cost) {
      showToast('เงินสดไม่พอซื้อปลาเข้าตู้');
      return;
    }
    playRestockSound(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      cash: prev.cash - cost,
      inventory: {
        ...prev.inventory,
        [fishId]: {
          ...prev.inventory[fishId],
          [grade]: prev.inventory[fishId][grade] + qty,
        },
      },
    }));
    showToast(
      `ซื้อ${FISH_MAP[fishId].name} เกรด ${grade} เพิ่ม +${qty} ตัวแล้ว`,
    );
  };

  const handleShipOrder = (payload: {
    order: CustomerOrder;
    chosenGrade: FishGrade;
    packingIds: PackingGearId[];
    shippingTier: ShippingTierId;
    riskPercent: number;
  }) => {
    const { order, chosenGrade, packingIds, shippingTier, riskPercent } = payload;
    const fish = FISH_MAP[order.fishId];
    const fishCost = getUnitBuyCost(order.fishId, chosenGrade) * order.quantity;
    const packingCost = getPackingCost(packingIds);
    const shippingCost = SHIPPING_MAP[shippingTier].cost;
    const packAndShipCost = packingCost + shippingCost;

    // Roll delivery outcome based on computed risk %
    const roll = Math.random() * 100;
    const leakThreshold = riskPercent * 0.38;
    let outcome: LedgerEntry['outcome'] = 'success';
    if (roll < leakThreshold) {
      outcome = 'leak';
    } else if (roll < riskPercent) {
      outcome = 'stressed';
    }

    const gradeRank: Record<FishGrade, number> = { B: 1, A: 2, S: 3 };
    const upgradedGrade = gradeRank[chosenGrade] > gradeRank[order.requiredGrade];

    let actualRevenue = order.totalOfferPrice;
    let penaltyCost = 0;
    let ratingDelta = upgradedGrade ? 0.14 : 0.08;
    let reviewText =
      SUCCESS_REVIEWS[Math.floor(Math.random() * SUCCESS_REVIEWS.length)];
    let tipText = upgradedGrade
      ? 'การส่งปลาเกรดสูงกว่าที่ขอช่วยให้รีวิวพุ่งเร็วขึ้น'
      : 'คุมต้นทุนแพ็กและความเสี่ยงได้ดีมาก ทำแบบนี้ต่อไปเลย';

    if (outcome === 'stressed') {
      actualRevenue = Math.round((order.totalOfferPrice * 0.7) / 5) * 5;
      ratingDelta = -0.12;
      reviewText =
        STRESSED_REVIEWS[Math.floor(Math.random() * STRESSED_REVIEWS.length)];
      tipText =
        'ลองเพิ่มถุงหายใจ เม็ดออกซิเจน หรือดูแลน้ำในตู้ให้เกิน 75% ก่อนส่ง';
      playWarningSound(state.soundEnabled);
    } else if (outcome === 'leak') {
      actualRevenue = 0;
      penaltyCost = Math.round((order.totalOfferPrice * 0.25) / 5) * 5;
      ratingDelta = -0.35;
      reviewText =
        LEAK_REVIEWS[Math.floor(Math.random() * LEAK_REVIEWS.length)];
      tipText =
        'ออเดอร์ระยะไกลหรือปลาเปราะบางควรใส่กล่องโฟม + Fragile + ส่งด่วนพิเศษ';
      playLeakSound(state.soundEnabled);
    } else {
      playSuccessSound(state.soundEnabled);
    }

    const netProfit =
      actualRevenue - fishCost - packingCost - shippingCost - penaltyCost;

    const entry: LedgerEntry = {
      id: `led-${order.orderNumber}-${Date.now()}`,
      orderNumber: order.orderNumber,
      day: state.day,
      timestamp: Date.now(),
      customerName: order.customerName,
      province: order.province,
      distance: order.distance,
      fishId: order.fishId,
      fishName: fish.name,
      grade: chosenGrade,
      quantity: order.quantity,
      shippingTier,
      packingIds,
      riskPercent,
      outcome,
      grossOffer: order.totalOfferPrice,
      actualRevenue,
      fishCost,
      packingCost,
      shippingCost,
      penaltyCost,
      netProfit,
      ratingDelta,
      reviewText,
      tipText,
    };

    const advanceDay = state.ordersInDay + 1 >= ORDERS_PER_DAY;

    setState((prev) => {
      const nextDay = advanceDay ? prev.day + 1 : prev.day;
      const nextOrdersInDay = advanceDay ? 0 : prev.ordersInDay + 1;
      const nextMarket = advanceDay
        ? generateMarketPrices(prev.market)
        : prev.market;

      const replacement = createCustomerOrder(
        prev.nextOrderNumber,
        nextMarket,
        nextDay,
      );

      const newOrders = prev.orders.map((o) =>
        o.id === order.id ? replacement : o,
      );

      const nextRating = Math.max(
        1,
        Math.min(5, Math.round((prev.rating + ratingDelta) * 100) / 100),
      );

      const nextCash = Math.max(
        0,
        prev.cash - packAndShipCost + actualRevenue - penaltyCost,
      );

      const nextOxygen = Math.max(
        20,
        prev.oxygen - (6 + Math.floor(Math.random() * 5)),
      );
      const nextWater = Math.max(
        20,
        prev.waterQuality - (8 + Math.floor(Math.random() * 5)),
      );

      return {
        ...prev,
        cash: nextCash,
        rating: nextRating,
        completedOrders:
          outcome === 'leak' ? prev.completedOrders : prev.completedOrders + 1,
        totalShipped: prev.totalShipped + 1,
        day: nextDay,
        ordersInDay: nextOrdersInDay,
        oxygen: nextOxygen,
        waterQuality: nextWater,
        inventory: {
          ...prev.inventory,
          [order.fishId]: {
            ...prev.inventory[order.fishId],
            [chosenGrade]: Math.max(
              0,
              prev.inventory[order.fishId][chosenGrade] - order.quantity,
            ),
          },
        },
        market: nextMarket,
        orders: newOrders,
        ledger: [entry, ...prev.ledger],
        nextOrderNumber: prev.nextOrderNumber + 1,
      };
    });

    setSelectedOrderId(null);
    setLatestResult(entry);
    if (advanceDay) {
      showToast(`ขึ้นวันที่ ${state.day + 1} แล้ว ราคาตลาดอัปเดตใหม่!`);
    }
  };

  const handleNextDay = () => {
    playBubbleSound(state.soundEnabled);
    setState((prev) => {
      const nextDay = prev.day + 1;
      const nextMarket = generateMarketPrices(prev.market);
      const nextNum = prev.nextOrderNumber;
      return {
        ...prev,
        day: nextDay,
        ordersInDay: 0,
        market: nextMarket,
        orders: [
          createCustomerOrder(nextNum, nextMarket, nextDay),
          createCustomerOrder(nextNum + 1, nextMarket, nextDay),
          createCustomerOrder(nextNum + 2, nextMarket, nextDay),
        ],
        nextOrderNumber: nextNum + 3,
      };
    });
    setSelectedOrderId(null);
    showToast(`เริ่มต้นวันที่ ${state.day + 1} · อัปเดตราคาตลาดและออเดอร์ใหม่`);
  };

  const handleUpdateShopName = (shopName: string) => {
    setState((prev) => ({ ...prev, shopName }));
    showToast(`เปลี่ยนชื่อร้านเป็น “${shopName}” แล้ว`);
  };

  const handleEmergencySupport = () => {
    playRestockSound(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      cash: prev.cash + 500,
    }));
    showToast('รับทุนสนับสนุนนักศึกษา +฿500 เพื่อลุยต่อได้เลย');
  };

  const handleResetGame = () => {
    clearGameState();
    const fresh = createInitialGameState();
    fresh.hasSeenWelcome = true;
    setState(fresh);
    setSelectedOrderId(fresh.orders[0]?.id ?? null);
    setLatestResult(null);
    setActiveTab('orders');
    showToast('รีเซ็ตร้านใหม่เรียบร้อยแล้ว');
  };

  if (!state.hasSeenWelcome) {
    return (
      <WelcomeScreen
        initialShopName={state.shopName}
        onStart={handleStartShop}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#eef6fa] text-[#0b2e42] flex flex-col">
      {/* Sticky Top Navigation Bar (56px mobile, 64px desktop — clean 3-zone contract on desktop) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/92 backdrop-blur-md border-b border-sky-200/80">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand wordmark (single line) */}
          <button
            type="button"
            onClick={() => handleTabChange('orders')}
            className="text-lg font-display font-bold tracking-tight text-[#0b2e42] hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 truncate max-w-[180px] sm:max-w-[240px] cursor-pointer"
          >
            {state.shopName}
          </button>

          {/* Zone 2: Desktop primary nav tabs */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`relative h-16 px-1 inline-flex items-center transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-sky-700 font-semibold'
                      : 'text-[#4a6b7c] hover:text-[#0b2e42]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600 rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Sound toggle (compact mobile HUD cash readout on <md) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="md:hidden text-sm font-bold text-emerald-700 tabular-nums whitespace-nowrap">
              {formatBaht(state.cash)}
            </span>
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={state.soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
              className="w-10 h-10 rounded-xl border border-sky-200/80 bg-[#f4fafd] hover:bg-sky-100 text-sky-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {state.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-4 pb-24 md:pb-10 space-y-4">
        {/* Compact Shop Status HUD Strip */}
        <section
          aria-label="สรุปสถานะร้าน"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5"
        >
          <div className="bg-white rounded-2xl border border-sky-200/80 px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-baseline justify-between gap-2">
            <span className="text-xs text-[#4a6b7c] whitespace-nowrap">เงินสด</span>
            <span className="text-base sm:text-lg font-bold text-emerald-700 tabular-nums whitespace-nowrap">
              {formatBaht(state.cash)}
            </span>
          </div>
          <div className="bg-white rounded-2xl border border-sky-200/80 px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-baseline justify-between gap-2">
            <span className="text-xs text-[#4a6b7c] whitespace-nowrap">รีวิวลูกค้า</span>
            <span className="text-base sm:text-lg font-bold text-[#0b2e42] tabular-nums inline-flex items-center gap-1 whitespace-nowrap">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {state.rating.toFixed(1)}
            </span>
          </div>
          <div className="bg-white rounded-2xl border border-sky-200/80 px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-baseline justify-between gap-2">
            <span className="text-xs text-[#4a6b7c] whitespace-nowrap">ส่งสำเร็จ</span>
            <span className="text-base sm:text-lg font-bold text-sky-700 tabular-nums whitespace-nowrap">
              {state.completedOrders} บิล
            </span>
          </div>
          <div className="bg-white rounded-2xl border border-sky-200/80 px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-baseline justify-between gap-2">
            <span className="text-xs text-[#4a6b7c] whitespace-nowrap">สต็อกปลา</span>
            <span className="text-base sm:text-lg font-bold text-[#0b2e42] tabular-nums whitespace-nowrap">
              {totalStock} ตัว
            </span>
          </div>
        </section>

        {/* Recovery banner if player ever runs completely out of cash & stock */}
        {isStuck && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-amber-900 font-medium">
              ทุนและสต็อกหมดพอดี! รับทุนสนับสนุนฉุกเฉิน ฿500 เพื่อลุยขายปลาต่อได้ทันที
            </p>
            <button
              type="button"
              onClick={handleEmergencySupport}
              className="min-h-[44px] px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              รับทุนสนับสนุน +฿500
            </button>
          </div>
        )}

        {/* Animated Aquarium Care Strip (visible on Orders & Stock views) */}
        {activeTab !== 'ledger' && (
          <AquariumTankBar
            oxygen={state.oxygen}
            waterQuality={state.waterQuality}
            cash={state.cash}
            inventory={state.inventory}
            onRefillOxygen={handleRefillOxygen}
            onChangeWater={handleChangeWater}
            onOpenStock={() => handleTabChange('stock')}
          />
        )}

        {/* Active Tab View */}
        {activeTab === 'orders' && (
          <OrdersView
            orders={state.orders}
            inventory={state.inventory}
            market={state.market}
            cash={state.cash}
            oxygen={state.oxygen}
            waterQuality={state.waterQuality}
            selectedOrderId={selectedOrderId}
            onSelectOrder={handleSelectOrder}
            onRejectOrder={handleRejectOrder}
            onRefreshOrders={handleRefreshOrders}
            onQuickBuyFish={handleBuyFish}
            onShipOrder={handleShipOrder}
          />
        )}

        {activeTab === 'stock' && (
          <StockView
            inventory={state.inventory}
            market={state.market}
            cash={state.cash}
            onBuyFish={handleBuyFish}
          />
        )}

        {activeTab === 'ledger' && (
          <LedgerView
            shopName={state.shopName}
            day={state.day}
            cash={state.cash}
            rating={state.rating}
            completedOrders={state.completedOrders}
            market={state.market}
            ledger={state.ledger}
            onNextDay={handleNextDay}
            onUpdateShopName={handleUpdateShopName}
            onResetGame={handleResetGame}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation Bar (Mobile Only, 64px height) */}
      <nav
        aria-label="แถบเมนูด้านล่าง"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-sky-200/90 grid grid-cols-3 items-center pb-safe"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabChange(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-sky-600' : 'text-[#4a6b7c]'
              }`}
            >
              <Icon
                className="w-[22px] h-[22px]"
                strokeWidth={active ? 2.4 : 1.85}
              />
              <span className={`text-[11px] leading-tight whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#0b2e42] text-white text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap max-w-[92vw] truncate animate-pop-in"
        >
          {toast.text}
        </div>
      )}

      {/* Delivery Outcome Modal */}
      {latestResult && (
        <DeliveryResultModal
          entry={latestResult}
          onClose={() => setLatestResult(null)}
        />
      )}
    </div>
  );
}
