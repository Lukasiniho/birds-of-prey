'use client';

import type { ReactNode } from 'react';
import { birds } from '@/lib/birds';
import { useI18n } from '@/components/i18n';
import { localePath } from '@/lib/i18n';
import { Info } from '@/components/icons';
import { birdTaxonomyHref } from '@/lib/bird-routes';

const byId = new Map(birds.map((bird) => [bird.id, bird]));

export function TaxonomyTrigger({
  selected,
  onOpen,
  children,
}: {
  selected: string;
  onOpen: () => void;
  children: ReactNode;
}) {
  const { locale, t } = useI18n();
  const bird = byId.get(selected)!;
  return (
    <a
      id="taxonomy-trigger"
      href={localePath(birdTaxonomyHref(bird), locale)}
      className="relative z-1 after:content-[''] after:absolute after:-top-1 after:-bottom-3 after:left-0 after:-right-8 inline-block max-w-full rounded-(--radius-control) hover:bg-hover"
      aria-label={t('Systematik von {name} öffnen', { name: t(bird.name) })}
      title={t('Systematik öffnen')}
      onClick={(event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        onOpen();
      }}
    >
      <span className="t-stagger-line t-stagger-line--2 relative">
        {children}
        {/* Source Serif's visible letters sit below the line-box center.
            The optical offset leaves the name's spacing and reveal intact. */}
        <Info className="absolute left-full top-1/2 ml-2 mt-half size-5 -translate-y-1/2 text-primary" />
      </span>
    </a>
  );
}
