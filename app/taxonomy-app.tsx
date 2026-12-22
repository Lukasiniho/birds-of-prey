'use client';

import RaptorApp from './raptor-app';
import TaxonomyFullscreen from '@/components/taxonomy-fullscreen';

/** The atlas opened directly on the taxonomy page. */
export default function TaxonomyApp({
  initialBirdId,
}: {
  initialBirdId: string;
}) {
  return (
    <RaptorApp
      initialBirdId={initialBirdId}
      taxonomyView={TaxonomyFullscreen}
    />
  );
}
