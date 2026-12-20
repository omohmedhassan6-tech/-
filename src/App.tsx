import { useEffect, useState } from 'react';
import { ArrowDown, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import {
  DEFAULT_SOCIAL_PROFILE,
  FINISH_PRESETS,
  MARQUEE_ITEMS,
  MODEL_PRESETS,
  type FinishId,
  type ModelPresetId,
  type ShowcaseProject,
  type SocialProfile,
} from './data/showcase';
import {
  buildFacebookUrl,
  buildInstagramUrl,
  buildWhatsAppUrl,
  computeExplodeFactor,
} from './utils/contact';
import { Navbar } from './components/Navbar';
import { HeroScene3D } from './components/HeroScene3D';
import { ServicesSection } from './components/ServicesSection';
import { GallerySection } from './components/GallerySection';
import { SocialContactSection } from './components/SocialContactSection';
import { ProjectModal } from './components/ProjectModal';
import { Footer } from './components/Footer';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './components/SocialIcons';

const STORAGE_KEY = 'atlas3d_social_profile_v1';

function loadSavedProfile(): SocialProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SOCIAL_PROFILE;
    const parsed = JSON.parse(raw) as Partial<SocialProfile>;
    return {
      whatsappPhone: parsed.whatsappPhone || DEFAULT_SOCIAL_PROFILE.whatsappPhone,
      instagramHandle: parsed.instagramHandle || DEFAULT_SOCIAL_PROFILE.instagramHandle,
      facebookHandle: parsed.facebookHandle || DEFAULT_SOCIAL_PROFILE.facebookHandle,
    };
  } catch {
    return DEFAULT_SOCIAL_PROFILE;
  }
}

export default function App() {
  const [preset, setPreset] = useState<ModelPresetId>('astrolabe');
  const [finish, setFinish] = useState<FinishId>('brass');
  const [explodePercent, setExplodePercent] = useState(0);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ShowcaseProject | null>(null);
  const [socialProfile, setSocialProfile] = useState<SocialProfile>(loadSavedProfile);

  const handleUpdateProfile = (next: SocialProfile) => {
    setSocialProfile(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota failures
    }
  };

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-block');
    if (typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const waUrl = buildWhatsAppUrl(
    socialProfile.whatsappPhone,
    'السلام عليكم، أتواصل معكم بخصوص موقع ثلاثي الأبعاد.'
  );
  const igUrl = buildInstagramUrl(socialProfile.instagramHandle);
  const fbUrl = buildFacebookUrl(socialProfile.facebookHandle);

  return (
    <div className="min-h-screen bg-[#090B10] text-[#F3F4F6] flex flex-col">
      <Navbar whatsappUrl={waUrl} />

      <main className="flex-1">
        {/* Hero Section with Interactive 3D Stage */}
        <section id="hero" className="hero-atmosphere relative overflow-hidden">
          <div className="max-w-[1240px] mx-auto px-5 md:px-8 pt-6 md:pt-8 pb-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-center min-h-[480px] md:min-h-[520px]">
              {/* Text & Primary CTA Column */}
              <div className="lg:col-span-5 space-y-5 z-10">
                <p className="text-xs font-medium text-[#D4A853]">
                  استوديو التصميم والتجارب الرقمية · 3D &amp; WebGL
                </p>

                <h1 className="font-display text-[clamp(2.1rem,3.9vw,3.3rem)] font-bold leading-[1.18] text-[#F5F6F8] [text-wrap:balance]">
                  مواقع وحركات{' '}
                  <span className="text-[#ECC97F] whitespace-nowrap">ثلاثية الأبعاد</span>{' '}
                  تخلي مشروعك يبان في مستوى آخر
                </h1>

                <p className="text-[15px] leading-relaxed text-[#A6AEBC] max-w-[46ch]">
                  دور المجسم بيدك، بدّل الخامات، وشوف التفاصيل كيف كتتحرك بسلاسة. نصمم لك واجهات تفاعلية مذهلة ومربوطة مباشرة مع واتساب وإنستغرام وفيسبوك.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#showcase"
                    className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D4A853] text-[#090B10] text-sm font-semibold hover:bg-[#E2BA6A] transition-colors whitespace-nowrap"
                  >
                    <span>استكشف الأعمال</span>
                    <ArrowDown className="w-4 h-4" />
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/14 text-sm font-medium text-[#E5E7EB] hover:bg-white/5 hover:border-[#D4A853]/45 transition-colors whitespace-nowrap"
                  >
                    <span>تواصل معنا</span>
                  </a>
                </div>

                {/* Direct Social Anchor Row inside Hero */}
                <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-5 text-xs text-[#C4CBD6]">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#3AE07A] transition-colors whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                    <span>واتساب</span>
                  </a>
                  <a
                    href={igUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#F26B84] transition-colors whitespace-nowrap"
                  >
                    <InstagramIcon className="w-4 h-4 text-[#E4405F]" />
                    <span>إنستغرام</span>
                  </a>
                  <a
                    href={fbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#5CA3FF] transition-colors whitespace-nowrap"
                  >
                    <FacebookIcon className="w-4 h-4 text-[#1877F2]" />
                    <span>فيسبوك</span>
                  </a>
                </div>
              </div>

              {/* Unobstructed Interactive 3D Stage */}
              <div className="lg:col-span-7 relative flex flex-col items-center">
                <div className="w-full h-[350px] sm:h-[420px] lg:h-[490px] relative">
                  <HeroScene3D
                    preset={preset}
                    finish={finish}
                    explodeFactor={computeExplodeFactor(explodePercent)}
                    resetSignal={resetSignal}
                  />
                </div>
                <p className="text-[11px] text-[#7C8494] mt-1 select-none">
                  اسحب لتدوير المجسم 360° · مرّر للتكبير والتصغير
                </p>
              </div>
            </div>

            {/* Unified Collapsible 3D Control Dock (Below Stage - Zero Center Occlusion) */}
            <div className="mt-4 flex flex-col items-center">
              <button
                type="button"
                onClick={() => setControlsOpen((prev) => !prev)}
                aria-expanded={controlsOpen}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-xl bg-[#11151E] border border-b-0 border-white/10 text-[11px] font-medium text-[#C4CBD6] hover:text-[#ECC97F] transition-colors"
              >
                {controlsOpen ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>إخفاء أدوات المجسم</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>إظهار أدوات المجسم</span>
                  </>
                )}
              </button>

              {controlsOpen && (
                <div
                  data-testid="scene-controls-dock"
                  className="w-full max-w-[960px] rounded-2xl bg-[#11151E] border border-white/10 px-4 py-3.5 md:px-6 md:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* 3D Monument Preset Selector */}
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="اختيار المجسم">
                    {MODEL_PRESETS.map((item) => {
                      const active = preset === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPreset(item.id)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-[#D4A853] text-[#090B10]'
                              : 'bg-white/[0.04] text-[#C4CBD6] hover:bg-white/[0.09]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Finish Swatches */}
                  <div className="flex items-center gap-2.5" role="group" aria-label="اختيار الخامة">
                    <span className="text-[11px] text-[#8D96A6] whitespace-nowrap">الخامة</span>
                    <div className="flex items-center gap-2">
                      {FINISH_PRESETS.map((f) => {
                        const active = finish === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setFinish(f.id)}
                            aria-label={f.label}
                            aria-pressed={active}
                            title={f.label}
                            className={`w-6 h-6 rounded-full border-2 transition-transform ${
                              active
                                ? 'border-[#ECC97F] scale-110'
                                : 'border-white/20 hover:scale-105'
                            }`}
                            style={{ backgroundColor: f.swatch }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Explode Slider + Reset */}
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2.5 text-[11px] text-[#8D96A6]">
                      <span className="whitespace-nowrap">تفكيك الطبقات</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={explodePercent}
                        onChange={(e) => setExplodePercent(Number(e.target.value))}
                        aria-label="نسبة تفكيك طبقات المجسم"
                        className="studio-slider w-24 sm:w-28"
                      />
                      <span className="font-mono text-[#ECC97F] w-8 text-left tabular-nums">
                        {explodePercent}%
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setExplodePercent(0);
                        setResetSignal((n) => n + 1);
                      }}
                      aria-label="إعادة ضبط الزاوية"
                      title="إعادة ضبط الزاوية"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/12 text-[#C4CBD6] hover:text-[#ECC97F] hover:border-[#D4A853]/45 transition-colors shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Smooth Kinetic Ticker */}
        <div
          aria-hidden="true"
          className="border-y border-white/[0.07] bg-[#0C0F16] py-3.5 overflow-hidden select-none"
        >
          <div className="marquee-track gap-12 text-xs md:text-sm font-medium text-[#A6AEBC]">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={`${item}-${idx}`} className="inline-flex items-center gap-12 whitespace-nowrap">
                <span>{item}</span>
                <span className="text-[#D4A853]">◆</span>
              </span>
            ))}
          </div>
        </div>

        <ServicesSection />
        <GallerySection onSelectProject={setSelectedProject} />
        <SocialContactSection
          profile={socialProfile}
          onUpdateProfile={handleUpdateProfile}
        />
      </main>

      <Footer profile={socialProfile} />

      <ProjectModal
        project={selectedProject}
        whatsappPhone={socialProfile.whatsappPhone}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
