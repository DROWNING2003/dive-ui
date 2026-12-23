"use client";

import {
  Deck,
  DeckCards,
  DeckEmpty,
  DeckItem,
} from "@/registry/default/blocks/deck";

const CARDS = [
  { id: 1, title: "Card 01", subtitle: "Swipe left or right", bg: "from-sky-500/90 to-indigo-600/90" },
  { id: 2, title: "Card 02", subtitle: "Base UI Primitives", bg: "from-emerald-500/90 to-teal-600/90" },
  { id: 3, title: "Card 03", subtitle: "Tailwind CSS v4", bg: "from-amber-500/90 to-orange-600/90" },
  { id: 4, title: "Card 04", subtitle: "Agent-Native Docs", bg: "from-violet-500/90 to-purple-600/90" },
];

export default function DeckDemo() {
  return (
    <div className="h-80 w-60">
      <Deck className="size-full">
        <DeckCards>
          {CARDS.map((card) => (
            <DeckItem className="overflow-hidden p-0" key={card.id}>
              <div
                className={`flex size-full select-none flex-col justify-end rounded-lg bg-gradient-to-br ${card.bg} p-5 text-white`}
              >
                <p className="font-semibold text-lg">{card.title}</p>
                <p className="text-white/80 text-xs">{card.subtitle}</p>
              </div>
            </DeckItem>
          ))}
        </DeckCards>
        <DeckEmpty />
      </Deck>
    </div>
  );
}
