import type { Metadata } from 'next';
import { SectionPlaceholder } from '@/components/section-placeholder';
import { serverTranslator } from '@/lib/i18n/en';

const t = serverTranslator('en');

// app/not-found.tsx always renders in the German layout. The English site
// lifts `en/404.html` to its root, where it replaces that German page.
export const metadata: Metadata = {
  title: t('Seite nicht gefunden'),
  robots: { index: false },
};

export default function EnglishNotFound() {
  return (
    <SectionPlaceholder
      section="birds"
      title={t('Seite nicht gefunden')}
      description={t(
        'Diese Seite gibt es nicht oder nicht mehr. Über die Artenliste, das Wissen oder das Quiz geht es weiter.',
      )}
    />
  );
}
