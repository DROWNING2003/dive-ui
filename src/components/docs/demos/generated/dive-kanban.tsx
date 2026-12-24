"use client";

import { useState } from "react";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/registry/default/blocks/dive-kanban";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar";
import { DIVE_FEATURES, DIVE_STATUSES } from "../dive-roadmap-data";

const columns = [...DIVE_STATUSES];

const initialFeatures = DIVE_FEATURES.map((f) => ({
  id: f.id,
  name: f.name,
  startAt: f.startAt,
  endAt: f.endAt,
  column: f.status.id,
  owner: f.owner,
}));

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

export default function DiveKanbanDemo() {
  const [features, setFeatures] = useState(initialFeatures);

  return (
    <KanbanProvider
      columns={columns}
      data={features}
      onDataChange={setFeatures}
    >
      {(column) => (
        <KanbanBoard id={column.id} key={column.id}>
          <KanbanHeader>
            <div className="flex items-center gap-2">
              <div
                className="size-2 rounded-full"
                style={{ backgroundColor: column.color }}
              />
              <span>{column.name}</span>
            </div>
          </KanbanHeader>
          <KanbanCards id={column.id}>
            {(feature: (typeof features)[number]) => (
              <KanbanCard
                column={column.id}
                id={feature.id}
                key={feature.id}
                name={feature.name}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="m-0 flex-1 text-xs font-medium text-foreground">
                    {feature.name}
                  </p>
                  <Avatar className="size-4 shrink-0 bg-zinc-900 dark:bg-muted">
                    <AvatarImage
                      alt={feature.owner.name}
                      className="object-contain p-0.5"
                      src={feature.owner.image}
                    />
                    <AvatarFallback>
                      {feature.owner.name.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <p className="m-0 font-mono text-[11px] text-muted-foreground">
                  {`${shortDateFormatter.format(feature.startAt)} – ${shortDateFormatter.format(feature.endAt)}`}
                </p>
              </KanbanCard>
            )}
          </KanbanCards>
        </KanbanBoard>
      )}
    </KanbanProvider>
  );
}
