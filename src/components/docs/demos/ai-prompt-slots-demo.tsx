"use client";

import { Globe, Mic } from "lucide-react";
import { useState } from "react";
import { AIPrompt, AIPromptAction } from "@/registry/default/blocks/ai-prompt";

export function AIPromptSlotsDemo() {
  const [webSearch, setWebSearch] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);

  return (
    <AIPrompt
      className="py-0"
      footer={
        <span>
          Press <kbd className="font-mono text-foreground/80">/</kbd> for
          commands · <kbd className="font-mono text-foreground/80">↑</kbd> to
          recall last prompt
        </span>
      }
      header={
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Context · src/app/layout.tsx</span>
          <span className="font-mono tabular-nums">4.2k tokens</span>
        </div>
      }
      placeholder="Ask with web search or voice..."
      toolbarEnd={
        <AIPromptAction
          active={voiceActive}
          aria-label="Voice input"
          iconOnly
          onClick={() => setVoiceActive((v) => !v)}
        >
          <Mic className="size-3.5" />
        </AIPromptAction>
      }
      toolbarStart={
        <AIPromptAction
          active={webSearch}
          onClick={() => setWebSearch((v) => !v)}
        >
          <Globe className="size-3.5" />
          <span>Search</span>
        </AIPromptAction>
      }
    />
  );
}

export default AIPromptSlotsDemo;
