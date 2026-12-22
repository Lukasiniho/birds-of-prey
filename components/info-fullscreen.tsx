'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import {
  ArrowLeftDuotone,
  ArrowRightDuotone,
  CornersOut as Expand,
} from '@/components/icons';
import { FullscreenPage } from '@/components/fullscreen-page';
import { SurfaceHeader, SurfaceBody } from '@/components/surface';
import { CloseLink } from '@/components/close-control';
import {
  SpeciesCommonName,
  SpeciesScientificName,
} from '@/components/species-name';
import { ArtImage } from '@/components/art-image';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useI18n } from '@/components/i18n';

export type InfoColumn = { value: string; label: string; content: ReactNode };

/* Die Blätterpfeile stehen neben Schließen und übernehmen dessen Maß:
 * 40-px-Kontrollfläche, Strukturrahmen, 20-px-Icon. */
const stepGeometry =
  'size-(--control-height) border-(length:--border-structure) border-border bg-background hover:bg-(--hover)';

function ViewLink({
  href,
  label,
  onNavigate,
  children,
  className,
  small = false,
}: {
  href: string;
  label: string;
  onNavigate: () => void;
  children: ReactNode;
  className?: string;
  small?: boolean;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className={cn(
        buttonVariants({ variant: 'ghost', size: small ? 'icon-sm' : 'icon' }),
        className,
      )}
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
        onNavigate();
      }}
    >
      {children}
    </a>
  );
}

export function InfoFullscreenTrigger({
  name,
  href,
  onOpen,
}: {
  name: string;
  href: string;
  onOpen: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="info-expand-slot ml-auto flex h-(--control-height) items-center pb-[9px] to-tablet:hidden">
      <ViewLink
        href={href}
        label={t('Informationen zum {name} im Vollbild öffnen', {
          name: t(name),
        })}
        onNavigate={onOpen}
        className="info-expand"
        small
      >
        <Expand />
      </ViewLink>
    </div>
  );
}

/* Die Info-Spalte zeigt immer nur einen der drei Reiter. Im Vollbild liegen
 * sie nebeneinander, damit sich Steckbrief, Nahrung und Vorkommen einer Art
 * ohne Umschalten vergleichen lassen; unter Tablet-Breite bleiben sie
 * untereinander, weil drei Spalten dort keine lesbare Zeile mehr ergeben. */
export function InfoFullscreen({
  name,
  latin,
  portrait,
  measurements,
  columns,
  onStep,
  picker,
  atlasHref,
  previousHref,
  nextHref,
  onClose,
}: {
  name: string;
  latin: string;
  portrait?: string;
  measurements?: ReactNode;
  columns: InfoColumn[];
  /** Klappmenü über alle Arten, sitzt am Namen. */
  picker?: ReactNode;
  /** Blättert zur vorigen (-1) oder nächsten (+1) Art der Artenliste. */
  onStep: (delta: number) => void;
  atlasHref: string;
  previousHref: string;
  nextHref: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const pageRef = useRef<HTMLElement>(null);
  useEffect(() => {
    pageRef.current?.focus();
    // Direct visits do not mount SiteHeader, which normally restores the theme.
    try {
      const theme = localStorage.getItem('raptor:theme');
      if (theme === 'dark' || theme === 'light')
        document.documentElement.dataset.theme = theme;
    } catch {}
  }, []);
  // Am Dokument statt am Popup: der Fokus kann beim Blättern in einem der
  // Bedienelemente stehen, deren eigene Pfeiltasten das Ereignis sonst
  // abfangen, bevor es die Karte erreicht.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]'))
        return;
      // Nested maps, menus and popovers keep their own keyboard controls.
      if (
        document.querySelector(
          '[role="dialog"], [role="listbox"], [role="menu"], [data-slot="popover-content"]',
        )
      )
        return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      const delta =
        event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      if (!delta) return;
      event.preventDefault();
      onStep(delta);
    }
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [onStep, onClose]);
  return (
    <FullscreenPage
      ref={pageRef}
      tabIndex={-1}
      id="main-content"
      aria-label={t('Informationen zum {name}', { name: t(name) })}
    >
      {/* Kopfzeile wie im Atlas: Porträt, Namenspaar — und rechts daneben
            dieselbe Maßleiste, nur auf Kopfzeilenbreite geschrumpft. */}
      <SurfaceHeader
        actions={
          <>
            {/* Blättern steuert die Seite, nicht den Namen: die Pfeile stehen
                deshalb bei Schließen, im selben Abstand wie alle Aktionen. */}
            <ViewLink
              href={previousHref}
              label={t('Vorige Art')}
              onNavigate={() => onStep(-1)}
              className={stepGeometry}
            >
              <ArrowLeftDuotone
                className="size-5"
                style={{ color: 'var(--main-color)' }}
              />
            </ViewLink>
            <ViewLink
              href={nextHref}
              label={t('Nächste Art')}
              onNavigate={() => onStep(1)}
              className={stepGeometry}
            >
              <ArrowRightDuotone
                className="size-5"
                style={{ color: 'var(--main-color)' }}
              />
            </ViewLink>
            <CloseLink
              href={atlasHref}
              label={t('Vollbild schließen')}
              onNavigate={onClose}
            />
          </>
        }
      >
        {/* Die Maßleiste steht mittig auf der Seite, nicht im Rest neben dem
            Namen: die Kopfzeile reicht dafür unter die Aktionsspalte, deren
            Breite die leere rechte Spur mindestens freihält. */}
        <div className="info-fullscreen-head grid grid-cols-[minmax(0,1fr)] items-start gap-4 min-w-0 [--info-actions:calc(3*var(--control-height)+2*var(--space-8)+var(--space-16))] from-tablet:grid-cols-[minmax(max-content,1fr)_minmax(0,560px)_minmax(var(--info-actions),1fr)] from-tablet:to-compact:flex from-tablet:to-compact:flex-wrap from-compact:mr-[calc(-1*var(--info-actions))] to-phone:mr-[calc(-1*var(--info-actions))]">
          {/* Die Maßleiste beginnt oben, auf einer Linie mit den Aktionen.
              Das Porträt misst genau ihre Höhe (72 px), Porträt und Name
              zentrieren sich darin. Bis 980 px rutscht sie unter lange Namen,
              statt zwischen ihnen und den Aktionen zerdrückt zu werden. */}
          <div className="flex min-w-0 self-stretch items-center gap-3 to-phone:flex-wrap to-phone:gap-2">
            {/* Größer als die Listenporträts: hier ist das Bild der Titel der
                Seite und nicht die Marke einer Zeile. */}
            {portrait && (
              <ArtImage
                className="block size-18 shrink-0 object-contain to-phone:size-(--species-row-portrait)"
                src={portrait}
                alt=""
                width={72}
                height={72}
                displayWidth={72}
              />
            )}
            {/* Buchstäblich der Namenskasten der Artenliste: gleiche Klasse,
                gleiche Variante, gleiche Rollen. */}
            <div className="species-row-name flex min-w-0 flex-col to-phone:basis-full">
              {/* Der Haken folgt dem deutschen Namen, nicht dem oft breiteren
                  lateinischen, und hängt an dessen erster Zeile: er bekommt
                  deren Zeilenhöhe und zentriert sich darin. */}
              <div className="flex min-w-0 items-start">
                <SpeciesCommonName as="h1" variant="big" className="min-w-0">
                  {t(name)}
                </SpeciesCommonName>
                <span className="flex h-[calc(var(--type-heading)*var(--leading-heading))] shrink-0 items-center">
                  {picker}
                </span>
              </div>
              <SpeciesScientificName variant="big">
                {latin}
              </SpeciesScientificName>
            </div>
          </div>
          {measurements && (
            <div className="info-fullscreen-measurements [container:info-measurements/inline-size] min-w-0 w-full from-tablet:to-compact:w-auto from-tablet:to-compact:flex-[1_0_320px] to-tablet:hidden">
              {measurements}
            </div>
          )}
        </div>
      </SurfaceHeader>
      {/* Die Spalten trennt eine Linie in der Mitte ihres Zwischenraums, nicht
            nur Luft — nebeneinander laufende Fließtexte verschwimmen sonst. */}
      <SurfaceBody className="info-fullscreen-columns flex-1 grid grid-cols-3 min-h-0 to-tablet:grid-cols-1 to-tablet:auto-rows-max to-tablet:overflow-y-auto">
        {columns.map(({ value, label, content }) => (
          <section
            className="info-fullscreen-column flex flex-col min-w-0 min-h-0 gap-(--rail-content-gap) px-(--space-24) first:pl-0 last:pr-0 [&+section]:border-l-(length:--border-structure) to-tablet:shrink-0 to-tablet:px-0 to-tablet:[&+section]:border-l-0 to-tablet:[&+section]:mt-(--rail-section-gap)"
            key={value}
            aria-label={t(label)}
          >
            <h2 className="info-fullscreen-heading shrink-0 font-(family-name:--font-stack-body) text-(length:--type-caption) font-(--weight-semibold) leading-(--leading-none) tracking-(--tracking-caps) uppercase text-(--main-color) pb-3 border-b-(length:--border-structure)">
              {t(label)}
            </h2>
            <div className="info-fullscreen-scroll min-w-0 text-(length:--type-body) leading-(--leading-relaxed) from-tablet:min-h-0 from-tablet:flex-1 from-tablet:overflow-y-auto from-tablet:overscroll-contain from-tablet:[scrollbar-width:thin] from-tablet:[scrollbar-color:var(--border)_transparent]">
              {content}
            </div>
          </section>
        ))}
      </SurfaceBody>
    </FullscreenPage>
  );
}
