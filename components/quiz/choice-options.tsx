'use client';
import { useI18n } from '@/components/i18n';
import { QuizIncorrectIcon } from '@/components/quiz/incorrect-icon';
import { cn } from '@/lib/utils';

import { Check } from '@/components/icons';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

/** The lettered answer list every single-choice quiz mode shares. */
export function QuizChoices({
  options,
  label,
  choice,
  correct,
  answered,
  onChange,
}: {
  options: string[];
  label: (option: string) => string;
  choice: string | null;
  correct: string;
  answered: boolean;
  onChange: (choice: string) => void;
}) {
  const { t } = useI18n();
  return (
    <RadioGroup
      className="q-options grid gap-3 q-answer-controls mt-auto pt-6 mb-0"
      value={choice ?? ''}
      onValueChange={(value) => onChange(String(value))}
      disabled={answered}
      aria-labelledby="q-question-title"
    >
      {options.map((option, index) => {
        const optionLabel = label(option);
        const isCorrect = answered && correct === option;
        const isWrong = answered && choice === option && !isCorrect;
        return (
          <label
            key={option}
            className="q-card q-option rounded-(--radius-control) relative min-h-[59px] flex gap-3 items-center py-3 px-4"
            data-selected={choice === option}
            data-correct={isCorrect}
            data-wrong={isWrong}
          >
            <span
              className="q-option-letter shrink-0 rounded-(--radius-small) bg-stage text-(length:--type-caption) text-muted-foreground grid place-items-center size-[26px]"
              aria-hidden="true"
            >
              {String.fromCharCode(65 + index)}
            </span>
            <span>
              <strong className="text-(length:--type-ui) font-(--weight-medium)">
                {optionLabel}
              </strong>
            </span>
            {/* The verdict sits left of the radio: the radio stays
                pinned to the edge instead of shifting when it appears. */}
            {isCorrect && (
              <Check
                className="q-option-correct shrink-0 ml-auto text-success"
                size={18}
                aria-label={t('Richtige Antwort')}
              />
            )}
            {isWrong && (
              <QuizIncorrectIcon
                className="q-option-wrong shrink-0 ml-auto text-danger"
                size={18}
                aria-label={t('Falsche Antwort')}
              />
            )}
            <RadioGroupItem
              className={cn('shrink-0', !isCorrect && !isWrong && 'ml-auto')}
              value={option}
              aria-label={optionLabel}
            />
          </label>
        );
      })}
    </RadioGroup>
  );
}
