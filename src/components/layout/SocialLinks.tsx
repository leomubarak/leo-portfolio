import { cn } from '@/lib/cn';
import { activeSocialLinks } from '@/data/socialLinks';
import { SocialIcon } from '@/components/brand/SocialIcon';

interface SocialLinksProps {
  className?: string;
  size?: 'sm' | 'md';
  withLabels?: boolean;
}

export function SocialLinks({ className, size = 'md', withLabels = false }: SocialLinksProps) {
  if (activeSocialLinks.length === 0) {
    return import.meta.env.DEV ? (
      <p className={cn('rounded-full border border-dashed border-line-strong px-3 py-1.5', 'font-mono text-[11px] text-content-subtle', className)}>
        Add your profile URLs in src/data/socialLinks.ts
      </p>
    ) : null;
  }

  return (
    <ul className={cn('flex flex-wrap items-center gap-2', className)}>
      {activeSocialLinks.map((link) => (
        <li key={link.platform}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label} (opens in a new tab)`}
            className={cn(
              'group/social relative inline-flex items-center gap-2 rounded-full border border-line',
              'bg-surface-raised text-content-muted transition-colors duration-200',
              'hover:border-line-strong hover:text-content',
              withLabels ? 'px-3 py-2 text-sm' : 'justify-center',
              !withLabels && (size === 'sm' ? 'size-9' : 'size-10'),
            )}
          >
            <SocialIcon platform={link.platform} size={size === 'sm' ? 16 : 18} />
            {withLabels ? (
              <span>{link.label}</span>
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 rounded-lg border border-line-strong bg-surface-raised px-2.5 py-1 text-xs font-medium whitespace-nowrap text-content shadow-raised group-hover/social:visible group-focus-visible/social:visible"
              >
                {link.label}
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
