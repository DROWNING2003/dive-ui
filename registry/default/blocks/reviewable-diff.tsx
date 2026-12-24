"use client";

import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { useState } from "react";
import {
  CheckIcon,
  ChevronRightIcon,
  FileCode2Icon,
  RotateCcwIcon,
  XIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DiffLine } from "@/registry/default/blocks/code-diff";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/default/ui/collapsible";

export type HunkDecision = "pending" | "kept" | "discarded";
export type ReviewableDiffVariant = "tray" | "surface" | "minimal";
export type ReviewableDiffSize = "sm" | "default" | "lg";

export interface DiffHunk {
  id: string;
  range: string;
  decision: HunkDecision;
  lines: readonly DiffLine[];
}

export interface ReviewableDiffActionProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual emphasis of the inline action button. */
  tone?: "default" | "primary" | "accept" | "danger";
}

export interface ReviewableDiffProps
  extends Omit<ComponentProps<"div">, "children" | "onReset"> {
  filename: string;
  hunks: readonly DiffHunk[];
  /** Visual frame style matching Dive UI's tray / surface / minimal system. */
  variant?: ReviewableDiffVariant;
  /** Padding and typography density. */
  size?: ReviewableDiffSize;
  /** Shows line numbers parsed from each hunk's unified diff range. */
  showLineNumbers?: boolean;
  /** Allows collapsing and expanding individual hunks. */
  collapsible?: boolean;
  /** Called when a hunk is accepted. */
  onKeep?: (id: string) => void;
  /** Called when a hunk is rejected. */
  onDiscard?: (id: string) => void;
  /** Called when a decided hunk is reset back to pending. */
  onReset?: (id: string) => void;
  /** Called when "Keep all" is clicked. */
  onKeepAll?: () => void;
  /** Called when "Apply" is clicked once all hunks are reviewed. */
  onApply?: (keptIds: string[]) => void;
  /** Custom action slot rendered on the right of the header bar. */
  headerAction?: ReactNode;
  /** Optional extra actions rendered inside each hunk header. */
  renderHunkActions?: (hunk: DiffHunk) => ReactNode;
  /** Custom footer replacing the default review summary + Apply bar. */
  footer?: ReactNode;
}

const GUTTER = { context: " ", added: "+", removed: "−" } as const;

const SIZE_STYLES: Record<
  ReviewableDiffSize,
  {
    headerPadding: string;
    hunkHeaderPadding: string;
    codeText: string;
    codeLinePadding: string;
    footerPadding: string;
  }
> = {
  sm: {
    headerPadding: "px-3 py-2",
    hunkHeaderPadding: "px-3 py-1.5",
    codeText: "text-[11px]",
    codeLinePadding: "px-3 py-0.5",
    footerPadding: "px-3 py-2",
  },
  default: {
    headerPadding: "px-3.5 py-2.5",
    hunkHeaderPadding: "px-3.5 py-1.5",
    codeText: "text-xs",
    codeLinePadding: "px-3.5 py-0.5",
    footerPadding: "px-3.5 py-2.5",
  },
  lg: {
    headerPadding: "px-4 py-3",
    hunkHeaderPadding: "px-4 py-2",
    codeText: "text-[13px]",
    codeLinePadding: "px-4 py-1",
    footerPadding: "px-4 py-3",
  },
};

function parseHunkStartLine(range: string): { oldStart: number; newStart: number } {
  const match = /-(\d+)(?:,\d+)?\s+\+(\d+)/.exec(range);
  if (!match) {
    return { oldStart: 1, newStart: 1 };
  }
  return {
    oldStart: Number.parseInt(match[1], 10) || 1,
    newStart: Number.parseInt(match[2], 10) || 1,
  };
}

export function ReviewableDiffStats({
  added,
  removed,
  className,
}: {
  added: number;
  removed: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] tabular-nums",
        className,
      )}
    >
      {added > 0 ? (
        <span className="text-emerald-600 dark:text-emerald-400">
          {`+${added}`}
        </span>
      ) : null}
      {removed > 0 ? (
        <span className="text-red-600 dark:text-red-400">{`-${removed}`}</span>
      ) : null}
    </span>
  );
}

export function ReviewableDiffAction({
  tone = "default",
  className,
  type = "button",
  ...props
}: ReviewableDiffActionProps) {
  return (
    <button
      className={cn(
        "inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 text-[11px] font-medium",
        "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-35",
        tone === "primary" &&
          "bg-foreground text-background hover:bg-foreground/90",
        tone === "accept" &&
          "bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300",
        tone === "danger" &&
          "text-muted-foreground hover:bg-destructive/12 hover:text-destructive",
        tone === "default" &&
          "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
        className,
      )}
      type={type}
      {...props}
    />
  );
}

export function ReviewableDiff({
  filename,
  hunks,
  variant = "tray",
  size = "default",
  showLineNumbers = true,
  collapsible = true,
  onKeep,
  onDiscard,
  onReset,
  onKeepAll,
  onApply,
  headerAction,
  renderHunkActions,
  footer,
  className,
  ...props
}: ReviewableDiffProps) {
  const isControlled = Boolean(onKeep || onDiscard);
  const [internalDecisions, setInternalDecisions] = useState<
    Record<string, HunkDecision>
  >({});
  const [collapsedHunks, setCollapsedHunks] = useState<Record<string, boolean>>(
    {},
  );

  const resolvedHunks = hunks.map((hunk) => ({
    ...hunk,
    decision: isControlled
      ? hunk.decision
      : (internalDecisions[hunk.id] ?? hunk.decision),
  }));

  const handleKeep = (id: string) => {
    if (isControlled) {
      onKeep?.(id);
    } else {
      setInternalDecisions((prev) => ({ ...prev, [id]: "kept" }));
    }
  };

  const handleDiscard = (id: string) => {
    if (isControlled) {
      onDiscard?.(id);
    } else {
      setInternalDecisions((prev) => ({ ...prev, [id]: "discarded" }));
    }
  };

  const handleReset = (id: string) => {
    if (isControlled) {
      onReset?.(id);
    } else {
      setInternalDecisions((prev) => ({ ...prev, [id]: "pending" }));
    }
  };

  const handleKeepAll = () => {
    if (onKeepAll) {
      onKeepAll();
      return;
    }
    if (isControlled) {
      for (const hunk of resolvedHunks) {
        if (hunk.decision === "pending") {
          onKeep?.(hunk.id);
        }
      }
    } else {
      setInternalDecisions((prev) => {
        const next = { ...prev };
        for (const hunk of resolvedHunks) {
          if (hunk.decision === "pending") {
            next[hunk.id] = "kept";
          }
        }
        return next;
      });
    }
  };

  const keptHunks = resolvedHunks.filter((hunk) => hunk.decision === "kept");
  const kept = keptHunks.length;
  const pending = resolvedHunks.filter(
    (hunk) => hunk.decision === "pending",
  ).length;

  let totalAdded = 0;
  let totalRemoved = 0;
  for (const hunk of resolvedHunks) {
    for (const line of hunk.lines) {
      if (line.kind === "added") totalAdded += 1;
      if (line.kind === "removed") totalRemoved += 1;
    }
  }

  const canUndo = !isControlled || Boolean(onReset);
  const canKeepAll = Boolean(onKeepAll || onKeep || !isControlled);
  const sizeStyle = SIZE_STYLES[size];

  const shellClass =
    variant === "tray"
      ? "rounded-[22px] bg-black/[0.04] p-1 dark:bg-white/[0.04]"
      : variant === "surface"
        ? "rounded-[18px]"
        : "rounded-xl";

  const cardClass =
    variant === "tray"
      ? cn(
          "overflow-hidden rounded-[18px] bg-card ring-1 ring-border/80",
          "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_20px_-10px_rgb(0_0_0/0.12)]",
        )
      : variant === "surface"
        ? "overflow-hidden rounded-[18px] bg-card ring-1 ring-border/85 shadow-sm"
        : "overflow-hidden rounded-xl bg-transparent ring-1 ring-border/65 shadow-none";

  return (
    <div
      className={cn("w-full max-w-md", className)}
      data-slot="reviewable-diff"
      data-variant={variant}
      data-size={size}
      {...props}
    >
      <div className={shellClass}>
        <div className={cn("flex flex-col", cardClass)}>
          <div
            className={cn(
              "flex items-center justify-between gap-2",
              sizeStyle.headerPadding,
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <FileCode2Icon
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              <span className="truncate font-mono text-xs font-medium text-foreground">
                {filename}
              </span>
              <ReviewableDiffStats added={totalAdded} removed={totalRemoved} />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {`${kept}/${resolvedHunks.length} kept`}
              </span>
              {headerAction}
            </div>
          </div>

          <div className="flex flex-col">
            {resolvedHunks.map((hunk) => {
              const isOpen = !(collapsedHunks[hunk.id] ?? false);
              const { oldStart, newStart } = parseHunkStartLine(hunk.range);
              let oldLine = oldStart;
              let newLine = newStart;
              const customActions = renderHunkActions?.(hunk);

              return (
                <Collapsible
                  key={hunk.id}
                  onOpenChange={(nextOpen) => {
                    if (collapsible) {
                      setCollapsedHunks((prev) => ({
                        ...prev,
                        [hunk.id]: !nextOpen,
                      }));
                    }
                  }}
                  open={isOpen}
                >
                  <div
                    className={cn(
                      "border-t border-border/60 transition-opacity duration-200",
                      hunk.decision === "discarded" && "opacity-50",
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center gap-2 bg-foreground/[0.02]",
                        sizeStyle.hunkHeaderPadding,
                      )}
                    >
                      {collapsible ? (
                        <CollapsibleTrigger className="flex min-w-0 cursor-pointer items-center gap-1.5 rounded-md font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                          <ChevronRightIcon
                            aria-hidden="true"
                            className={cn(
                              "size-3 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                              isOpen && "rotate-90",
                            )}
                          />
                          <span className="truncate">{hunk.range}</span>
                        </CollapsibleTrigger>
                      ) : (
                        <span className="truncate font-mono text-[11px] text-muted-foreground">
                          {hunk.range}
                        </span>
                      )}

                      <span className="ms-auto flex shrink-0 items-center gap-1">
                        {customActions}
                        {hunk.decision === "pending" ? (
                          <>
                            <ReviewableDiffAction
                              aria-label={`Discard hunk ${hunk.range}`}
                              onClick={() => handleDiscard(hunk.id)}
                            >
                              <XIcon aria-hidden="true" className="size-3" />
                              Discard
                            </ReviewableDiffAction>
                            <ReviewableDiffAction
                              aria-label={`Keep hunk ${hunk.range}`}
                              onClick={() => handleKeep(hunk.id)}
                              tone="accept"
                            >
                              <CheckIcon aria-hidden="true" className="size-3" />
                              Keep
                            </ReviewableDiffAction>
                          </>
                        ) : (
                          <>
                            <span
                              className={cn(
                                "font-mono text-[11px]",
                                hunk.decision === "kept"
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-muted-foreground",
                              )}
                            >
                              {hunk.decision}
                            </span>
                            {canUndo ? (
                              <ReviewableDiffAction
                                aria-label={`Undo decision for ${hunk.range}`}
                                className="px-1.5"
                                onClick={() => handleReset(hunk.id)}
                                title="Undo"
                              >
                                <RotateCcwIcon
                                  aria-hidden="true"
                                  className="size-3"
                                />
                              </ReviewableDiffAction>
                            ) : null}
                          </>
                        )}
                      </span>
                    </div>

                    <CollapsiblePanel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                      <div
                        className={cn(
                          "overflow-x-auto pb-1.5 font-mono [scrollbar-width:thin]",
                          sizeStyle.codeText,
                        )}
                      >
                        <div className="w-max min-w-full">
                          {hunk.lines.map((line, i) => {
                            const lineNum =
                              line.kind === "removed"
                                ? oldLine++
                                : line.kind === "added"
                                  ? newLine++
                                  : (oldLine++, newLine++);

                            return (
                              <div
                                className={cn(
                                  "flex items-baseline leading-relaxed whitespace-pre",
                                  sizeStyle.codeLinePadding,
                                  line.kind === "context" &&
                                    "text-muted-foreground",
                                  line.kind === "added" &&
                                    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                                  line.kind === "removed" &&
                                    "bg-red-500/10 text-red-700 dark:text-red-300",
                                )}
                                key={`${hunk.id}-${i}`}
                              >
                                {showLineNumbers ? (
                                  <span
                                    aria-hidden="true"
                                    className="me-3 w-5 shrink-0 select-none text-end text-[10.5px] tabular-nums opacity-45"
                                  >
                                    {lineNum}
                                  </span>
                                ) : null}
                                <span
                                  aria-hidden="true"
                                  className="w-4 shrink-0 select-none opacity-75"
                                >
                                  {GUTTER[line.kind]}
                                </span>
                                <span>{line.text}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </CollapsiblePanel>
                  </div>
                </Collapsible>
              );
            })}
          </div>

          {footer ? (
            <div
              className={cn(
                "border-t border-border/60 text-xs text-muted-foreground",
                sizeStyle.footerPadding,
              )}
            >
              {footer}
            </div>
          ) : (
            <div
              className={cn(
                "flex items-center justify-between gap-2 border-t border-border/60",
                sizeStyle.footerPadding,
              )}
            >
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {pending > 0 ? `${pending} left to review` : "All reviewed"}
              </span>
              <div className="flex items-center gap-1.5">
                {pending > 0 && canKeepAll ? (
                  <ReviewableDiffAction onClick={handleKeepAll}>
                    Keep all
                  </ReviewableDiffAction>
                ) : null}
                {onApply ? (
                  <ReviewableDiffAction
                    className="h-7 px-3 text-xs"
                    disabled={pending > 0}
                    onClick={() => onApply(keptHunks.map((h) => h.id))}
                    tone="primary"
                  >
                    {`Apply ${kept}`}
                  </ReviewableDiffAction>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReviewableDiff;
