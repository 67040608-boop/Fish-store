import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Star,
  X,
} from 'lucide-react';
import {
  DISTANCE_INFO,
  GRADE_MAP,
  SHIPPING_MAP,
  formatBaht,
} from '../data/catalog';
import { LedgerEntry } from '../types';
import { FishAvatar } from './FishAvatar';

interface DeliveryResultModalProps {
  entry: LedgerEntry;
  onClose: () => void;
}

export function DeliveryResultModal({
  entry,
  onClose,
}: DeliveryResultModalProps) {
  const isSuccess = entry.outcome === 'success';
  const isStressed = entry.outcome === 'stressed';
  const shipping = SHIPPING_MAP[entry.shippingTier];
  const dist = DISTANCE_INFO[entry.distance];
  const grade = GRADE_MAP[entry.grade];

  const headerStyle = isSuccess
    ? 'bg-emerald-600 text-white'
    : isStressed
      ? 'bg-amber-500 text-white'
      : 'bg-rose-600 text-white';

  const statusTitle = isSuccess
    ? 'จัดส่งสำเร็จสมบูรณ์'
    : isStressed
      ? 'ปลาเครียด · ลดราคาให้ลูกค้า'
      : 'ถุงรั่วซึม · เสียค่าปรับ';

  const StatusIcon = isSuccess
    ? CheckCircle2
    : isStressed
      ? AlertTriangle
      : Droplets;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-result-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0b2e42]/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-slide-up sm:animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top outcome header */}
        <div className={`${headerStyle} px-6 pt-5 pb-5 relative`}>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <StatusIcon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-medium text-white/85">
                บิล #{entry.orderNumber} · {entry.customerName}
              </p>
              <h2
                id="delivery-result-title"
                className="text-xl font-bold mt-0.5 leading-snug"
              >
                {statusTitle}
              </h2>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Fish summary row */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-sky-100">
            <FishAvatar
              fishId={entry.fishId}
              className="w-14 h-14 rounded-2xl ring-1 ring-sky-200"
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[#0b2e42] truncate">
                {entry.fishName} × {entry.quantity}
              </p>
              <p className="text-xs text-[#4a6b7c] mt-0.5">
                {grade.shortLabel} · {dist.shortLabel} ({entry.province}) · ส่ง{shipping.name}
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#0b2e42] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>
                  รีวิวร้าน {entry.ratingDelta >= 0 ? `+${entry.ratingDelta.toFixed(2)}` : entry.ratingDelta.toFixed(2)} ดาว
                </span>
                <span aria-hidden="true" className="text-sky-300">·</span>
                <span className="text-[#4a6b7c]">
                  ความเสี่ยงก่อนส่ง {entry.riskPercent}%
                </span>
              </div>
            </div>
          </div>

          {/* Profit ledger breakdown */}
          <div className="space-y-2 text-sm tabular-nums">
            <div className="flex items-center justify-between text-[#0b2e42]">
              <span>รายรับจริงจากออเดอร์</span>
              <span className="font-semibold">{formatBaht(entry.actualRevenue)}</span>
            </div>
            <div className="flex items-center justify-between text-[#4a6b7c]">
              <span>ต้นทุนปลา</span>
              <span>-{formatBaht(entry.fishCost)}</span>
            </div>
            <div className="flex items-center justify-between text-[#4a6b7c]">
              <span>ค่าบรรจุภัณฑ์</span>
              <span>-{formatBaht(entry.packingCost)}</span>
            </div>
            <div className="flex items-center justify-between text-[#4a6b7c]">
              <span>ค่าขนส่ง ({shipping.name})</span>
              <span>-{formatBaht(entry.shippingCost)}</span>
            </div>
            {entry.penaltyCost > 0 && (
              <div className="flex items-center justify-between text-rose-700 font-medium">
                <span>ค่าปรับ/เคลมความเสียหาย</span>
                <span>-{formatBaht(entry.penaltyCost)}</span>
              </div>
            )}

            <div className="pt-3 mt-2 border-t border-sky-200 flex items-center justify-between">
              <span className="font-bold text-[#0b2e42]">กำไร / ขาดทุนสุทธิ</span>
              <span
                className={`text-xl font-bold ${
                  entry.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {entry.netProfit >= 0 ? `+${formatBaht(entry.netProfit)}` : formatBaht(entry.netProfit)}
              </span>
            </div>
          </div>

          {/* Customer quote & learning tip */}
          <div className="bg-[#f0f8fc] rounded-2xl p-4 space-y-1.5 text-xs leading-relaxed">
            <p className="text-[#0b2e42] font-medium">
              “{entry.reviewText}”
            </p>
            <p className="text-[#4a6b7c]">คำแนะนำ: {entry.tipText}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white font-semibold text-base transition-all cursor-pointer whitespace-nowrap"
          >
            ปิดบิลและรับออเดอร์ต่อ
          </button>
        </div>
      </div>
    </div>
  );
}
