import { useEffect, useState } from 'react';
import { X, ArrowLeft } from 'lucide-react';
import type { ShowcaseProject } from '../data/showcase';
import { buildWhatsAppUrl } from '../utils/contact';
import { WhatsAppIcon } from './SocialIcons';

interface ProjectModalProps {
  project: ShowcaseProject | null;
  whatsappPhone: string;
  onClose: () => void;
}

export function ProjectModal({ project, whatsappPhone, onClose }: ProjectModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  const waHref = buildWhatsAppUrl(
    whatsappPhone,
    `السلام عليكم، أعجبني مشروع "${project.title}" وأرغب في الاستفسار عن خدمة مماثلة.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/80"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#11151E] border border-white/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة التفاصيل"
          className="absolute top-4 left-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#090B10]/85 border border-white/15 text-[#F3F4F6] hover:border-[#D4A853] hover:text-[#ECC97F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[16/10] w-full bg-[#0D1017] overflow-hidden">
          {!imgFailed ? (
            <img
              src={project.image}
              alt={project.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#161B26] to-[#0D1017] text-[#A6AEBC] text-sm">
              {project.title}
            </div>
          )}
        </div>

        <div className="p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-[#9CA3AF]">
              <span>{project.categoryLabel}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="tabular-nums">{project.year}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{project.client}</span>
            </p>
            <h3
              id="project-modal-title"
              className="font-display text-2xl md:text-3xl font-bold text-[#F5F6F8]"
            >
              {project.title}
            </h3>
          </div>

          <p className="text-[15px] leading-relaxed text-[#C4CBD6]">{project.description}</p>

          <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/[0.08]">
            {project.metrics.map((m) => (
              <div key={m.label}>
                <div className="font-display text-lg md:text-xl font-bold text-[#ECC97F] tabular-nums">
                  {m.value}
                </div>
                <div className="text-xs text-[#9CA3AF] mt-1">{m.label}</div>
              </div>
            ))}
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#E5E7EB] mb-3">المخرجات المسلّمة</h4>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#A6AEBC]">
              {project.deliverables.map((item, idx) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <span className="text-[#D4A853] font-mono text-xs tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4A853] text-[#090B10] text-sm font-semibold hover:bg-[#E2BA6A] transition-colors whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>اطلب عملاً مشابهاً عبر واتساب</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-white/12 text-sm text-[#D1D5DB] hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              <span>العودة للمعرض</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
