import type { Locale, OpeningFamily } from '../types/chess';
import { t } from '../i18n/translations';

interface Props {
  opening: OpeningFamily;
  selectedVariationId: string;
  learnedVariationIds: string[];
  locale: Locale;
  onSelectVariation: (variationId: string) => void;
  onClose: () => void;
  onAction: (screen: 'study' | 'memorize') => void;
}

export function OpeningPickerSheet({
  opening,
  selectedVariationId,
  learnedVariationIds,
  locale,
  onSelectVariation,
  onClose,
  onAction,
}: Props) {
  const learnedCount = learnedVariationIds.length;
  const selectedVariation = opening.variations.find((variation) => variation.id === selectedVariationId);
  const trainingColor = selectedVariation?.color ?? opening.color ?? 'w';
  const progress = opening.variations.length
    ? learnedCount / opening.variations.length * 100
    : 0;

  return (
    <div
      className="opening-sheet-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="opening-picker-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="opening-picker-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
        }}
      >
        <div className="opening-sheet-handle" aria-hidden="true" />
        <header className="opening-sheet-header">
          <span
            className="opening-sheet-progress-ring"
            style={{ background: `conic-gradient(#56896c ${progress}%, #e8e5de ${progress}% 100%)` }}
            aria-hidden="true"
          >
            <span>{learnedCount}</span>
          </span>
          <div className="opening-sheet-title">
            <h2 id="opening-picker-title">{opening.name}{trainingColor === 'w' ? ' - WHITE' : ' - BLACK'}</h2>
            <p>{t(locale, 'opening_lines_learned', { learned: learnedCount, total: opening.variations.length })}</p>
          </div>
          <span className="eco opening-sheet-eco">{opening.eco}</span>
          <button className="opening-sheet-close" type="button" onClick={onClose} aria-label={t(locale, 'close')} autoFocus>
            ×
          </button>
        </header>

        <div className="opening-variation-options" role="group" aria-label={t(locale, 'select_variation')}>
          {opening.variations.map((variation, index) => {
            const learned = learnedVariationIds.includes(variation.id);
            const selected = variation.id === selectedVariationId;
            return (
              <button
                className={`opening-variation-option${selected ? ' selected' : ''}`}
                type="button"
                aria-pressed={selected}
                key={variation.id}
                onClick={() => onSelectVariation(variation.id)}
              >
                <span className="opening-variation-number">{index + 1}.</span>
                <span className="opening-variation-copy">
                  <strong>{variation.name}</strong>
                  <small>{t(locale, learned ? 'opening_line_learned' : 'opening_line_not_learned')}</small>
                </span>
                <span className={`opening-variation-status${learned ? ' learned' : ''}`} aria-hidden="true">
                  {learned ? '✓' : ''}
                </span>
              </button>
            );
          })}
        </div>

        <footer className="opening-sheet-actions">
          <button className="secondary-cta" type="button" onClick={() => onAction('study')}>
            {t(locale, 'study_line')}
          </button>
          <button className="primary-cta" type="button" onClick={() => onAction('memorize')}>
            {t(locale, 'practice_line')}
          </button>
        </footer>
      </section>
    </div>
  );
}
