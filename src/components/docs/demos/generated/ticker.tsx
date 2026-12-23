"use client";

import {
  Ticker,
  TickerIcon,
  TickerPrice,
  TickerPriceChange,
  TickerSymbol,
} from "@/registry/default/blocks/ticker";

const QUOTES = [
  { symbol: "GOOG", price: 175.41, change: 2.13, color: "#4285F4" },
  { symbol: "NVDA", price: 138.25, change: 4.62, color: "#76B900" },
  { symbol: "AAPL", price: 228.12, change: -1.08, color: "#A2AAAD" },
];

export default function TickerDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      {QUOTES.map((q) => (
        <Ticker
          key={q.symbol}
          className="rounded-full border bg-card px-3 py-1.5 text-sm shadow-2xs transition-colors hover:bg-accent/50"
        >
          <TickerIcon className="flex size-6 items-center justify-center border-0">
            <span
              className="flex size-full items-center justify-center font-bold text-[10px] text-white"
              style={{ backgroundColor: q.color }}
            >
              {q.symbol.slice(0, 2)}
            </span>
          </TickerIcon>
          <TickerSymbol symbol={q.symbol} />
          <TickerPrice price={q.price} />
          <TickerPriceChange change={q.change} />
        </Ticker>
      ))}
    </div>
  );
}
