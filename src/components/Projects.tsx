import { useEffect, useState, useRef } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { Section, SectionHeading } from '@/components/ui';
import { ProjectCard } from './ProjectCard';
import { projects } from '@/data/projects';
import './portal.css';

export function Projects() {
  const [active, setActive] = useState(0);
  const count = projects.length;
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [visible, setVisible] = useState(false);
  const carousel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(carousel.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || !visible) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % count);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [playing, visible, count, active]);
  const touch = useRef<React.Touch | null>(null);
  const move = (n: number) => setActive((i) => (i + n + count) % count);
  const next = (active + 1) % count;
  return (
    <Section id="projects">
      <SectionHeading id="projects" eyebrow="Projects" title="Things I have built" />
      <div
        ref={carousel}
        onFocus={(e) => {
          if ((e.target as HTMLElement).closest('a')) setPlaying(false);
        }}
        onPointerOver={(e) => {
          if ((e.target as HTMLElement).closest('a')) setPlaying(false);
        }}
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
        <button
          className="slideshow"
          aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <span className="sr-only" aria-live={playing ? 'off' : 'polite'}>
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
          {projects.map((project, i) => (
            <img
              key={project.slug}
              src={'/projects/portal/' + project.slug + '.jpg'}
              alt={project.name + ' website'}
              aria-hidden={i !== active}
              draggable={false}
            />
          ))}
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
