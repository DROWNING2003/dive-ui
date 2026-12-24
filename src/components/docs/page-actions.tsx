"use client";

import { useI18n } from "fumadocs-ui/contexts/i18n";
import { Check, Copy, ExternalLink, FileCode2, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/default/ui/button";

export function PageActions({
  markdownUrl,
}: {
  markdownUrl: string;
}) {
  const { locale } = useI18n();
  const isZh = locale === "zh";
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleCopyMarkdown() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(markdownUrl);
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    } finally {
      setLoading(false);
    }
  }

  function openInClaude() {
    const absUrl = `${window.location.origin}${markdownUrl}`;
    const q = encodeURIComponent(
      `Read ${absUrl} and help me use this Dive UI component in my project.`,
    );
    window.open(`https://claude.ai/new?q=${q}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="not-prose mb-6 flex flex-wrap items-center gap-2 border-b border-border/60 pb-4">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopyMarkdown}
        className="h-7 gap-1.5 px-2.5 text-xs"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-emerald-500" />
            <span>{isZh ? "已复制 Markdown" : "Copied Markdown"}</span>
          </>
        ) : (
          <>
            <Copy className="size-3.5" />
            <span>{isZh ? "复制 Markdown（含源码）" : "Copy Markdown"}</span>
          </>
        )}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        className="h-7 gap-1.5 px-2.5 font-mono text-xs text-muted-foreground hover:text-foreground"
        render={
          <a href={markdownUrl} target="_blank" rel="noopener noreferrer">
            <FileCode2 className="size-3.5" />
            <span>.mdx</span>
            <ExternalLink className="size-3 opacity-60" />
          </a>
        }
      />

      <Button
        variant="ghost"
        size="sm"
        onClick={openInClaude}
        className="h-7 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground"
      >
        <MessageSquare className="size-3.5" />
        <span>{isZh ? "在 Claude 中打开" : "Open in Claude"}</span>
      </Button>
    </div>
  );
}
