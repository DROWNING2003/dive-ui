"use client";

import { AIPrompt } from "@/registry/default/blocks/ai-prompt";

export function AIPromptSizingDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          sm
        </p>
        <AIPrompt
          className="py-0"
          placeholder="Compact prompt for sidebars..."
          size="sm"
        />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          default
        </p>
        <AIPrompt
          className="py-0"
          placeholder="Default prompt density..."
          size="default"
        />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          lg
        </p>
        <AIPrompt
          className="py-0"
          placeholder="Roomy composer for long-form prompts..."
          size="lg"
        />
      </div>
    </div>
  );
}

export default AIPromptSizingDemo;
