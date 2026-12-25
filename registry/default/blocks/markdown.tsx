"use client";

import { memo } from "react";
import { Streamdown, type StreamdownProps } from "streamdown";
import { cn } from "@/lib/utils";

export type MarkdownProps = {
  children: string;
  id?: string;
  className?: string;
  /** True while tokens are actively streaming from an LLM. */
  isAnimating?: boolean;
  /** Enable subtle per-token streaming animation. Defaults to `isAnimating`. */
  animated?: boolean;
  components?: StreamdownProps["components"];
};

function MarkdownComponent({
  children,
  className,
  isAnimating = false,
  animated,
  components,
}: MarkdownProps) {
  return (
    <Streamdown
      animated={animated ?? isAnimating}
      caret={isAnimating ? "block" : undefined}
      className={cn(
        "dive-markdown space-y-2.5 text-sm leading-relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        className
      )}
      components={components}
      isAnimating={isAnimating}
      mode={isAnimating ? "streaming" : "static"}
      parseIncompleteMarkdown
    >
      {children}
    </Streamdown>
  );
}

const Markdown = memo(MarkdownComponent);
Markdown.displayName = "Markdown";

export { Markdown };
