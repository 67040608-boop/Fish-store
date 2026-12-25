import { useState } from 'react';
import { Minus, Plus, TrendingDown, TrendingUp } from 'lucide-react';
import {
  FISH_SPECIES,
  GRADES,
  GRADE_MAP,
  formatBaht,
  getMarketUnitPrice,
  getSpeciesStockCount,
  getUnitBuyCost,
} from '../data/catalog';
import { FishGrade, FishId, Inventory, MarketPrices } from '../types';
import { FishAvatar } from './FishAvatar';

interface StockViewProps {
  inventory: Inventory;
  market: MarketPrices;
  cash: number;
  onBuyFish: (fishId: FishId, grade: FishGrade, qty: number) => void;
}

export function StockView({ inventory, market, cash, onBuyFish }: StockViewProps) {
  const [selectedGrade, setSelectedGrade] = useState<FishGrade>('B');

  return (
    <div className="space-y-4">
      {/* Header & Grade selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0b2e42]">
            สต็อกปลาและแคตตาล็อกนำเข้า
          </h2>
          <p className="text-xs text-[#4a6b7c]">
            เลือกเกรดปลาเพื่อซื้อเข้าตู้ · ราคาขายผันผวนตามความต้องการตลาดทุกวัน
          </p>
        </div>

        {/* Interactive segmented control for grade */}
        <div
          role="group"
          aria-label="เลือกเกรดปลาที่ต้องการนำเข้า"
          className="inline-flex items-center p-1 rounded-xl bg-white border border-sky-200 self-start sm:self-auto"
        >
          {GRADES.map((g) => {
            const active = selectedGrade === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGrade(g.id)}
                className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-[#4a6b7c] hover:text-[#0b2e42]'
                }`}
              >
                {g.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5 Fish Species Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {FISH_SPECIES.map((fish, idx) => {
          const unitCost = getUnitBuyCost(fish.id, selectedGrade);
          const marketUnit = getMarketUnitPrice(fish.id, selectedGrade, market);
          const spread = marketUnit - unitCost;
          const m = market[fish.id];
          const stock = inventory[fish.id];
          const totalCount = getSpeciesStockCount(inventory, fish.id);
          const canBuy1 = cash >= unitCost;
          const canBuy3 = cash >= unitCost * 3;
          const gradeInfo = GRADE_MAP[selectedGrade];

          return (
            <article
              key={fish.id}
              className="bg-white rounded-2xl border border-sky-200/80 shadow-xs overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Artwork Header */}
                <div className="relative h-44 bg-gradient-to-br from-sky-200 to-cyan-100 overflow-hidden">
                  <FishAvatar
                    fishId={fish.id}
                    swim
                    swimDelay={`${idx * 0.5}s`}
                    className="w-full h-full"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0b2e42]/80 via-[#0b2e42]/35 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <h3 className="font-bold text-base leading-tight truncate">
                        {fish.name}
                      </h3>
                      <p className="text-[11px] text-sky-100/90 truncate">
                        {fish.englishName}
                      </p>
                    </div>
                    <span className="text-sm font-bold tabular-nums shrink-0">
                      รวม {totalCount} ตัว
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-3">
                  <p className="text-xs text-[#4a6b7c] leading-relaxed">
                    {fish.description}
                  </p>

                  {/* Fragility & Market meta (clean unboxed text) */}
                  <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-sky-100">
                    <span className="text-[#4a6b7c]">
                      ความเปราะบาง:{' '}
                      <strong className="text-[#0b2e42] tabular-nums">
                        {fish.fragility}/5
                      </strong>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        m?.trend === 'up'
                          ? 'text-emerald-700'
                          : m?.trend === 'down'
                            ? 'text-rose-700'
                            : 'text-[#4a6b7c]'
                      }`}
                    >
                      {m?.trend === 'up' ? (
                        <TrendingUp className="w-3.5 h-3.5" />
                      ) : m?.trend === 'down' ? (
                        <TrendingDown className="w-3.5 h-3.5" />
                      ) : (
                        <Minus className="w-3.5 h-3.5" />
                      )}
                      {m?.demandLabel}
                    </span>
                  </div>

                  {/* Stock breakdown per grade */}
                  <div className="grid grid-cols-3 gap-2 text-center bg-[#f4fafd] rounded-xl p-2.5 text-xs tabular-nums">
                    {GRADES.map((g) => (
                      <div
                        key={g.id}
                        className={
                          selectedGrade === g.id ? 'font-bold text-sky-800' : 'text-[#4a6b7c]'
                        }
                      >
                        <p className="text-[11px]">{g.shortLabel}</p>
                        <p className="text-sm text-[#0b2e42] font-bold mt-0.5">
                          {stock[g.id]} ตัว
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Buy vs Sell price for selected grade */}
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <div>
                      <p className="text-[#4a6b7c]">
                        ต้นทุน ({gradeInfo.shortLabel})
                      </p>
                      <p className="text-sm font-bold text-[#0b2e42]">
                        {formatBaht(unitCost)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[#4a6b7c]">ราคาตลาดวันนี้</p>
                      <p className="text-sm font-bold text-emerald-700">
                        {formatBaht(marketUnit)}{' '}
                        <span className="text-[11px] font-medium text-[#4a6b7c]">
                          (ส่วนต่าง +{formatBaht(spread)})
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="px-4 pb-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!canBuy1}
                  onClick={() => onBuyFish(fish.id, selectedGrade, 1)}
                  className="min-h-[44px] px-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed active:scale-[0.98] text-white text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  ซื้อ 1 ({formatBaht(unitCost)})
                </button>
                <button
                  type="button"
                  disabled={!canBuy3}
                  onClick={() => onBuyFish(fish.id, selectedGrade, 3)}
                  className="min-h-[44px] px-3 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.98] text-sky-800 text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  ซื้อ 3 ({formatBaht(unitCost * 3)})
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
