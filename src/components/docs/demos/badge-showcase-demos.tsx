"use client";

import { Badge } from "@/registry/default/ui/badge";

export function BadgeVariantsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="default">Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="error">Error</Badge>
      <Badge variant="destructive">Destructive</Badge>
    </div>
  );
}

export function BadgeSizingDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge size="sm" variant="outline">
        Small
      </Badge>
      <Badge size="default" variant="outline">
        Default
      </Badge>
      <Badge size="lg" variant="outline">
        Large
      </Badge>
    </div>
  );
}

export default BadgeVariantsDemo;
