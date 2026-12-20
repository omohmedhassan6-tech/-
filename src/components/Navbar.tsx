import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WhatsAppIcon } from './SocialIcons';

interface NavbarProps {
  whatsappUrl: string;
}

const NAV_LINKS = [
  { href: '#hero', label: 'المجسمات' },
  { href: '#services', label: 'الخدمات' },
  { href: '#showcase', label: 'أعمالنا' },
  { href: '#contact', label: 'تواصل معنا' },
];

export function Navbar({ whatsappUrl }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#090B10]/95 border-b border-white/[0.08]">
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#hero"
          className="font-display text-xl font-bold tracking-tight text-[#F5F6F8] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853] rounded-sm"
        >
          أطلس 3D
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A6AEBC]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 hover:text-[#F5F6F8] transition-colors py-1 border-b border-transparent hover:border-[#D4A853] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sheen hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#D4A853] text-[#090B10] hover:bg-[#E2BA6A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ECC97F]"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>واتساب مباشر</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/10 text-[#E5E7EB] hover:bg-white/5 transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {menuOpen && (
        <div className="md:hidden bg-[#0D1017] border-t border-white/[0.08] px-5 py-4">
          <nav aria-label="قائمة الهاتف" className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#D1D5DB] hover:bg-white/5 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#D4A853] text-[#090B10] text-sm font-semibold"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>تواصل عبر واتساب</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
