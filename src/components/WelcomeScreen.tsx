import { FormEvent, useState } from 'react';
import { ArrowRight, Droplets, PackageCheck, TrendingUp } from 'lucide-react';
import { FISH_SPECIES } from '../data/catalog';
import { FishAvatar } from './FishAvatar';

interface WelcomeScreenProps {
  initialShopName: string;
  onStart: (shopName: string) => void;
}

const BUBBLES = [
  { left: '8%', size: 12, duration: '7s', delay: '0s', drift: '18px' },
  { left: '19%', size: 8, duration: '5.5s', delay: '1.2s', drift: '-10px' },
  { left: '34%', size: 16, duration: '8s', delay: '0.4s', drift: '20px' },
  { left: '52%', size: 10, duration: '6s', delay: '2.1s', drift: '-14px' },
  { left: '68%', size: 14, duration: '7.5s', delay: '0.9s', drift: '16px' },
  { left: '83%', size: 9, duration: '5.8s', delay: '1.8s', drift: '-12px' },
  { left: '92%', size: 13, duration: '6.8s', delay: '0.2s', drift: '-18px' },
];

export function WelcomeScreen({ initialShopName, onStart }: WelcomeScreenProps) {
  const [nameInput, setNameInput] = useState(initialShopName);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onStart(nameInput.trim() || 'ร้านปลาฟินน์');
  };

  return (
    <div className="min-h-screen bg-[#e8f4fa] relative overflow-hidden flex flex-col items-center justify-center px-4 py-10">
      {/* Subtle ocean sun rays & rising bubbles backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#d3edf8] via-[#e8f4fa] to-[#f4fafd]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-20 left-[12%] w-40 h-[480px] bg-white/40 blur-2xl animate-light-ray"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-20 right-[18%] w-52 h-[520px] bg-white/35 blur-2xl animate-light-ray"
        style={{ animationDelay: '2.5s' }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="absolute bottom-6 rounded-full border border-sky-400/40 bg-white/50 animate-bubble"
            style={
              {
                left: b.left,
                width: b.size,
                height: b.size,
                '--bubble-duration': b.duration,
                '--bubble-delay': b.delay,
                '--bubble-drift': b.drift,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-4xl mx-auto">
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-sky-200/80 shadow-xl shadow-sky-900/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Showcase aquarium artwork */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0284c7] via-[#0369a1] to-[#0b4a6f] p-7 sm:p-8 flex flex-col justify-between text-white relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-16 -right-12 w-48 h-48 rounded-full bg-cyan-300/20 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative z-10">
              <p className="text-sky-100 text-sm font-medium tracking-wide">
                เกมจำลองธุรกิจปลาสวยงาม
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold leading-tight text-balance">
                ร้านปลาฟินน์
              </h1>
              <p className="mt-3 text-sky-100/90 text-sm leading-relaxed">
                ฝึกเปิดร้านออนไลน์แบบเข้าใจง่ายใน 10 วินาที คัดปลาเกรดสวย ดูแลน้ำในตู้ แพ็กส่งข้ามจังหวัด และเก็บกำไรให้ร้านเติบโต
              </p>
            </div>

            <div className="relative z-10 mt-8 grid grid-cols-5 gap-2 sm:gap-2.5">
              {FISH_SPECIES.map((fish, idx) => (
                <div key={fish.id} className="flex flex-col items-center">
                  <FishAvatar
                    fishId={fish.id}
                    swim
                    swimDelay={`${idx * 0.5}s`}
                    className="w-full aspect-square rounded-2xl ring-2 ring-white/40 shadow-md"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3-step quick guide & shop name input */}
          <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
            <h2 className="text-xl font-bold text-[#0b2e42]">
              วิธีเล่นง่ายๆ แค่ 3 ขั้นตอน
            </h2>

            <div className="mt-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-[#0b2e42] text-sm">
                    1. รับออเดอร์และเลือกอุปกรณ์แพ็ก
                  </p>
                  <p className="text-xs text-[#4a6b7c] mt-0.5 leading-relaxed">
                    ใส่ถุงหายใจ กล่องโฟม ออกซิเจนเสริม หรือสติ๊กเกอร์ Fragile เพื่อลดความเสี่ยงปลาเครียดและถุงรั่ว
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-[#0b2e42] text-sm">
                    2. ดูแลคุณภาพน้ำและเติมสต็อกปลา
                  </p>
                  <p className="text-xs text-[#4a6b7c] mt-0.5 leading-relaxed">
                    กดเติมออกซิเจนและเปลี่ยนน้ำให้ตู้ใสเสมอ ปลาจะแข็งแรงและเสี่ยงน้อยลงเวลาส่งไกล
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-[#0b2e42] text-sm">
                    3. ดูราคาตลาดและบริหารกำไรสุทธิ
                  </p>
                  <p className="text-xs text-[#4a6b7c] mt-0.5 leading-relaxed">
                    เลือกค่าส่งให้คุ้มกับระยะทาง เช็กรายรับหักต้นทุนทุกบิล ข้อมูลบันทึกอัตโนมัติในเบราว์เซอร์
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="shop-name-input"
                  className="block text-sm font-medium text-[#0b2e42] mb-1.5"
                >
                  ตั้งชื่อร้านของคุณ (ไม่บังคับ)
                </label>
                <input
                  id="shop-name-input"
                  type="text"
                  maxLength={28}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="เช่น ร้านปลาสวยบ้านพี่ต้น"
                  className="w-full h-12 px-4 rounded-xl bg-[#f4fafd] border border-sky-200 text-[#0b2e42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-base"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.99] text-white font-semibold text-base flex items-center justify-center gap-2 transition-all shadow-md shadow-sky-600/20 cursor-pointer whitespace-nowrap"
              >
                เริ่มเปิดร้าน (ทุนเริ่มต้น ฿1,500)
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
