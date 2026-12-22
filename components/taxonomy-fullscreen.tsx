'use client';

import { useEffect, useMemo, useRef } from 'react';
import { taxonomyRoot } from '@/lib/taxonomy';
import { useI18n } from '@/components/i18n';
import { currentUrl } from '@/lib/i18n';
import { taxonomyPathForSearch, taxonomySearch } from '@/lib/taxonomy-routes';
import { TaxonomyTree } from '@/components/taxonomy-tree';
import { TaxonomyMobileTree } from '@/components/taxonomy-mobile-tree';
import { FullscreenPage } from '@/components/fullscreen-page';
import { SurfaceHeader, SurfaceBody } from '@/components/surface';
import { CloseLink } from '@/components/close-control';

function TaxonomyExplorer({
  selected,
  onSelect,
  path,
  onPathChange,
}: {
  selected: string;
  onSelect: (id: string) => void;
  path: string[];
  onPathChange: (path: string[]) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-0 min-w-0 flex-col gap-3">
      <p className="text-(length:--type-caption) text-muted-foreground">
        {t('{atlas} im Atlas · {total} Arten insgesamt', {
          atlas: taxonomyRoot.atlasCount,
          total: taxonomyRoot.totalCount,
        })}
      </p>
      <div className="flex min-h-0 flex-1">
        <TaxonomyMobileTree
          selected={selected}
          onSelect={onSelect}
          path={path}
          onPathChange={onPathChange}
        />
        <TaxonomyTree
          selected={selected}
          onSelect={onSelect}
          path={path}
          onPathChange={onPathChange}
        />
      </div>
      <p className="text-(length:--type-caption) text-muted-foreground">
        {t('Systematik:')}{' '}
        <a
          className="text-primary"
          href="https://doi.org/10.2173/avilist.v2025b"
          target="_blank"
          rel="noreferrer"
        >
          AviList v2025b
        </a>{' '}
        (CC BY 4.0) · {t('Deutsche Namen:')}{' '}
        <a
          className="text-primary"
          href="https://github.com/tphakala/openfauna"
          target="_blank"
          rel="noreferrer"
        >
          OpenFauna / BirdNET, Cornell Lab & IOC
        </a>{' '}
        (CC BY-SA 4.0).
      </p>
    </div>
  );
}

export type TaxonomyFullscreenProps = {
  selected: string;
  onSelect: (id: string) => void;
  /** Query string that names the open branch. */
  search: string;
  onSearchChange: (search: string) => void;
  atlasHref: string;
  onClose: () => void;
};

/** Loaded on demand from the atlas: it carries the whole taxonomy. */
export default function TaxonomyFullscreen({
  selected,
  onSelect,
  search,
  onSearchChange,
  atlasHref,
  onClose,
}: TaxonomyFullscreenProps) {
  const { t } = useI18n();
  const path = useMemo(
    () => taxonomyPathForSearch(search, selected),
    [search, selected],
  );
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    page.current?.focus();
  }, []);
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.key !== 'Escape') return;
      event.preventDefault();
      onClose();
    }
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [onClose]);
  return (
    <FullscreenPage
      ref={page}
      tabIndex={-1}
      id="main-content"
      aria-labelledby="taxonomy-title"
    >
      <SurfaceHeader
        actions={
          <CloseLink
            href={atlasHref}
            label={t('Systematik schließen')}
            onNavigate={onClose}
          />
        }
        description={
          <p className="text-(length:--type-body) text-muted-foreground">
            {t(
              'Von der Ordnung bis zur Art. Äste aufklappen und Arten mit Porträt im Atlas öffnen.',
            )}
          </p>
        }
      >
        <h1
          id="taxonomy-title"
          className="page-title font-(family-name:--font-stack-display) text-(length:--type-page-title) font-(--weight-semibold) leading-(--leading-display) tracking-(--tracking-tight)"
        >
          {t('Systematik der Vögel')}
        </h1>
      </SurfaceHeader>
      <SurfaceBody className="flex min-h-0 flex-1 flex-col">
        <TaxonomyExplorer
          selected={selected}
          onSelect={onSelect}
          path={path}
          onPathChange={(branch) =>
            onSearchChange(
              taxonomySearch(currentUrl().search, branch, selected),
            )
          }
        />
      </SurfaceBody>
    </FullscreenPage>
  );
}
