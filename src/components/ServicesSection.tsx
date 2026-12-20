import { SERVICES } from '../data/showcase';
import { TiltCard } from './TiltCard';

export function ServicesSection() {
  return (
    <section id="services" className="relative py-20 md:py-28">
      <div className="max-w-[1240px] mx-auto px-5 md:px-8">
        <div className="reveal-block max-w-2xl mb-12 md:mb-16">
          <p className="text-xs font-medium text-[#D4A853] mb-3">ماذا نقدم لك</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#F5F6F8] leading-tight [text-wrap:balance]">
            تصميم ثلاثي الأبعاد يرفع قيمة مشروعك من النظرة الأولى
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {SERVICES.map((service) => (
            <TiltCard
              key={service.number}
              maxDeg={5}
              className={`reveal-block rounded-2xl bg-[#11151E] border border-white/[0.08] p-7 md:p-8 flex flex-col justify-between gap-8 hover:border-[#D4A853]/35 transition-colors ${
                service.spanWide ? 'md:col-span-2' : 'md:col-span-1'
              }`}
            >
              <div className="space-y-4">
                <div className="font-mono text-sm font-medium text-[#D4A853] tabular-nums">
                  {service.number}
                </div>
                <h3 className="font-display text-xl md:text-2xl font-bold text-[#F5F6F8]">
                  {service.title}
                </h3>
                <p className="text-[15px] leading-relaxed text-[#A6AEBC] max-w-[58ch]">
                  {service.description}
                </p>
              </div>
              <div className="pt-4 border-t border-white/[0.06] text-xs font-medium text-[#D1D5DB]">
                {service.outcome}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
