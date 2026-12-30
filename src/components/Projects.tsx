import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { Reveal, Section, SectionHeading } from '@/components/ui';
import { ProjectCard } from '@/components/ProjectCard';
import { projects } from '@/data/projects';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const count = projects.length;
const wrap = (index: number) => (index + count) % count;
const control =
  'grid size-11 place-items-center rounded-full border border-line-strong text-content transition-colors hover:bg-accent-soft hover:text-accent';
const autoplayDelay = 4500;

function visibleCards() {
  if (window.matchMedia('(min-width: 64rem)').matches) return 3;
  return window.matchMedia('(min-width: 48rem)').matches ? 2 : 1;
}

export function Projects() {
  const rotationToggle = useRef<HTMLButtonElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const touch = useRef<React.Touch | null>(null);
  const inView = useInView(track);
  const reducedMotion = usePrefersReducedMotion();
  const [columns, setColumns] = useState(visibleCards);
  const [first, setFirst] = useState(0);
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);
  const [paused, setPaused] = useState(reducedMotion);
  const [hovered, setHovered] = useState(false);
  const [touching, setTouching] = useState(false);
  const autoplay = inView && !paused && !hovered && !touching;

  useEffect(() => {
    const resize = () => setColumns(visibleCards());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    if (reducedMotion) setPaused(true);
  }, [reducedMotion]);

  useEffect(() => {
    if (!autoplay || direction) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setDirection(1);
    }, autoplayDelay);
    return () => window.clearInterval(timer);
  }, [autoplay, direction]);

  // Rotate the same four cards after a forward slide or before a backward slide.
  // The track resets at the same visual position, including across the loop boundary.
  const start = direction === -1 ? wrap(first - 1) : first;
  const cards = [...projects.slice(start), ...projects.slice(0, start)];

  useLayoutEffect(() => {
    if (!direction || !track.current) return;
    const finish = () => {
      setFirst((index) => wrap(index + direction));
      setDirection(0);
    };
    if (reducedMotion) {
      finish();
      return;
    }
    const offset = 'translateX(-' + 100 / columns + '%)';
    const animation = track.current.animate(
      { transform: direction === 1 ? ['translateX(0)', offset] : [offset, 'translateX(0)'] },
      { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' },
    );
    animation.onfinish = finish;
    return () => animation.cancel();
  }, [direction, columns, reducedMotion]);

  return (
    <Section id="projects">
      <div
        role="region"
        aria-roledescription="carousel"
        tabIndex={-1}
        aria-label="Projects"
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={(e) => {
          if (
            e.target.closest('a') ||
            (!rotationToggle.current?.contains(e.target) && e.target.matches(':focus-visible'))
          )
            setPaused(true);
        }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          if (e.target instanceof HTMLElement && e.target.closest('a')) {
            e.currentTarget.focus({ preventScroll: true });
          }
          if (!direction) setDirection(e.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <SectionHeading
          id="projects"
          eyebrow="Projects"
          title="Things I have built"
          description="Four projects, each with the story behind it, what problem it solves, what it taught me, and what I would do differently next time."
          action={
            <div className="flex items-center gap-2">
              <span
                className="mr-2 font-mono text-sm text-content-muted tabular-nums"
                aria-live={autoplay ? 'off' : 'polite'}
                aria-atomic="true"
              >
                <span className="sr-only">{projects[first].name}, </span>
                <span className="text-accent">{String(first + 1).padStart(2, '0')}</span> /{' '}
                {String(count).padStart(2, '0')}
              </span>
              <button
                className={control}
                type="button"
                aria-label="Previous project"
                onClick={() => !direction && setDirection(-1)}
              >
                <ArrowLeft size={18} />
              </button>
              <button
                ref={rotationToggle}
                className={control}
                type="button"
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button
                className={control}
                type="button"
                aria-label="Next project"
                onClick={() => !direction && setDirection(1)}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          }
        />
        <Reveal className="mt-6 md:mt-12">
          <div
            className="-mx-2 overflow-x-clip px-2 touch-pan-y touch-pinch-zoom"
            onTouchStart={(e) => {
              touch.current = e.touches.length === 1 ? e.touches[0] : null;
              setTouching(true);
            }}
            onTouchCancel={() => {
              touch.current = null;
              setTouching(false);
            }}
            onTouchEnd={(e) => {
              setTouching(false);
              const origin = touch.current;
              touch.current = null;
              if (!origin || direction) return;
              const end = e.changedTouches[0];
              const dx = end.clientX - origin.clientX;
              if (
                Math.abs(dx) > 40 &&
                Math.abs(dx) > Math.abs(end.clientY - origin.clientY) * 1.4
              ) {
                setDirection(dx < 0 ? 1 : -1);
              }
            }}
          >
            <ul ref={track} className="-mr-6 flex">
              {cards.map((project, index) => (
                <li
                  key={project.slug}
                  className="shrink-0 pr-6"
                  style={{ width: 100 / columns + '%' }}
                  inert={index >= columns}
                >
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
