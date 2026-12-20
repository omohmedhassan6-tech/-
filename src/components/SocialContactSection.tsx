import { useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, Settings2, RotateCcw } from 'lucide-react';
import { DEFAULT_SOCIAL_PROFILE, type SocialProfile } from '../data/showcase';
import {
  buildFacebookUrl,
  buildInstagramUrl,
  buildWhatsAppUrl,
  formatInquiryWhatsAppMessage,
  normalizeFacebookHandle,
  normalizeInstagramHandle,
  validateInquiryForm,
  type InquiryValidationResult,
} from '../utils/contact';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';
import { TiltCard } from './TiltCard';

interface SocialContactSectionProps {
  profile: SocialProfile;
  onUpdateProfile: (next: SocialProfile) => void;
}

const SERVICE_OPTIONS = [
  'موقع تفاعلي ثلاثي الأبعاد',
  'تصوير وعرض منتجات 3D',
  'إظهار معماري للفلل والمشاريع',
  'موشن ديزاين للسوشيال ميديا',
];

export function SocialContactSection({
  profile,
  onUpdateProfile,
}: SocialContactSectionProps) {
  const [copiedId, setCopiedId] = useState<'whatsapp' | 'instagram' | 'facebook' | null>(null);
  const [showCustomize, setShowCustomize] = useState(false);
  const [draftProfile, setDraftProfile] = useState<SocialProfile>(profile);

  const [name, setName] = useState('');
  const [service, setService] = useState(SERVICE_OPTIONS[0]);
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<InquiryValidationResult['errors']>({});
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);

  const whatsappDirectUrl = buildWhatsAppUrl(
    profile.whatsappPhone,
    'السلام عليكم، أتواصل معكم من الموقع وأرغب في الاستفسار عن خدماتكم ثلاثية الأبعاد.'
  );
  const instagramUrl = buildInstagramUrl(profile.instagramHandle);
  const facebookUrl = buildFacebookUrl(profile.facebookHandle);

  const handleCopy = async (
    id: 'whatsapp' | 'instagram' | 'facebook',
    value: string
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    }
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const cleaned: SocialProfile = {
      whatsappPhone: draftProfile.whatsappPhone.trim() || DEFAULT_SOCIAL_PROFILE.whatsappPhone,
      instagramHandle: draftProfile.instagramHandle.trim() || DEFAULT_SOCIAL_PROFILE.instagramHandle,
      facebookHandle: draftProfile.facebookHandle.trim() || DEFAULT_SOCIAL_PROFILE.facebookHandle,
    };
    onUpdateProfile(cleaned);
    setShowCustomize(false);
  };

  const handleSubmitInquiry = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateInquiryForm({ name, service, message, phone });
    setErrors(validation.errors);
    if (!validation.valid) {
      setSubmittedWaUrl(null);
      return;
    }
    const formattedMsg = formatInquiryWhatsAppMessage({ name, service, message, phone });
    setSubmittedWaUrl(buildWhatsAppUrl(profile.whatsappPhone, formattedMsg));
  };

  const socialCards = [
    {
      id: 'whatsapp' as const,
      name: 'واتساب',
      english: 'WhatsApp',
      handle: profile.whatsappPhone,
      description: 'رد سريع ومباشر لمناقشة فكرة مشروعك وإرسال عرض السعر.',
      cta: 'فتح محادثة واتساب',
      href: whatsappDirectUrl,
      accentHex: '#25D366',
      accentBg: 'bg-[#25D366]/12 text-[#3AE07A] border-[#25D366]/30',
      buttonBg: 'bg-[#25D366] text-[#051B0D] hover:bg-[#32DF72]',
      Icon: WhatsAppIcon,
    },
    {
      id: 'instagram' as const,
      name: 'إنستغرام',
      english: 'Instagram',
      handle: `@${normalizeInstagramHandle(profile.instagramHandle)}`,
      description: 'تابع أحدث الريلز والكواليس والمجسمات ثلاثية الأبعاد يومياً.',
      cta: 'زيارة حساب إنستغرام',
      href: instagramUrl,
      accentHex: '#E4405F',
      accentBg: 'bg-[#E4405F]/12 text-[#F26B84] border-[#E4405F]/30',
      buttonBg: 'bg-[#E4405F] text-white hover:bg-[#EC5672]',
      Icon: InstagramIcon,
    },
    {
      id: 'facebook' as const,
      name: 'فيسبوك',
      english: 'Facebook',
      handle: `fb.com/${normalizeFacebookHandle(profile.facebookHandle)}`,
      description: 'تواصل معنا عبر ماسنجر وشاهد آراء الزبناء والمشاريع الكاملة.',
      cta: 'زيارة صفحة فيسبوك',
      href: facebookUrl,
      accentHex: '#1877F2',
      accentBg: 'bg-[#1877F2]/14 text-[#5CA3FF] border-[#1877F2]/30',
      buttonBg: 'bg-[#1877F2] text-white hover:bg-[#3388F5]',
      Icon: FacebookIcon,
    },
  ];

  return (
    <section id="contact" className="relative py-20 md:py-28">
      <div className="section-divider h-px w-full max-w-[1240px] mx-auto mb-20 md:mb-24" />
      <div className="max-w-[1240px] mx-auto px-5 md:px-8">
        <div className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#D4A853] mb-3">التواصل المباشر</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[#F5F6F8] leading-tight [text-wrap:balance]">
              تواصل معنا عبر واتساب أو إنستغرام أو فيسبوك
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftProfile(profile);
              setShowCustomize((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/12 bg-[#11151E] text-xs font-medium text-[#D1D5DB] hover:border-[#D4A853]/50 hover:text-[#ECC97F] transition-colors self-start md:self-auto whitespace-nowrap"
          >
            <Settings2 className="w-4 h-4" />
            <span>{showCustomize ? 'إخفاء إعدادات الروابط' : 'تعديل أرقام وحسابات التواصل'}</span>
          </button>
        </div>

        {/* Inline customizable social handles panel */}
        {showCustomize && (
          <form
            onSubmit={handleSaveProfile}
            className="mb-10 p-6 rounded-2xl bg-[#11151E] border border-[#D4A853]/30 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[#F5F6F8]">
                أدخل حساباتك الحقيقية لتحديث كل الأزرار في الموقع فوراً
              </h3>
              <button
                type="button"
                onClick={() => setDraftProfile(DEFAULT_SOCIAL_PROFILE)}
                className="inline-flex items-center gap-1.5 text-xs text-[#A6AEBC] hover:text-[#ECC97F] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إرجاع الافتراضي</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#C4CBD6]">رقم واتساب (مع رمز البلد)</span>
                <input
                  type="text"
                  dir="ltr"
                  value={draftProfile.whatsappPhone}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({ ...prev, whatsappPhone: e.target.value }))
                  }
                  placeholder="+212 600 000 000"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B10] border border-white/12 text-sm text-[#F3F4F6] text-left focus:outline-none focus:border-[#D4A853]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#C4CBD6]">حساب إنستغرام</span>
                <input
                  type="text"
                  dir="ltr"
                  value={draftProfile.instagramHandle}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({ ...prev, instagramHandle: e.target.value }))
                  }
                  placeholder="@atlas3d.studio"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B10] border border-white/12 text-sm text-[#F3F4F6] text-left focus:outline-none focus:border-[#D4A853]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#C4CBD6]">صفحة فيسبوك</span>
                <input
                  type="text"
                  dir="ltr"
                  value={draftProfile.facebookHandle}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({ ...prev, facebookHandle: e.target.value }))
                  }
                  placeholder="atlas3d.studio"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B10] border border-white/12 text-sm text-[#F3F4F6] text-left focus:outline-none focus:border-[#D4A853]"
                />
              </label>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#D4A853] text-[#090B10] text-xs font-semibold hover:bg-[#E2BA6A] transition-colors"
              >
                حفظ الروابط
              </button>
              <button
                type="button"
                onClick={() => setShowCustomize(false)}
                className="px-4 py-2 rounded-lg border border-white/12 text-xs text-[#C4CBD6] hover:bg-white/5 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </form>
        )}

        {/* Dedicated WhatsApp, Instagram, Facebook Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 mb-14">
          {socialCards.map(({ id, name: title, english, handle, description, cta, href, accentBg, buttonBg, Icon }) => (
            <TiltCard
              key={id}
              maxDeg={5}
              className="reveal-block rounded-2xl bg-[#11151E] border border-white/[0.08] p-7 flex flex-col justify-between gap-6 hover:border-white/20 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${accentBg}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-mono text-[#7C8494]">{english}</span>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold text-[#F5F6F8]">{title}</h3>
                  <p dir="ltr" className="text-sm font-mono text-[#D1D5DB] mt-1 text-right tabular-nums">
                    {handle}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#A6AEBC]">{description}</p>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${buttonBg}`}
                >
                  <span>{cta}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(id, handle)}
                  aria-label={`نسخ معرف ${title}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-white/12 text-xs text-[#D1D5DB] hover:bg-white/5 hover:border-white/25 transition-colors whitespace-nowrap"
                >
                  {copiedId === id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#3AE07A]" />
                      <span className="text-[#3AE07A]">تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>
            </TiltCard>
          ))}
        </div>

        {/* Validated Quick WhatsApp Message Builder */}
        <div className="reveal-block rounded-2xl bg-[#11151E] border border-white/[0.08] p-7 md:p-10 grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-2xl md:text-3xl font-bold text-[#F5F6F8] leading-snug">
              جهّز رسالتك وأرسلها مباشرة إلى واتساب
            </h3>
            <p className="text-sm md:text-[15px] leading-relaxed text-[#A6AEBC]">
              املأ تفاصيل فكرتك وسنجهّز لك رسالة مرتبة جاهزة للإرسال بنقرة واحدة عبر واتساب، مع إمكانية متابعة أعمالنا على إنستغرام وفيسبوك في أي وقت.
            </p>
            <div className="pt-2 text-xs text-[#9CA3AF] space-y-1">
              <p>الدار البيضاء · مراكش · الرباط · طنجة</p>
              <p>خدمة عن بُعد لجميع المدن والدول</p>
            </div>
          </div>

          <form onSubmit={handleSubmitInquiry} noValidate className="lg:col-span-3 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#D1D5DB]">الاسم الكامل</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="مثال: أمين بنعلي"
                  className="w-full px-4 py-2.5 rounded-lg bg-[#090B10] border border-white/12 text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#D4A853]"
                />
                {errors.name && (
                  <p role="alert" className="text-xs text-[#F87171]">
                    {errors.name}
                  </p>
                )}
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#D1D5DB]">رقم الهاتف (اختياري)</span>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="+212 6XX XXX XXX"
                  className="w-full px-4 py-2.5 rounded-lg bg-[#090B10] border border-white/12 text-sm text-[#F3F4F6] text-left placeholder:text-[#6B7280] focus:outline-none focus:border-[#D4A853]"
                />
                {errors.phone && (
                  <p role="alert" className="text-xs text-[#F87171]">
                    {errors.phone}
                  </p>
                )}
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#D1D5DB]">الخدمة المطلوبة</span>
              <div className="relative">
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full appearance-none pl-10 pr-4 py-2.5 rounded-lg bg-[#090B10] border border-white/12 text-sm text-[#F3F4F6] focus:outline-none focus:border-[#D4A853]"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#11151E]">
                      {opt}
                    </option>
                  ))}
                </select>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]"
                >
                  <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#D1D5DB]">تفاصيل المشروع</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="احكِ لنا باختصار عن الموقع أو المجسم 3D الذي ترغب في إنجازه..."
                className="w-full px-4 py-2.5 rounded-lg bg-[#090B10] border border-white/12 text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#D4A853] resize-y"
              />
              {errors.message && (
                <p role="alert" className="text-xs text-[#F87171]">
                  {errors.message}
                </p>
              )}
            </label>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D4A853] text-[#090B10] text-sm font-semibold hover:bg-[#E2BA6A] transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>تجهيز رسالة واتساب</span>
              </button>
            </div>

            {submittedWaUrl && (
              <div
                data-testid="inquiry-confirmation"
                className="mt-4 p-4 rounded-xl bg-[#25D366]/10 border border-[#25D366]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="text-sm text-[#E5F9EC]">
                  تم تجهيز رسالتك بنجاح! اضغط على الزر لإرسالها مباشرة عبر واتساب.
                </div>
                <a
                  href={submittedWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#25D366] text-[#051B0D] text-xs font-bold hover:bg-[#32DF72] transition-colors whitespace-nowrap shrink-0"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>إرسال الآن</span>
                </a>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
