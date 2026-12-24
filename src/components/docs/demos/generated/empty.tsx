"use client";

import { BookOpenIcon, PlugIcon, PlusIcon } from "lucide-react";
import { Button } from "@/registry/default/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/default/ui/empty";

export default function EmptyDemo() {
  return (
    <Empty className="max-w-md" variant="tray">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <PlugIcon />
        </EmptyMedia>
        <EmptyTitle>No MCP servers connected</EmptyTitle>
        <EmptyDescription>
          Connect a Model Context Protocol server to expose tools, resources,
          and prompts to your workspace.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            className="rounded-full before:rounded-full px-3.5"
            size="sm"
          >
            <PlusIcon />
            Add server
          </Button>
          <Button
            className="rounded-full before:rounded-full px-3.5"
            size="sm"
            variant="outline"
          >
            <BookOpenIcon />
            Read docs
          </Button>
        </div>
      </EmptyContent>
    </Empty>
  );
}
