import { useState, useRef } from 'react';
import { ArrowLeft, ArrowRight, ChevronUp } from 'lucide-react';
import { Section, SectionHeading } from '@/components/ui';
import { ProjectCard } from './ProjectCard';
import { projects } from '@/data/projects';
import './portal.css';

export function Projects() {
  const [active, setActive] = useState(0);
  const count = projects.length;
  const touch = useRef<React.Touch | null>(null);
  const move = (n: number) => setActive((i) => (i + n + count) % count);
  const next = (active + 1) % count;
  return (
    <Section id="projects">
      <SectionHeading id="projects" eyebrow="Projects" title="Things I have built" />
      <div
        role="region"
        aria-label="Projects"
        aria-roledescription="carousel"
        tabIndex={0}
        className="portal isolate grid rounded-card"
        onKeyDown={(e) => {
          if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
          e.preventDefault();
          if ((e.target as HTMLElement).closest('a'))
            e.currentTarget.focus({ preventScroll: true });
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }}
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
        <span className="sr-only" aria-live="polite">
          {projects[active].name}, {active + 1} of {count}
        </span>
        {projects.map((project, index) => (
          <div
            key={project.slug}
            className="frame"
            inert={index !== active}
            aria-hidden={index !== active}
          >
            <ProjectCard project={project} index={index} count={count} />
          </div>
        ))}
        <button
          className="gate"
          aria-label={'Enter portal to ' + projects[next].name}
          onClick={() => move(1)}
        >
          <span key={next} style={{ backgroundImage: 'url(/projects/valley-' + next + '.webp)' }} />
          <ChevronUp />
        </button>
        <div className="portal-nav">
          <div className="flex">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                aria-label={'Show ' + p.name}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
              >
                <span />
              </button>
            ))}
          </div>
          <span>Click the gate to switch projects</span>
          <div className="flex gap-2">
            <button aria-label="Previous project" onClick={() => move(-1)}>
              <ArrowLeft size={18} />
            </button>
            <button aria-label="Next project" onClick={() => move(1)}>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </Section>
  );
}
