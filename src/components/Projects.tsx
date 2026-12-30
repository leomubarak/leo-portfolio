import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Section, SectionHeading } from '@/components/ui';
import { ProjectCard } from '@/components/ProjectCard';
import { projects } from '@/data/projects';

export function Projects() {
  const [active, setActive] = useState(0);
  const touch = useRef<{ clientX: number; clientY: number } | null>(null);
  const count = projects.length;
  const move = (step: number) => setActive((i) => (i + step + count) % count);
  const control =
    'grid size-11 place-items-center rounded-full border border-line-strong text-content transition-colors hover:bg-accent-soft hover:text-accent';
  return (
    <Section id="projects">
      <SectionHeading
        id="projects"
        eyebrow="Projects"
        title="Things I have built"
        description="Explore the projects and open a case study to see how each one works."
      />
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        className="mt-8 rounded-card"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          if ((e.target as HTMLElement).closest('a'))
            e.currentTarget.focus({ preventScroll: true });
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <div className="mb-4 flex items-center gap-3">
          <button
            type="button"
            className={control}
            aria-label="Previous project"
            onClick={() => move(-1)}
          >
            <ArrowLeft size={18} />
          </button>
          <span className="font-mono text-sm text-content" aria-live="polite" aria-atomic="true">
            <span className="sr-only">{projects[active].name} </span>0{active + 1} / 0{count}
          </span>
          <div className="mx-2 flex flex-1 gap-1" aria-hidden="true">
            {projects.map((p, i) => (
              <span
                key={p.slug}
                className={
                  'h-1 flex-1 rounded-full ' + (active === i ? 'bg-accent' : 'bg-line-strong')
                }
              />
            ))}
          </div>
          <button
            type="button"
            className={control}
            aria-label="Next project"
            onClick={() => move(1)}
          >
            <ArrowRight size={18} />
          </button>
        </div>
        <div
          className="isolate grid touch-pan-y touch-pinch-zoom pt-8"
          onTouchStart={(e) => {
            touch.current = e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchEnd={(e) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const end = e.changedTouches[0],
              dx = end.clientX - start.clientX;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.4)
              move(dx < 0 ? 1 : -1);
          }}
        >
          {projects.map((p, i) => {
            const depth = (i - active + count) % count;
            const layer = Math.min(depth, 3);
            const outgoing = depth === count - 1;
            return (
              <div
                key={p.slug}
                inert={depth !== 0}
                aria-hidden={depth !== 0}
                className="col-start-1 row-start-1 origin-top transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none"
                style={{
                  zIndex: count - depth,
                  opacity: depth > 2 ? 0 : 1 - depth * 0.19,
                  transform: outgoing
                    ? 'translate(-6%, 6%) rotate(-3deg) scale(.91)'
                    : `translateY(${-14 * layer}px) scale(${1 - 0.055 * layer})`,
                }}
              >
                <ProjectCard project={p} />
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
