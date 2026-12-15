/**
 * CardRow: a horizontal, scrollable row of items with a heading and arrows.
 *
 * Part of the presentation layer, and UI only: it knows nothing about titles,
 * the API or loading. The caller passes the items and says how to draw one,
 * so the same row works for titles, bookmarks and genre links.
 *
 * Scrolling is the browser's own (overflow-x + scroll-snap), so touch,
 * trackpad and keyboard scrolling work without extra code. The arrows only
 * call `scrollBy()` and are hidden at either end.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import "./CardRow.css";

interface CardRowProps<T> {
  /** Shown above the row, e.g. `New releases`. */
  heading: string;
  /** The items to show, in order. */
  items: readonly T[];
  /** A unique, stable key for one item, e.g. its id. */
  getKey: (item: T) => string;
  /** Draws one item, e.g. as a `TitleCard`. */
  renderItem: (item: T) => ReactNode;
  /** Optional "See all" link next to the heading, e.g. `/movies/Comedy`. */
  seeAllTo?: string;
  /** Text of the `seeAllTo` link; defaults to `See all`. */
  seeAllLabel?: string;
  /** Shows grey placeholder cards while the items are on their way. */
  loading?: boolean;
  /** Shows this message instead of the items. */
  error?: string | null;
  /** Shown when there are no items. */
  emptyText?: string;
}

/** Number of grey placeholder cards shown while loading. */
const SKELETON_COUNT = 6;

function CardRow<T>({
  heading, items, getKey, renderItem, seeAllTo, seeAllLabel = "See all",
  loading = false, error = null, emptyText = "Nothing here yet.",
}: CardRowProps<T>) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  /** Works out whether there is anything left to scroll to on either side. */
  function updateArrows() {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    // -1: scrollLeft can be a fraction of a pixel short of the end.
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }

  // Recheck when the items arrive and whenever the row changes size.
  useEffect(() => {
    updateArrows();
    const el = trackRef.current;
    if (!el) return;
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);
    return () => observer.disconnect();
  }, [items, loading]);

  /** Scrolls almost one full view, so the last visible card stays in sight. */
  function scroll(direction: -1 | 1) {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  }

  // An error, or the empty text once loading is done.
  const message = error || (!loading && items.length === 0 ? emptyText : null);

  return (
    <section className="CardRow" aria-label={heading}>
      <div className="CardRow-header">
        <h2 className="CardRow-heading">{heading}</h2>
        {seeAllTo && <Link to={seeAllTo} className="CardRow-see-all">{seeAllLabel}</Link>}
      </div>

      <div className="CardRow-body">
        {canScrollLeft && (
          <button type="button" className="CardRow-arrow CardRow-arrow-left"
                  aria-label={`Scroll ${heading} left`} onClick={() => scroll(-1)}>‹</button>
        )}
        {message && <p className="CardRow-message">{message}</p>}
        {!message && (
          <ul className="CardRow-track" ref={trackRef} onScroll={updateArrows}>
            {loading
              ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
                  <li key={i} className="CardRow-item"><div className="CardRow-skeleton" /></li>
                ))
              : items.map(item => (
                  <li key={getKey(item)} className="CardRow-item">{renderItem(item)}</li>
                ))}
          </ul>
        )}
        {canScrollRight && (
          <button type="button" className="CardRow-arrow CardRow-arrow-right"
                  aria-label={`Scroll ${heading} right`} onClick={() => scroll(1)}>›</button>
        )}
      </div>
    </section>
  );
}

export default CardRow;