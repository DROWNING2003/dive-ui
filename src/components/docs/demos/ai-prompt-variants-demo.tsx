"use client";

import { AIPrompt } from "@/registry/default/blocks/ai-prompt";

export function AIPromptVariantsDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          tray · default
        </p>
        <AIPrompt
          className="py-0"
          placeholder="Double-bezel tray composer..."
          variant="tray"
        />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          surface
        </p>
        <AIPrompt
          className="py-0"
          placeholder="Single-layer bordered surface..."
          variant="surface"
        />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          minimal
        </p>
        <AIPrompt
          className="py-0"
          placeholder="Lightweight hairline composer..."
          variant="minimal"
        />
      </div>
    </div>
  );
}

export default AIPromptVariantsDemo;
