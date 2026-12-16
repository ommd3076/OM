import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MARQUEE_ART } from '../home/plateArt';
import { getShowcaseCard, PAGES, type ShowcaseCardData } from './pagesContent';

export function ProjectGridMain({
  slugs,
  showPills,
}: {
  readonly slugs: readonly string[];
  readonly showPills: boolean;
}) {
  const [activeFilter, setActiveFilter] = useState<string>(PAGES.filterAll);

  const cards = useMemo(
    () =>
      slugs
        .map((slug) => getShowcaseCard(slug))
        .filter((card): card is ShowcaseCardData => card !== null),
    [slugs],
  );

  const filters = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [PAGES.filterAll];
    for (const card of cards) {
      if (card.filter && !seen.has(card.filter)) {
        seen.add(card.filter);
        list.push(card.filter);
      }
    }
    return list;
  }, [cards]);

  const visibleCards = useMemo(() => {
    if (!showPills || activeFilter === PAGES.filterAll) return cards;
    return cards.filter((card) => card.filter === activeFilter);
  }, [activeFilter, cards, showPills]);

  return (
    <div>
      {showPills ? (
        <div
          role="group"
          aria-label={PAGES.filterLabel}
          className="pages-pills"
        >
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className="pages-pill"
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      ) : null}

      {visibleCards.length === 0 ? (
        <p className="pages-lead">{PAGES.projects.emptyFilter}</p>
      ) : (
        <div className="pages-grid">
          {visibleCards.map((card) => {
            const Art = MARQUEE_ART[card.slug];
            return (
              <Link
                key={card.slug}
                to={`/projects/${card.slug}`}
                className="pages-card"
              >
                <div className="pages-card-plate" aria-hidden="true">
                  {Art ? <Art /> : null}
                </div>
                <span className="pages-card-meta">{card.entryNumber}</span>
                <h3 className="pages-card-title">{card.title}</h3>
                <p className="pages-card-sub">{card.subtitle}</p>
                <span className="pages-card-meta">{card.categoryTag}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
