import { FormEvent, useState } from 'react';
import {
  CalendarClock,
  Check,
  Minus,
  RotateCcw,
  Store,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  FISH_SPECIES,
  formatBaht,
  getMarketUnitPrice,
} from '../data/catalog';
import { LedgerEntry, MarketPrices } from '../types';
import { FishAvatar } from './FishAvatar';

interface LedgerViewProps {
  shopName: string;
  day: number;
  cash: number;
  rating: number;
  completedOrders: number;
  market: MarketPrices;
  ledger: LedgerEntry[];
  onNextDay: () => void;
  onUpdateShopName: (name: string) => void;
  onResetGame: () => void;
}

export function LedgerView({
  shopName,
  day,
  cash,
  rating,
  completedOrders,
  market,
  ledger,
  onNextDay,
  onUpdateShopName,
  onResetGame,
}: LedgerViewProps) {
  const [nameDraft, setNameDraft] = useState(shopName);
  const [nameSaved, setNameSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const totals = ledger.reduce(
    (acc, item) => {
      acc.revenue += item.actualRevenue;
      acc.fishCost += item.fishCost;
      acc.packingCost += item.packingCost;
      acc.shippingCost += item.shippingCost;
      acc.penaltyCost += item.penaltyCost;
      acc.netProfit += item.netProfit;
      return acc;
    },
    {
      revenue: 0,
      fishCost: 0,
      packingCost: 0,
      shippingCost: 0,
      penaltyCost: 0,
      netProfit: 0,
    },
  );

  const recentBills = ledger.slice(0, 8).reverse();
  const maxAbsProfit = Math.max(
    100,
    ...recentBills.map((b) => Math.abs(b.netProfit)),
  );

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim() || 'ร้านปลาฟินน์';
    onUpdateShopName(trimmed);
    setNameDraft(trimmed);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Top 4 KPI summary strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-sky-200/80 p-4 shadow-xs">
          <p className="text-xs text-[#4a6b7c]">รายรับสะสม</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-[#0b2e42] tabular-nums">
            {formatBaht(totals.revenue)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-sky-200/80 p-4 shadow-xs">
          <p className="text-xs text-[#4a6b7c]">ต้นทุนรวม (ปลา+แพ็ก+ส่ง)</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-[#0b2e42] tabular-nums">
            {formatBaht(
              totals.fishCost +
                totals.packingCost +
                totals.shippingCost +
                totals.penaltyCost,
            )}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-sky-200/80 p-4 shadow-xs">
          <p className="text-xs text-[#4a6b7c]">กำไรสุทธิรวม</p>
          <p
            className={`mt-1 text-xl sm:text-2xl font-bold tabular-nums ${
              totals.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {totals.netProfit >= 0
              ? `+${formatBaht(totals.netProfit)}`
              : formatBaht(totals.netProfit)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-sky-200/80 p-4 shadow-xs">
          <p className="text-xs text-[#4a6b7c]">เงินสด / ออเดอร์สำเร็จ</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-sky-700 tabular-nums">
            {formatBaht(cash)}{' '}
            <span className="text-sm font-semibold text-[#4a6b7c]">
              · {completedOrders} บิล
            </span>
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Market Price Board */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-sky-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0b2e42]">
                กระดานราคาตลาด · วันที่ {day}
              </h2>
              <p className="text-xs text-[#4a6b7c]">
                ราคาปลาเกรด B อัปเดตตามความต้องการลูกค้า
              </p>
            </div>
            <button
              type="button"
              onClick={onNextDay}
              className="min-h-[40px] px-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <CalendarClock className="w-4 h-4" />
              วันถัดไป
            </button>
          </div>

          <div className="divide-y divide-sky-100">
            {FISH_SPECIES.map((fish) => {
              const m = market[fish.id];
              const priceB = getMarketUnitPrice(fish.id, 'B', market);
              const pctDiff = Math.round(((m?.multiplier ?? 1) - 1) * 100);
              return (
                <div
                  key={fish.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FishAvatar
                      fishId={fish.id}
                      className="w-10 h-10 rounded-xl ring-1 ring-sky-100"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0b2e42] truncate">
                        {fish.name}
                      </p>
                      <p className="text-[11px] text-[#4a6b7c]">
                        {m?.demandLabel}
                      </p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-sm font-bold text-[#0b2e42]">
                      {formatBaht(priceB)}
                    </p>
                    <p
                      className={`text-[11px] font-semibold inline-flex items-center gap-0.5 ${
                        pctDiff > 0
                          ? 'text-emerald-700'
                          : pctDiff < 0
                            ? 'text-rose-700'
                            : 'text-[#4a6b7c]'
                      }`}
                    >
                      {pctDiff > 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : pctDiff < 0 ? (
                        <TrendingDown className="w-3 h-3" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                      {pctDiff > 0 ? `+${pctDiff}%` : `${pctDiff}%`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Profit breakdown chart + Expense summary */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-sky-200/80 p-5 shadow-xs space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#0b2e42]">
              กราฟกำไร-ขาดทุนรายบิลล่าสุด
            </h2>
            <p className="text-xs text-[#4a6b7c]">
              แสดงผลกำไรสุทธิย้อนหลังสูงสุด 8 บิลล่าสุด (คะแนนรีวิวเฉลี่ย {rating.toFixed(2)} ดาว)
            </p>
          </div>

          {recentBills.length === 0 ? (
            <div className="rounded-2xl bg-[#f4fafd] border border-sky-100 p-8 text-center text-sm text-[#4a6b7c]">
              ยังไม่มีประวัติการขาย · ลองรับออเดอร์และจัดส่งบิลแรกดูนะ
            </div>
          ) : (
            <div className="rounded-2xl bg-[#f4fafd] border border-sky-100 p-4">
              <div className="grid grid-cols-8 gap-2 items-end h-36">
                {recentBills.map((bill) => {
                  const isPos = bill.netProfit >= 0;
                  const heightPct = Math.max(
                    12,
                    Math.round((Math.abs(bill.netProfit) / maxAbsProfit) * 100),
                  );
                  return (
                    <div
                      key={bill.id}
                      className="flex flex-col items-center justify-end h-full gap-1.5"
                      title={`บิล #${bill.orderNumber}: ${formatBaht(bill.netProfit)}`}
                    >
                      <span
                        className={`text-[10px] font-bold tabular-nums ${
                          isPos ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isPos ? `+${Math.round(bill.netProfit)}` : Math.round(bill.netProfit)}
                      </span>
                      <div className="w-full max-w-[36px] flex-1 flex items-end">
                        <div
                          className={`w-full rounded-t-lg transition-all duration-300 ${
                            isPos ? 'bg-sky-500' : 'bg-rose-500'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#4a6b7c] tabular-nums">
                        #{bill.orderNumber}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Expense breakdown row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums pt-2 border-t border-sky-100">
            <div>
              <p className="text-[#4a6b7c]">ต้นทุนปลา</p>
              <p className="text-sm font-bold text-[#0b2e42] mt-0.5">
                {formatBaht(totals.fishCost)}
              </p>
            </div>
            <div>
              <p className="text-[#4a6b7c]">ค่าแพ็กของ</p>
              <p className="text-sm font-bold text-[#0b2e42] mt-0.5">
                {formatBaht(totals.packingCost)}
              </p>
            </div>
            <div>
              <p className="text-[#4a6b7c]">ค่าขนส่ง</p>
              <p className="text-sm font-bold text-[#0b2e42] mt-0.5">
                {formatBaht(totals.shippingCost)}
              </p>
            </div>
            <div>
              <p className="text-[#4a6b7c]">ค่าปรับ/เคลม</p>
              <p className="text-sm font-bold text-rose-700 mt-0.5">
                {formatBaht(totals.penaltyCost)}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Sales History Table */}
      <section className="bg-white rounded-2xl border border-sky-200/80 shadow-xs overflow-hidden">
        <div className="p-5 pb-3 border-b border-sky-100">
          <h2 className="text-base font-bold text-[#0b2e42]">
            ประวัติยอดขายย้อนหลัง ({ledger.length})
          </h2>
        </div>

        {ledger.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4a6b7c]">
            ประวัติยอดขายจะบันทึกอัตโนมัติทันทีที่ปิดบิลจัดส่ง
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f4fafd] text-xs text-[#4a6b7c] border-b border-sky-100">
                <tr>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">บิล</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">รายการปลา</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">สถานะจัดส่ง</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap text-right">รายรับ</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap text-right">ต้นทุนรวม</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap text-right">กำไรสุทธิ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 tabular-nums">
                {ledger.map((item) => {
                  const totalCost =
                    item.fishCost +
                    item.packingCost +
                    item.shippingCost +
                    item.penaltyCost;
                  const statusText =
                    item.outcome === 'success'
                      ? 'สำเร็จสมบูรณ์'
                      : item.outcome === 'stressed'
                        ? 'ปลาเครียด · ลดราคา'
                        : 'ถุงรั่วซึม · ค่าปรับ';
                  const statusColor =
                    item.outcome === 'success'
                      ? 'text-emerald-700'
                      : item.outcome === 'stressed'
                        ? 'text-amber-700'
                        : 'text-rose-700';

                  return (
                    <tr key={item.id} className="hover:bg-[#f8fcfe]">
                      <td className="py-3 px-4 text-xs text-[#4a6b7c] whitespace-nowrap">
                        #{item.orderNumber} · วัน {item.day}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-medium text-[#0b2e42]">
                          {item.fishName} × {item.quantity}
                        </p>
                        <p className="text-xs text-[#4a6b7c]">
                          เกรด {item.grade} · {item.province}
                        </p>
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${statusColor}`}>
                        {statusText}
                      </td>
                      <td className="py-3 px-4 text-right text-[#0b2e42] whitespace-nowrap">
                        {formatBaht(item.actualRevenue)}
                      </td>
                      <td className="py-3 px-4 text-right text-[#4a6b7c] whitespace-nowrap">
                        {formatBaht(totalCost)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-bold whitespace-nowrap ${
                          item.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {item.netProfit >= 0
                          ? `+${formatBaht(item.netProfit)}`
                          : formatBaht(item.netProfit)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Shop Settings & Reset */}
      <section className="bg-white rounded-2xl border border-sky-200/80 p-5 shadow-xs flex flex-col md:flex-row md:items-end justify-between gap-4">
        <form onSubmit={handleSaveName} className="flex-1 max-w-md space-y-2">
          <label
            htmlFor="settings-shop-name"
            className="text-sm font-bold text-[#0b2e42] inline-flex items-center gap-1.5"
          >
            <Store className="w-4 h-4 text-sky-600" />
            ชื่อร้านค้าของคุณ
          </label>
          <div className="flex items-center gap-2">
            <input
              id="settings-shop-name"
              type="text"
              maxLength={28}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#f4fafd] border border-sky-200 text-sm text-[#0b2e42] focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {nameSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  บันทึกแล้ว
                </>
              ) : (
                'บันทึกชื่อ'
              )}
            </button>
          </div>
        </form>

        <div className="flex items-center gap-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-4 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              รีเซ็ตเริ่มร้านใหม่
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-700 font-medium">
                ยืนยันล้างข้อมูล?
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetGame();
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                ยืนยัน
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-[#4a6b7c] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                ยกเลิก
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
