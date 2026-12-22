import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/components/i18n';

/** Stage width controls the columns; fixed rows reserve the largest label and
 * value so switching species cannot move the centred call button. Each cell
 * centres its natural label/value stack inside that reserved height. */
export function MeasurementStrip({
  withAudio,
  children,
}: {
  withAudio: boolean;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <section
      aria-label={t('Größe und Gewicht')}
      data-with-audio={withAudio}
      className={cn(
        'measurements specimen-measurements grid gap-0 shrink-0 self-center max-w-[760px] rounded-(--radius-surface) border-(length:--border-structure) border-(--line-tint) bg-(--atlas-measurement-surface) w-[calc(100%-56px)] mt-2 mx-[28px] py-2 to-phone:w-[calc(100%-40px)] to-phone:mx-5',
        '[&>div+div]:relative [&>div+div]:before:absolute [&>div+div]:before:inset-y-2 [&>div+div]:before:left-0 [&>div+div]:before:border-l-(length:--border-structure) [&>div+div]:before:border-border [&>div+div]:before:pointer-events-none',
        withAudio
          ? '[--call-column:minmax(88px,0.75fr)] stage-compact:[--call-column:clamp(56px,calc(100vw-310px),68px)] grid-cols-[repeat(3,minmax(0,1fr))_var(--call-column)] stage-small:grid-cols-[repeat(2,minmax(0,1fr))_var(--call-column)] grid-rows-[calc(var(--space-24)+var(--space-2)+var(--type-metric)*var(--leading-normal))] [&>.measurement-cell]:min-h-0 px-0 items-stretch'
          : 'grid-cols-3 to-phone:grid-cols-1 stage-small:grid-cols-2 px-3 to-phone:px-6 to-phone:[&>div+div]:before:hidden to-phone:[&>div+div]:border-t-(length:--border-structure) to-phone:[&>div+div]:mt-4 to-phone:[&>div+div]:pt-4',
      )}
    >
      {children}
    </section>
  );
}
