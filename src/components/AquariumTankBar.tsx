import { useState } from 'react';
import { Droplets, Wind, Plus } from 'lucide-react';
import {
  FISH_SPECIES,
  TANK_CARE_COSTS,
  formatBaht,
  getSpeciesStockCount,
} from '../data/catalog';
import { Inventory } from '../types';
import { FishAvatar } from './FishAvatar';

interface AquariumTankBarProps {
  oxygen: number;
  waterQuality: number;
  cash: number;
  inventory: Inventory;
  onRefillOxygen: () => void;
  onChangeWater: () => void;
  onOpenStock: () => void;
}

function getTankStatusText(value: number): { label: string; colorClass: string; barClass: string } {
  if (value >= 75) {
    return {
      label: 'ดีเยี่ยม',
      colorClass: 'text-emerald-700',
      barClass: 'bg-emerald-500',
    };
  }
  if (value >= 50) {
    return {
      label: 'ควรดูแล',
      colorClass: 'text-amber-700',
      barClass: 'bg-amber-500',
    };
  }
  return {
    label: 'วิกฤต',
    colorClass: 'text-rose-700',
    barClass: 'bg-rose-500',
  };
}

export function AquariumTankBar({
  oxygen,
  waterQuality,
  cash,
  inventory,
  onRefillOxygen,
  onChangeWater,
  onOpenStock,
}: AquariumTankBarProps) {
  const [burstKey, setBurstKey] = useState(0);
  const [waterRipple, setWaterRipple] = useState(false);

  const oxStatus = getTankStatusText(oxygen);
  const waterStatus = getTankStatusText(waterQuality);

  const availableSpecies = FISH_SPECIES.filter(
    (f) => getSpeciesStockCount(inventory, f.id) > 0,
  );

  const handleOxygenClick = () => {
    setBurstKey((k) => k + 1);
    onRefillOxygen();
  };

  const handleWaterClick = () => {
    setWaterRipple(true);
    setBurstKey((k) => k + 1);
    setTimeout(() => setWaterRipple(false), 600);
    onChangeWater();
  };

  const canRefillOx = oxygen < 100 && cash >= TANK_CARE_COSTS.refillOxygen;
  const canChangeWater = waterQuality < 100 && cash >= TANK_CARE_COSTS.changeWater;

  return (
    <section
      aria-label="สถานะตู้ปลาและการดูแลน้ำ"
      className="bg-white rounded-2xl border border-sky-200/80 overflow-hidden shadow-sm shadow-sky-900/5"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Animated water strip */}
        <div
          className={`lg:col-span-5 relative overflow-hidden px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 transition-all duration-300 ${
            waterRipple
              ? 'bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#0284c7]'
              : 'bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#0ea5e9]'
          }`}
        >
          {/* Ambient light ray */}
          <div
            className="pointer-events-none absolute -top-10 left-1/4 w-24 h-44 bg-white/25 blur-xl animate-light-ray"
            aria-hidden="true"
          />
          {/* Continuous rising bubbles */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <span
              className="absolute bottom-0 left-[15%] w-2 h-2 rounded-full bg-white/50 animate-bubble"
              style={{ '--bubble-duration': '4.5s', '--bubble-delay': '0s', '--bubble-drift': '8px' } as React.CSSProperties}
            />
            <span
              className="absolute bottom-0 left-[48%] w-2.5 h-2.5 rounded-full bg-white/40 animate-bubble"
              style={{ '--bubble-duration': '5.2s', '--bubble-delay': '1.4s', '--bubble-drift': '-10px' } as React.CSSProperties}
            />
            <span
              className="absolute bottom-0 left-[78%] w-1.5 h-1.5 rounded-full bg-white/60 animate-bubble"
              style={{ '--bubble-duration': '3.8s', '--bubble-delay': '0.6s', '--bubble-drift': '12px' } as React.CSSProperties}
            />
            {/* Interactive burst bubbles */}
            {burstKey > 0 && (
              <div key={burstKey} className="absolute inset-x-0 bottom-0 h-full">
                {[-40, -18, 0, 22, 42, 65].map((x, idx) => (
                  <span
                    key={idx}
                    className="absolute bottom-1 left-1/2 rounded-full bg-white/80 animate-bubble-burst"
                    style={
                      {
                        width: 6 + (idx % 3) * 3,
                        height: 6 + (idx % 3) * 3,
                        '--burst-x': `${x}px`,
                        animationDelay: `${idx * 0.04}s`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}
          </div>

          <div className="relative z-10 min-w-0">
            <p className="text-sky-100 text-xs font-medium">ตู้โชว์ปลาหน้าร้าน</p>
            <div className="mt-2 flex items-center -space-x-2">
              {availableSpecies.length > 0 ? (
                availableSpecies.slice(0, 5).map((fish, idx) => (
                  <FishAvatar
                    key={fish.id}
                    fishId={fish.id}
                    swim
                    swimDelay={`${idx * 0.6}s`}
                    className="w-11 h-11 rounded-full ring-2 ring-white/85 shadow-sm"
                  />
                ))
              ) : (
                <span className="text-xs text-white/90 font-medium">
                  สต็อกหมดแล้ว · กดเติมปลาเข้าตู้
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenStock}
            className="relative z-10 min-h-[44px] px-3.5 rounded-xl bg-white/20 hover:bg-white/30 active:scale-[0.97] text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xs transition-all cursor-pointer whitespace-nowrap shrink-0 border border-white/25"
          >
            <Plus className="w-4 h-4" />
            เติมปลา
          </button>
        </div>

        {/* Oxygen & Water Quality meters + buttons */}
        <div className="lg:col-span-7 p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
          {/* Oxygen */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-[#0b2e42]">ออกซิเจน</span>
                <span className={`font-medium tabular-nums ${oxStatus.colorClass}`}>
                  {Math.round(oxygen)}% · {oxStatus.label}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 rounded-full bg-sky-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${oxStatus.barClass}`}
                  style={{ width: `${Math.max(4, Math.min(100, oxygen))}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              disabled={!canRefillOx}
              onClick={handleOxygenClick}
              className="min-h-[44px] px-3 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.97] text-sky-800 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
              title="เติมออกซิเจนให้เต็ม 100%"
            >
              <Wind className="w-4 h-4 text-sky-600" />
              เติม {formatBaht(TANK_CARE_COSTS.refillOxygen)}
            </button>
          </div>

          {/* Water Quality */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-[#0b2e42]">คุณภาพน้ำ</span>
                <span className={`font-medium tabular-nums ${waterStatus.colorClass}`}>
                  {Math.round(waterQuality)}% · {waterStatus.label}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 rounded-full bg-sky-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${waterStatus.barClass}`}
                  style={{ width: `${Math.max(4, Math.min(100, waterQuality))}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              disabled={!canChangeWater}
              onClick={handleWaterClick}
              className="min-h-[44px] px-3 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.97] text-sky-800 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
              title="เปลี่ยนน้ำใสสะอาดให้เต็ม 100%"
            >
              <Droplets className="w-4 h-4 text-sky-600" />
              เปลี่ยน {formatBaht(TANK_CARE_COSTS.changeWater)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
