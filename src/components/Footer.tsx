import type { SocialProfile } from '../data/showcase';
import { buildFacebookUrl, buildInstagramUrl, buildWhatsAppUrl } from '../utils/contact';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';

interface FooterProps {
  profile: SocialProfile;
}

export function Footer({ profile }: FooterProps) {
  const waUrl = buildWhatsAppUrl(profile.whatsappPhone, 'السلام عليكم، أتواصل معكم عبر الموقع.');
  const igUrl = buildInstagramUrl(profile.instagramHandle);
  const fbUrl = buildFacebookUrl(profile.facebookHandle);

  return (
    <footer className="border-t border-white/[0.08] bg-[#07090D] py-10">
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-3 text-sm">
          <a href="#hero" className="font-display font-bold text-lg text-[#F5F6F8]">
            أطلس 3D
          </a>
          <span className="hidden sm:inline text-white/20" aria-hidden="true">|</span>
          <span className="text-xs text-[#8D96A6]">© 2026 جميع الحقوق محفوظة</span>
        </div>

        <nav aria-label="روابط التذييل" className="flex items-center gap-6 text-xs text-[#A6AEBC]">
          <a href="#hero" className="hover:text-[#F5F6F8] transition-colors whitespace-nowrap">المجسمات</a>
          <a href="#services" className="hover:text-[#F5F6F8] transition-colors whitespace-nowrap">الخدمات</a>
          <a href="#showcase" className="hover:text-[#F5F6F8] transition-colors whitespace-nowrap">أعمالنا</a>
          <a href="#contact" className="hover:text-[#F5F6F8] transition-colors whitespace-nowrap">تواصل معنا</a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="واتساب"
            className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-[#A6AEBC] hover:text-[#3AE07A] hover:border-[#25D366]/45 transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4" />
          </a>
          <a
            href={igUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="إنستغرام"
            className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-[#A6AEBC] hover:text-[#F26B84] hover:border-[#E4405F]/45 transition-colors"
          >
            <InstagramIcon className="w-4 h-4" />
          </a>
          <a
            href={fbUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="فيسبوك"
            className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-[#A6AEBC] hover:text-[#5CA3FF] hover:border-[#1877F2]/45 transition-colors"
          >
            <FacebookIcon className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
