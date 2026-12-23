"use client";

import { useI18n } from "fumadocs-ui/contexts/i18n";
import { Check, Code2, Copy, Eye, Loader2 } from "lucide-react";
import * as React from "react";
import { useState } from "react";
import { getMessages } from "@/lib/i18n";
import { Button } from "@/registry/default/ui/button";
import { DEMO_REGISTRY } from "./demos";

class DemoErrorBoundary extends React.Component<
  { name: string; children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { name: string; children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="max-w-md rounded-lg border border-border bg-card/80 p-4 text-center text-xs text-muted-foreground">
          <p className="font-medium text-foreground">
            Preview unavailable for <code>{this.props.name}</code>
          </p>
          <p className="mt-1">{this.state.error.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function ComponentPreviewClient({
  name,
  filePath,
  code,
  highlightedHtml,
}: {
  name: string;
  filePath: string;
  code: string;
  highlightedHtml: string;
}) {
  const { locale } = useI18n();
  const t = getMessages(locale).preview;
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const Demo = DEMO_REGISTRY[name];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-2">
        <div className="flex items-center gap-1">
          <Button
            variant={tab === "preview" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setTab("preview")}
            className="h-7 px-2.5 text-xs"
          >
            <Eye className="size-3.5" />
            {t.preview}
          </Button>
          <Button
            variant={tab === "code" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setTab("code")}
            className="h-7 px-2.5 text-xs"
          >
            <Code2 className="size-3.5" />
            {t.code}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
            {filePath}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            aria-label="Copy component source"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-500" />
                <span>{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span>{t.copy}</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {tab === "preview" ? (
        <div className="relative flex min-h-60 items-center justify-center overflow-x-auto bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:20px_20px] p-6 sm:p-8">
          {Demo ? (
            mounted ? (
              <DemoErrorBoundary name={name}>
                <React.Suspense
                  fallback={
                    <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      <span>Loading preview...</span>
                    </div>
                  }
                >
                  <Demo />
                </React.Suspense>
              </DemoErrorBoundary>
            ) : (
              <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                <span>Loading preview...</span>
              </div>
            )
          ) : (
            <p className="text-sm text-muted-foreground">
              Preview available in Code tab for <code>{name}</code>.
            </p>
          )}
        </div>
      ) : (
        <div
          className="dive-shiki max-h-[460px] overflow-auto bg-background/70"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      )}
    </div>
  );
}
