import { FactTooltip } from '@/components/fact-tooltip';
import { ConservationTooltip } from '@/components/conservation-tooltip';
import { MovementTooltip } from '@/components/movement-tooltip';
import { ActivityTooltip } from '@/components/activity-tooltip';
import { conservationLabels, speciesFacts } from '@/lib/species-facts';
import { falconryBirds } from '@/lib/falconry';
import { FalconryTooltip } from '@/components/falconry-tooltip';
import { useI18n } from '@/components/i18n';

import {
  HandFist,
  HourglassMedium,
  Egg,
  WarningCircle,
  SunHorizon,
  Compass,
} from '@/components/icons';

const factIcons = {
  'hourglass-medium': HourglassMedium,
  egg: Egg,
  'warning-circle': WarningCircle,
  'sun-horizon': SunHorizon,
  compass: Compass,
} as const;

export function SpeciesFacts({ speciesId }: { speciesId: string }) {
  const { t } = useI18n();
  const facts = speciesFacts[speciesId];
  const falconry = falconryBirds[speciesId];
  if (!facts) return null;
  const rows = [
    {
      label: t('Lebenserwartung'),
      icon: 'hourglass-medium' as const,
      value: t(facts.lifespan.value),
      context: facts.lifespan.context && t(facts.lifespan.context),
    },
    {
      label: t('Gelegegröße'),
      icon: 'egg' as const,
      value: t(facts.clutch.value),
    },
    {
      label: t('Gefährdung weltweit'),
      icon: 'warning-circle' as const,
      value: t(conservationLabels[facts.conservation.code]),
    },
    {
      label: t('Aktivitätszeit'),
      icon: 'sun-horizon' as const,
      value: t(facts.activity.value),
    },
    {
      label: t('Zugverhalten'),
      icon: 'compass' as const,
      value: t(facts.movement.value),
    },
  ];
  // Labels wrap before values do: they carry nearly all of the shrinking.
  return (
    <dl
      className="species-facts font-(family-name:--font-stack-body) text-(length:--type-body) leading-(--leading-compact) grid gap-(--rail-caption-gap) m-0"
      aria-label={t('Wesentliche Artinformationen')}
    >
      {rows.map(({ label, icon, value, context }) => {
        const Icon = factIcons[icon];
        return (
          <div
            className="species-fact flex items-start justify-between gap-2"
            key={label}
          >
            <dt className="flex shrink-[99999] items-baseline gap-2 text-muted-foreground">
              <Icon
                className="size-4 flex-none self-start mt-half"
                style={{ color: 'var(--main-color)' }}
              />
              <span>{label}</span>
            </dt>
            <dd className="min-w-0 m-0 text-right font-(--weight-semibold) wrap-anywhere">
              {icon === 'warning-circle' ? (
                <ConservationTooltip
                  key={speciesId}
                  code={facts.conservation.code}
                />
              ) : icon === 'compass' ? (
                <MovementTooltip key={speciesId} fact={facts.movement} />
              ) : icon === 'sun-horizon' ? (
                <ActivityTooltip key={speciesId} fact={facts.activity} />
              ) : context ? (
                <FactTooltip
                  key={speciesId}
                  value={value}
                  describe={t('{value}: {label} erklären', { value, label })}
                  variant="compact"
                >
                  {context}
                </FactTooltip>
              ) : (
                value
              )}
            </dd>
          </div>
        );
      })}
      {falconry && (
        <div className="species-fact flex items-start justify-between gap-2">
          <dt className="flex shrink-[99999] items-baseline gap-2 text-muted-foreground">
            <HandFist
              className="size-4 flex-none self-start mt-half"
              style={{ color: 'var(--main-color)' }}
            />
            <span>{t('Falknerei')}</span>
          </dt>
          <dd className="min-w-0 m-0 text-right font-(--weight-semibold) wrap-anywhere">
            <FalconryTooltip key={speciesId} bird={falconry} />
          </dd>
        </div>
      )}
    </dl>
  );
}
