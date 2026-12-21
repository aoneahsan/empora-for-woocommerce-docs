import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useIsBrowser from '@docusaurus/useIsBrowser';
import { translate } from '@docusaurus/Translate';
import { EcosystemCard } from './Card';
import { useEcosystem } from './useEcosystem';
import styles from './styles.module.css';

/**
 * "More from Zaions" before the docs footer, the same band the product site draws:
 * 10 s a slide; hover, focus inside, the Pause button and a hidden tab hold it; reduced motion never starts
 * it. The position line is silent while it moves and polite while it waits. Its colours are the docs site's
 * own, turned over (a dark band on the light theme, a light one on the dark theme).
 */

const SLIDE_MS = 10_000;
const SETTLE_MS = 80;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

export default function EcosystemShowcase(): ReactNode {
  // The band is the main products; `/ecosystem` lists every one.
  const items = useEcosystem().cards.filter((product) => product.main);
  const total = items.length;
  const browser = useIsBrowser();
  const reduced = usePrefersReducedMotion();
  const trackRef = useRef<HTMLUListElement>(null);
  const [chosen, setChosen] = useState<'paused' | 'playing' | null>(null);
  const [hover, setHover] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [index, setIndex] = useState(0);
  const [said, setSaid] = useState('');

  const paused = browser && (chosen === null ? reduced : chosen === 'paused');
  const playing = browser && !paused && !hover && !focusWithin && !tabHidden;

  const step = useCallback((): number => {
    const track = trackRef.current;
    const first = track?.children[0];
    if (!track || !first) return 1;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    return first.getBoundingClientRect().width + gap;
  }, []);

  const go = useCallback(
    (target: number) => {
      const track = trackRef.current;
      if (!track) return;
      const perView = Math.max(1, Math.round((track.clientWidth + 1) / step()));
      const last = Math.max(0, total - perView);
      const to = target > last ? 0 : target < 0 ? last : target;
      const rtl = getComputedStyle(track).direction === 'rtl';
      track.scrollTo({ left: (rtl ? -1 : 1) * to * step(), behavior: reduced ? 'auto' : 'smooth' });
    },
    [reduced, step, total]
  );

  // The position follows the track, however it moved: arrows, timer, swipe or keyboard scroll.
  useEffect(() => {
    const track = trackRef.current;
    let settle: number | undefined;
    const onScroll = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (track) setIndex(Math.round(Math.abs(track.scrollLeft) / step()));
      }, SETTLE_MS);
    };
    track?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(settle);
      track?.removeEventListener('scroll', onScroll);
    };
  }, [step]);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // One timer at a time, restarted after every move, so a slide always gets its full 10 s.
  useEffect(() => {
    const timer = playing ? window.setTimeout(() => go(index + 1), SLIDE_MS) : undefined;
    return () => window.clearTimeout(timer);
  }, [playing, index, go]);

  if (total === 0) return null;

  const toggle = () => {
    const next = paused ? 'playing' : 'paused';
    setChosen(next);
    setSaid(
      next === 'paused'
        ? translate({ id: 'ecosystem.paused', message: 'Carousel paused.' })
        : translate({ id: 'ecosystem.playing', message: 'Carousel playing.' })
    );
  };

  return (
    <section
      className={styles.band}
      aria-roledescription="carousel"
      aria-label={translate({ id: 'ecosystem.title', message: 'More from Zaions' })}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
      }}
    >
      <div className={`container ${styles.bandIn}`}>
        <div className={styles.ledgerHead}>
          <h2>{translate({ id: 'ecosystem.title', message: 'More from Zaions' })}</h2>
          <Link to="/ecosystem" className={styles.seeAll}>
            {translate({ id: 'ecosystem.seeAll', message: 'See all products from Zaions' })}
          </Link>
        </div>
        <div className={styles.bar}>
          <p className={styles.sub}>
            {translate({
              id: 'ecosystem.subtitle',
              message:
                'Other products from the team behind Empora, with a line on each for the person who looks after a shop’s site.',
            })}
          </p>
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={translate({ id: 'ecosystem.previous', message: 'Previous product' })}
              onClick={() => go(index - 1)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <p className={styles.pos} aria-live={playing ? 'off' : 'polite'}>
              {translate(
                { id: 'ecosystem.position', message: '{current} of {total}' },
                { current: index + 1, total }
              )}
            </p>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={translate({ id: 'ecosystem.next', message: 'Next product' })}
              onClick={() => go(index + 1)}
            >
              <span aria-hidden="true">›</span>
            </button>
            <button
              type="button"
              className={styles.toggle}
              aria-label={
                paused
                  ? translate({ id: 'ecosystem.playLabel', message: 'Play the carousel' })
                  : translate({ id: 'ecosystem.pauseLabel', message: 'Pause the carousel' })
              }
              onClick={toggle}
            >
              <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
              {paused
                ? translate({ id: 'ecosystem.play', message: 'Play' })
                : translate({ id: 'ecosystem.pause', message: 'Pause' })}
            </button>
          </div>
        </div>
        <ul ref={trackRef} className={styles.track}>
          {items.map((product, position) => (
            <li key={product.id} className={styles.slide}>
              {/* The slide role sits inside the list item, so the list keeps its items. */}
              <div
                role="group"
                aria-roledescription="slide"
                aria-label={translate(
                  { id: 'ecosystem.slideLabel', message: '{current} of {total}: {name}' },
                  { current: position + 1, total, name: product.name }
                )}
              >
                <EcosystemCard product={product} level={3} eager={position === 0} />
              </div>
            </li>
          ))}
        </ul>
        <p role="status" aria-live="polite" className="sr-only">
          {said}
        </p>
      </div>
    </section>
  );
}
