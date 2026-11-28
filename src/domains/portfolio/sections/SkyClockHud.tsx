import React, { useEffect, useState } from 'react';

const ENGLISH_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const LIVE_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

/**
 * Ambient top-right sky HUD displaying real-time HH:MM:SS (tabular numerals) and full date in English.
 * Isolated in its own component so the 1Hz tick never re-renders the 3D stage or route outlet.
 */
export default function SkyClockHud() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(timerId);
  }, []);

  const timeLabel = LIVE_TIME_FORMATTER.format(now);
  const dateLabel = ENGLISH_DATE_FORMATTER.format(now);

  return (
    <aside
      aria-label="Current date and time"
      className="fixed top-[92px] sm:top-[74px] inset-x-0 z-20 pointer-events-none"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex justify-end">
        <time
          dateTime={now.toISOString()}
          className="flex flex-col items-end text-right select-none drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)]"
        >
          <span className="font-mono text-lg sm:text-2xl font-light tracking-wider text-[#FAF6EE] tabular-nums leading-none">
            {timeLabel}
          </span>
          <span className="mt-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.04em] text-[#FAF6EE]/75">
            {dateLabel}
          </span>
        </time>
      </div>
    </aside>
  );
}
