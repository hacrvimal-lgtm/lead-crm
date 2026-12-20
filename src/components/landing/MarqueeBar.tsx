const MARQUEE_PHRASE = 'LEARNING AH THALLI PODATHINGA';
const ITEMS_PER_TRACK = 6;

export function MarqueeBar() {
  const items = Array.from({ length: ITEMS_PER_TRACK }, (_, idx) => idx);

  return (
    <div
      aria-label={MARQUEE_PHRASE}
      className="w-full overflow-hidden border-y border-[#991B1B] bg-[#B91C1C] py-2.5 text-white select-none"
    >
      <div className="animate-marquee flex w-max">
        {[0, 1].map((trackIdx) => (
          <div
            key={trackIdx}
            aria-hidden={trackIdx === 1}
            className="flex shrink-0 items-center"
          >
            {items.map((itemIdx) => (
              <span
                key={itemIdx}
                className="inline-flex items-center gap-6 px-3 text-xs font-bold tracking-widest uppercase sm:text-sm"
              >
                <span>{MARQUEE_PHRASE}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
