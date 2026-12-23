"use client";

import * as React from "react";
import { Button } from "@/registry/default/ui/button";
import {
  DirectionProvider,
  useDirection,
} from "@/registry/default/ui/direction";
import { Input } from "@/registry/default/ui/input";

function DirectionPreviewCard() {
  const direction = useDirection();
  return (
    <div
      dir={direction}
      className="flex w-full max-w-sm flex-col gap-2.5 rounded-xl border bg-card p-4 text-card-foreground"
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Active Direction</span>
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono uppercase text-foreground">
          {direction}
        </code>
      </div>
      <div className="flex items-center gap-2">
        <Input
          defaultValue={
            direction === "rtl" ? "مرحبا بك في Dive UI" : "Welcome to Dive UI"
          }
        />
        <Button size="sm">{direction === "rtl" ? "إرسال" : "Send"}</Button>
      </div>
    </div>
  );
}

export default function DirectionDemo() {
  const [dir, setDir] = React.useState<"ltr" | "rtl">("ltr");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={dir === "ltr" ? "default" : "outline"}
          onClick={() => setDir("ltr")}
        >
          LTR (Left-to-Right)
        </Button>
        <Button
          size="sm"
          variant={dir === "rtl" ? "default" : "outline"}
          onClick={() => setDir("rtl")}
        >
          RTL (Right-to-Left)
        </Button>
      </div>
      <DirectionProvider direction={dir}>
        <DirectionPreviewCard />
      </DirectionProvider>
    </div>
  );
}
