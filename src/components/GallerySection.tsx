import { useState } from 'react';
import { ArrowUpLeft } from 'lucide-react';
import {
  CATEGORY_FILTERS,
  SHOWCASE_PROJECTS,
  type ProjectCategory,
  type ShowcaseProject,
} from '../data/showcase';
import { filterProjectsByCategory } from '../utils/contact';
import { TiltCard } from './TiltCard';

interface GallerySectionProps {
  onSelectProject: (project: ShowcaseProject) => void;
}

export function GallerySection({ onSelectProject }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const visibleProjects = filterProjectsByCategory(SHOWCASE_PROJECTS, activeCategory);

  return (
    <section id="showcase" className="relative py-20 md:py-28">
      <div className="section-divider h-px w-full max-w-[1240px] mx-auto mb-20 md:mb-24" />
      <div className="max-w-[1240px] mx-auto px-5 md:px-8">
        <div className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#D4A853] mb-3">معرض الأعمال</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[#F5F6F8] leading-tight [text-wrap:balance]">
              نماذج حية من أعمالنا ثلاثية الأبعاد
            </h2>
          </div>

          {/* Interactive filter segmented buttons */}
          <div
            role="tablist"
            aria-label="تصفية المشاريع"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#11151E] border border-white/[0.08] self-start md:self-auto"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853] ${
                    active
                      ? 'bg-[#D4A853] text-[#090B10]'
                      : 'text-[#A6AEBC] hover:text-[#F3F4F6]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          data-testid="showcase-grid"
          className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8"
        >
          {visibleProjects.map((project) => (
            <TiltCard
              key={project.id}
              maxDeg={4.5}
              className="group rounded-2xl bg-[#11151E] border border-white/[0.08] overflow-hidden hover:border-[#D4A853]/40 transition-colors"
            >
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="w-full text-right block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4A853]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0D1017]">
                  {!brokenImages[project.id] ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [project.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#171C27] to-[#0D1017] text-[#9CA3AF] text-sm">
                      {project.title}
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#090B10]/85 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-4 left-4 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#090B10]/80 border border-white/15 text-[#ECC97F] group-hover:bg-[#D4A853] group-hover:text-[#090B10] transition-colors">
                    <ArrowUpLeft className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-6 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                    <span>{project.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{project.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.client}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#F5F6F8] group-hover:text-[#ECC97F] transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A6AEBC]">{project.summary}</p>
                </div>
              </button>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
