"use client";

import { useState } from "react";
import type { DragEndEvent } from "@/registry/default/blocks/list";
import {
  ListGroup,
  ListHeader,
  ListItem,
  ListItems,
  ListProvider,
} from "@/registry/default/blocks/list";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar";
import { DIVE_FEATURES, DIVE_STATUSES } from "../dive-roadmap-data";

export default function ListDemo() {
  const [features, setFeatures] = useState(DIVE_FEATURES);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const status = DIVE_STATUSES.find((item) => item.name === over.id);
    if (!status) return;

    setFeatures((prev) =>
      prev.map((feature) =>
        feature.id === active.id ? { ...feature, status } : feature,
      ),
    );
  };

  return (
    <ListProvider onDragEnd={handleDragEnd}>
      {DIVE_STATUSES.map((status) => (
        <ListGroup id={status.name} key={status.name}>
          <ListHeader color={status.color} name={status.name} />
          <ListItems>
            {features
              .filter((feature) => feature.status.name === status.name)
              .map((feature, index) => (
                <ListItem
                  id={feature.id}
                  index={index}
                  key={feature.id}
                  name={feature.name}
                  parent={feature.status.name}
                >
                  <div
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: feature.status.color }}
                  />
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
                </ListItem>
              ))}
          </ListItems>
        </ListGroup>
      ))}
    </ListProvider>
  );
}
