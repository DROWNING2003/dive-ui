"use client";

import { PlusIcon } from "lucide-react";
import { Button } from "@/registry/default/ui/button";

export function ButtonVariantsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button variant="default">Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="destructive-outline">Destructive Outline</Button>
    </div>
  );
}

export function ButtonSizingDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button size="xs" variant="outline">
        Extra Small
      </Button>
      <Button size="sm" variant="outline">
        Small
      </Button>
      <Button size="default" variant="outline">
        Default
      </Button>
      <Button size="lg" variant="outline">
        Large
      </Button>
      <Button size="xl" variant="outline">
        Extra Large
      </Button>
      <Button aria-label="Add" size="icon" variant="outline">
        <PlusIcon />
      </Button>
    </div>
  );
}

export function ButtonStatesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button loading>Saving</Button>
      <Button loading variant="outline">
        Loading
      </Button>
      <Button disabled>Disabled</Button>
      <Button disabled variant="outline">
        Disabled Outline
      </Button>
    </div>
  );
}

export default ButtonVariantsDemo;
