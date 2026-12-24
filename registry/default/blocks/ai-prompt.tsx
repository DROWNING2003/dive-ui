"use client";

/**
 * @author: @drowning
 * @description: AI Input Selector
 * @version: 2.0.0
 * @date: 2026-10-15
 * @license: MIT
 * @website: https://dive-ui.top
 * @github: https://github.com/drowning/dive-ui
 */

import { Menu } from "@base-ui/react/menu";
import {
  AlignLeft,
  ArrowUp,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  FileText,
  Languages,
  Lightbulb,
  Plus,
  Slash,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ButtonHTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Textarea } from "@/registry/default/ui/textarea";
import { useAutoResizeTextarea } from "@/registry/default/hooks/use-auto-resize-textarea";
import { cn } from "@/lib/utils";

export interface PromptCommand {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
}

export interface PromptAttachment {
  id: string;
  file: File;
}

export interface PromptModel {
  name: string;
  /** One line under the name in the menu. */
  description?: string;
  /** Optional custom icon; defaults to a monochrome lucide-react icon. */
  icon?: ReactNode;
  /**
   * Effort levels, lowest first, e.g. ["Low", "Medium", "High"]. Leave out
   * for a model without a thinking control: the Effort button hides.
   */
  efforts?: string[];
  /** Effort to start on when the model is picked fresh. */
  defaultEffort?: string;
}

export type AIPromptVariant = "tray" | "surface" | "minimal";
export type AIPromptSize = "sm" | "default" | "lg";

export interface AIPromptActionProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Renders the active toggle state (`aria-pressed`). */
  active?: boolean;
  /** Renders a circular 32x32 icon button. */
  iconOnly?: boolean;
}

export interface AIPromptProps {
  /** Visual frame style of the composer. */
  variant?: AIPromptVariant;
  /** Initial textarea min-height and density. */
  size?: AIPromptSize;
  models?: PromptModel[];
  /** Name of the model selected at first. */
  defaultModel?: string;
  placeholder?: string;
  /** Custom slot rendered above the input card. */
  header?: ReactNode;
  /** Custom controls placed after the model selector. */
  toolbarStart?: ReactNode;
  /** Custom controls placed before the send button. */
  toolbarEnd?: ReactNode;
  /** Custom footer rendered below the container. */
  footer?: ReactNode;
  /** Toggles file picker, paste, and drag-and-drop attachments. */
  allowAttachments?: boolean;
  /** One line above the box, e.g. a promo. Pass "" to hide the header. */
  headerText?: string;
  /** Label of the header button, which switches to `promotedModel`. */
  headerAction?: string;
  /** The model the header talks about; its icon leads the header. */
  promotedModel?: string;
  /**
   * Sends the message. Return a promise to show the Stop button until it
   * settles; `signal` aborts when the user presses Stop. Without it, the
   * component plays a short pretend reply so the demo feels alive.
   */
  onSubmit?: (
    value: string,
    model: string,
    options: {
      /** The effort level, or null for a model without one. */
      effort: string | null;
      files: File[];
      signal: AbortSignal;
      command: PromptCommand | null;
    }
  ) => unknown;
  /** Shown when the message starts with "/". Pass [] to turn the menu off. */
  commands?: PromptCommand[];
  /** Called when the user presses Stop while a reply is in progress. */
  onStop?: () => void;
  /** Called with the files picked, dropped or pasted into the prompt. */
  onAttach?: (files: FileList | File[]) => void;
  /** Optional external responding state when composed inside AIChat. */
  responding?: boolean;
  /** Optional initial text value for the prompt. */
  defaultValue?: string;
  /** Called whenever the selected model changes. */
  onModelChange?: (model: string) => void;
  className?: string;
}

const DEFAULT_COMMANDS: PromptCommand[] = [
  {
    id: "summarize",
    label: "Summarize",
    description: "Shorten text or files",
    icon: <AlignLeft className="size-4" />,
  },
  {
    id: "translate",
    label: "Translate",
    description: "Into another language",
    icon: <Languages className="size-4" />,
  },
  {
    id: "explain",
    label: "Explain",
    description: "Step by step, in plain words",
    icon: <Lightbulb className="size-4" />,
  },
  {
    id: "code",
    label: "Write code",
    description: "Functions, tests and fixes",
    icon: <Code2 className="size-4" />,
  },
];

const DEFAULT_MODELS: PromptModel[] = [
  {
    name: "Claude Sonnet 4",
    description: "Fast and balanced for everyday work",
    efforts: ["Low", "Medium", "High"],
    defaultEffort: "Medium",
  },
  {
    name: "Claude Opus 4",
    description: "Most capable, for complex architecture",
    efforts: ["Low", "Medium", "High", "Max"],
    defaultEffort: "High",
  },
  {
    name: "GPT-5",
    description: "Multi-step reasoning and code",
    efforts: ["Minimal", "Low", "Medium", "High"],
    defaultEffort: "Medium",
  },
  {
    name: "Gemini 2.5 Pro",
    description: "Long context and multimodal input",
    efforts: ["Low", "Medium", "High", "Extra High"],
    defaultEffort: "Medium",
  },
  {
    name: "Grok 3",
    description: "Fast synthesis and real-time reasoning",
    efforts: ["Fast", "Think"],
    defaultEffort: "Think",
  },
];

/** Hints for the usual effort names; other names show without one. */
const EFFORT_HINTS: Record<string, string> = {
  Fast: "Immediate answer, minimal latency",
  Minimal: "Skips reasoning almost entirely",
  Low: "Answers right away",
  Medium: "Thinks briefly first",
  Think: "Deep step-by-step reasoning",
  High: "Thinks longer on hard problems",
  "Extra High": "Maximum thinking budget",
  Max: "No limit on thinking",
};

const effortsOf = (model: PromptModel | undefined) => model?.efforts ?? [];

const startEffort = (model: PromptModel | undefined) => {
  const efforts = effortsOf(model);
  if (efforts.length === 0) {
    return null;
  }
  return model?.defaultEffort && efforts.includes(model.defaultEffort)
    ? model.defaultEffort
    : (efforts.at(-1) ?? null);
};

/**
 * The effort to keep when switching models: the same level if the new model
 * has it, otherwise the one at the same height on its scale.
 */
function carryEffort(
  from: PromptModel | undefined,
  to: PromptModel,
  effort: string | null
) {
  const next = effortsOf(to);
  if (next.length === 0) {
    return null;
  }
  if (effort && next.includes(effort)) {
    return effort;
  }
  const previous = effortsOf(from);
  if (!effort || previous.length < 2) {
    return startEffort(to);
  }
  const share = previous.indexOf(effort) / (previous.length - 1);
  return next[Math.round(share * (next.length - 1))] ?? startEffort(to);
}

// Official AI provider brand marks (SVGL / Simple Icons).
const CLAUDE_ICON = (
  <svg
    aria-hidden="true"
    fill="#D57156"
    height="1em"
    style={{ flex: "none", lineHeight: "1" }}
    viewBox="0 0 256 257"
    width="1em"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="m50.228 170.321 50.357-28.257.843-2.463-.843-1.361h-2.462l-8.426-.518-28.775-.778-24.952-1.037-24.175-1.296-6.092-1.297L0 125.796l.583-3.759 5.12-3.434 7.324.648 16.202 1.101 24.304 1.685 17.629 1.037 26.118 2.722h4.148l.583-1.685-1.426-1.037-1.101-1.037-25.147-17.045-27.22-18.017-14.258-10.37-7.713-5.25-3.888-4.925-1.685-10.758 7-7.713 9.397.649 2.398.648 9.527 7.323 20.35 15.75L94.817 91.9l3.889 3.24 1.555-1.102.195-.777-1.75-2.917-14.453-26.118-15.425-26.572-6.87-11.018-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0 82.05 1.426l4.472 3.888 6.61 15.101 10.694 23.786 16.591 32.34 4.861 9.592 2.592 8.879.973 2.722h1.685v-1.556l1.36-18.211 2.528-22.36 2.463-28.776.843-8.1 4.018-9.722 7.971-5.25 6.222 2.981 5.12 7.324-.713 4.73-3.046 19.768-5.962 30.98-3.889 20.739h2.268l2.593-2.593 10.499-13.934 17.628-22.036 7.778-8.749 9.073-9.657 5.833-4.601h11.018l8.1 12.055-3.628 12.443-11.342 14.388-9.398 12.184-13.48 18.147-8.426 14.518.778 1.166 2.01-.194 30.46-6.481 16.462-2.982 19.637-3.37 8.88 4.148.971 4.213-3.5 8.62-20.998 5.184-24.628 4.926-36.682 8.685-.454.324.519.648 16.526 1.555 7.065.389h17.304l32.21 2.398 8.426 5.574 5.055 6.805-.843 5.184-12.962 6.611-17.498-4.148-40.83-9.721-14-3.5h-1.944v1.167l11.666 11.406 21.387 19.314 26.767 24.887 1.36 6.157-3.434 4.86-3.63-.518-23.526-17.693-9.073-7.972-20.545-17.304h-1.36v1.814l4.73 6.935 25.017 37.59 1.296 11.536-1.814 3.76-6.481 2.268-7.13-1.297-14.647-20.544-15.1-23.138-12.185-20.739-1.49.843-7.194 77.448-3.37 3.953-7.778 2.981-6.48-4.925-3.436-7.972 3.435-15.749 4.148-20.544 3.37-16.333 3.046-20.285 1.815-6.74-.13-.454-1.49.194-15.295 20.999-23.267 31.433-18.406 19.702-4.407 1.75-7.648-3.954.713-7.064 4.277-6.286 25.47-32.405 15.36-20.092 9.917-11.6-.065-1.686h-.583L44.07 198.125l-12.055 1.555-5.185-4.86.648-7.972 2.463-2.593 20.35-13.999-.064.065Z" />
  </svg>
);

const OPENAI_ICON = (
  <svg
    aria-hidden="true"
    className="text-foreground"
    fill="currentColor"
    height="1em"
    style={{ flex: "none", lineHeight: "1" }}
    viewBox="0 0 256 260"
    width="1em"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M239.184 106.203a64.716 64.716 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.716 64.716 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.665 64.665 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.767 64.767 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483Zm-97.56 136.338a48.397 48.397 0 0 1-31.105-11.255l1.535-.87 51.67-29.825a8.595 8.595 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601Zm-104.466-44.61a48.345 48.345 0 0 1-5.781-32.589l1.534.921 51.722 29.826a8.339 8.339 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803ZM23.549 85.38a48.499 48.499 0 0 1 25.58-21.333v61.39a8.288 8.288 0 0 0 4.195 7.316l62.874 36.272-21.845 12.636a.819.819 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405v.256Zm179.466 41.695-63.08-36.63L161.73 77.86a.819.819 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.544 8.544 0 0 0-4.4-7.213Zm21.742-32.69-1.535-.922-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.716.716 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391v.205ZM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87-51.67 29.825a8.595 8.595 0 0 0-4.246 7.367l-.051 72.697Zm11.868-25.58 28.138-16.217 28.188 16.218v32.434l-28.086 16.218-28.188-16.218-.052-32.434Z" />
  </svg>
);

const GEMINI_ICON = (
  <svg
    aria-hidden="true"
    fill="#3186FF"
    height="1em"
    style={{ flex: "none", lineHeight: "1" }}
    viewBox="0 0 24 24"
    width="1em"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81" />
  </svg>
);

const GROK_ICON = (
  <svg
    aria-hidden="true"
    className="text-foreground"
    fill="currentColor"
    height="1em"
    style={{ flex: "none", lineHeight: "1" }}
    viewBox="0 0 24 24"
    width="1em"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      clipRule="evenodd"
      d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815"
      fillRule="evenodd"
    />
  </svg>
);

const getModelIcon = (model: PromptModel | string | undefined) => {
  if (model && typeof model !== "string" && model.icon) {
    return model.icon;
  }
  const name = (typeof model === "string" ? model : (model?.name ?? "")).toLowerCase();
  if (name.startsWith("claude")) return CLAUDE_ICON;
  if (name.startsWith("gpt") || name.startsWith("openai") || /^o[134]\b/.test(name)) {
    return OPENAI_ICON;
  }
  if (name.startsWith("gemini")) return GEMINI_ICON;
  if (name.startsWith("grok")) return GROK_ICON;
  return <Bot aria-hidden="true" className="size-3.5 opacity-60" />;
};

export function AIPromptModelIcon({
  model,
  className,
}: {
  model: PromptModel | string | undefined;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5",
        className
      )}
    >
      {getModelIcon(model)}
    </span>
  );
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const DEMO_REPLY_MS = 2400;
const WHITESPACE = /\s/;

const formatSize = (bytes: number) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const waitFor = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        resolve();
      },
      { once: true }
    );
  });

function AttachmentChip({
  attachment,
  onRemove,
}: {
  attachment: PromptAttachment;
  onRemove: () => void;
}) {
  const { file } = attachment;
  const isImage = file.type.startsWith("image/");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Object URLs are created after mount and revoked on unmount, so a
  // removed chip doesn't keep its image in memory.
  useEffect(() => {
    if (!isImage) {
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file, isImage]);

  return (
    <motion.li
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      className="flex h-11 max-w-52 items-center gap-2 rounded-xl bg-black/[0.03] py-1 pr-1.5 pl-1 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10"
      exit={{
        opacity: 0,
        filter: "blur(2px)",
        transition: { duration: 0.12, ease: EASE_OUT },
      }}
      initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
      layout="position"
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-black/5 text-black/50 dark:bg-white/10 dark:text-white/60">
        {previewUrl ? (
          // biome-ignore lint/performance/noImgElement: object URL preview, nothing to optimise
          <img
            alt=""
            className="size-full object-cover"
            height={36}
            src={previewUrl}
            width={36}
          />
        ) : (
          <FileText aria-hidden="true" className="size-4" />
        )}
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-black text-xs dark:text-white">
          {file.name}
        </span>
        <span className="block text-[10px] text-black/50 tabular-nums dark:text-white/50">
          {formatSize(file.size)}
        </span>
      </span>
      <button
        aria-label={`Remove ${file.name}`}
        className="flex size-6 shrink-0 items-center justify-center rounded-full text-black/40 transition-colors duration-150 hover:bg-black/5 hover:text-black focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white"
        onClick={onRemove}
        type="button"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </motion.li>
  );
}

/** Bolds the part of the label the user has typed after "/". */
function MatchedLabel({ label, query }: { label: string; query: string }) {
  const start = query ? label.toLowerCase().indexOf(query) : -1;
  if (start < 0) {
    return <>{label}</>;
  }
  const end = start + query.length;
  return (
    <>
      {label.slice(0, start)}
      <span className="font-medium text-black dark:text-white">
        {label.slice(start, end)}
      </span>
      {label.slice(end)}
    </>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-black/5 px-1 font-sans text-[10px] text-black/60 dark:bg-white/10 dark:text-white/60">
      {children}
    </kbd>
  );
}

function CommandMenu({
  id,
  commands,
  query,
  activeIndex,
  onHover,
  onSelect,
}: {
  id: string;
  commands: PromptCommand[];
  query: string | null;
  activeIndex: number;
  onHover: (index: number) => void;
  onSelect: (command: PromptCommand) => void;
}) {
  // Opened by typing, so it only fades: nothing travels between the
  // keystroke and the list.
  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="absolute inset-x-0 bottom-full z-10 mb-2 rounded-xl bg-white p-1 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.18)] ring-1 ring-black/10 dark:bg-zinc-900 dark:ring-white/10"
      exit={{ opacity: 0, transition: { duration: 0.08 } }}
      initial={{ opacity: 0 }}
      transition={{ duration: 0.12, ease: EASE_OUT }}
    >
      {/* The highlight follows the keyboard instantly, without a transition. */}
      <div aria-label="Commands" id={id} role="listbox">
        {commands.map((command, i) => (
          // biome-ignore lint/a11y/useKeyWithClickEvents: options are driven from the textarea with the arrow keys
          <div
            aria-selected={i === activeIndex}
            className={cn(
              "flex h-9 cursor-pointer items-center gap-2 rounded-lg px-2",
              i === activeIndex && "bg-black/5 dark:bg-white/10"
            )}
            id={`${id}-${command.id}`}
            key={command.id}
            onClick={() => onSelect(command)}
            onMouseDown={(e) => e.preventDefault()}
            onPointerMove={() => onHover(i)}
            role="option"
            tabIndex={-1}
          >
            <span className="flex size-6 shrink-0 items-center justify-center text-black/50 dark:text-white/60 [&_svg]:size-4">
              {command.icon ?? <Slash />}
            </span>
            <span className="shrink-0 text-black/80 text-sm dark:text-white/80">
              <MatchedLabel label={command.label} query={query ?? ""} />
            </span>
            {command.description && (
              <span className="min-w-0 truncate text-black/40 text-xs dark:text-white/40">
                {command.description}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="mt-1 flex items-center gap-3 border-black/5 border-t px-2 pt-1.5 pb-1 text-[11px] text-black/40 dark:border-white/5 dark:text-white/40">
        <span className="flex items-center gap-1">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          to move
        </span>
        <span className="flex items-center gap-1">
          <Kbd>↵</Kbd>
          to pick
        </span>
        <span className="flex items-center gap-1">
          <Kbd>esc</Kbd>
          to close
        </span>
      </div>
    </motion.div>
  );
}

function CommandPill({
  command,
  onRemove,
}: {
  command: PromptCommand;
  onRemove: () => void;
}) {
  return (
    <motion.li
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      className="flex h-11 items-center gap-1.5 rounded-xl bg-foreground/[0.08] pr-1.5 pl-2.5 text-foreground text-sm ring-1 ring-foreground/12"
      exit={{
        opacity: 0,
        filter: "blur(2px)",
        transition: { duration: 0.12, ease: EASE_OUT },
      }}
      initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
      layout="position"
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <span aria-hidden="true" className="font-mono text-muted-foreground">
        /
      </span>
      {command.label}
      <button
        aria-label={`Remove ${command.label} command`}
        className="flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-foreground/10 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
        onClick={onRemove}
        type="button"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </motion.li>
  );
}

function SendButton({
  responding,
  canSend,
  onSend,
  onStop,
}: {
  responding: boolean;
  canSend: boolean;
  onSend: () => void;
  onStop: () => void;
}) {
  // One button with two faces. The faces crossfade with a little blur, so
  // Send turning into Stop reads as the same control changing state.
  const face =
    "absolute inset-0 flex items-center justify-center transition-[opacity,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]";
  return (
    <button
      aria-label={responding ? "Stop response" : "Send message"}
      className={cn(
        "relative size-8 shrink-0 cursor-pointer rounded-full",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95]",
        // Fills in once there is something to send, so the button says
        // "ready" before it is pressed. Stop keeps the same fill.
        responding || canSend
          ? "bg-foreground text-background hover:opacity-90"
          : "bg-foreground/[0.08] text-muted-foreground/45"
      )}
      disabled={!(responding || canSend)}
      onClick={responding ? onStop : onSend}
      type="button"
    >
      <span
        aria-hidden="true"
        className={cn(
          face,
          responding ? "opacity-0 blur-[2px]" : "opacity-100 blur-0"
        )}
      >
        <ArrowUp className="size-4" strokeWidth={2.25} />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          face,
          responding ? "opacity-100 blur-0" : "opacity-0 blur-[2px]"
        )}
      >
        <span className="size-2.5 rounded-[2px] bg-current" />
      </span>
    </button>
  );
}

function PromoHeader({
  model,
  text,
  action,
  canSwitch,
  inUse,
  onAction,
}: {
  model: string;
  text: string;
  action: string;
  /** False when the promoted model is not in the menu: no button then. */
  canSwitch: boolean;
  inUse: boolean;
  onAction: () => void;
}) {
  return (
    <div className="flex h-9 items-center gap-2 pr-1.5 pl-3 text-xs">
      <span className="flex size-3.5 shrink-0 items-center justify-center text-black dark:text-white [&_svg]:size-3.5">
        {getModelIcon(model)}
      </span>
      <p className="min-w-0 flex-1 truncate text-black/60 dark:text-white/60">
        {text}
      </p>
      {action && canSwitch && (
        <button
          className={cn(
            "flex h-6 shrink-0 items-center gap-1 rounded-full px-2 font-medium",
            "transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring",
            inUse
              ? "text-black/40 dark:text-white/40"
              : "text-black hover:bg-black/5 dark:text-white dark:hover:bg-white/10"
          )}
          disabled={inUse}
          onClick={onAction}
          type="button"
        >
          {inUse ? (
            <>
              <Check aria-hidden="true" className="size-3" />
              In use
            </>
          ) : (
            action
          )}
        </button>
      )}
    </div>
  );
}

/** Rising bars, filled up to the current effort, like a monochrome signal meter. */
function EffortBars({ count, level }: { count: number; level: number }) {
  return (
    <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
      {Array.from({ length: count }, (_, i) => (
        <span
          className={cn(
            "w-[3px] rounded-[1px] transition-colors duration-200",
            i <= level
              ? "bg-foreground"
              : "bg-foreground/18"
          )}
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed bars, never reordered
          key={i}
          style={{
            height: `${((i + 1) / count) * 100}%`,
            // Bars fill bottom up and empty top down.
            transitionDelay: `${(i <= level ? i : count - 1 - i) * 30}ms`,
          }}
        />
      ))}
    </span>
  );
}

export function AIPromptEffortBars({
  count,
  level,
}: {
  count: number;
  level: number;
}) {
  return <EffortBars count={count} level={level} />;
}

export function AIPromptAction({
  active = false,
  iconOnly = false,
  className,
  type = "button",
  ...props
}: AIPromptActionProps) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs",
        "transition-[background-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-40",
        iconOnly ? "w-8 p-0" : "px-2.5",
        active
          ? "bg-foreground text-background ring-1 ring-foreground"
          : "text-muted-foreground ring-1 ring-border/75 hover:bg-foreground/[0.06] hover:text-foreground",
        className
      )}
      type={type}
      {...props}
    />
  );
}

const ghostButton = cn(
  "flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-muted-foreground text-xs",
  "hover:bg-foreground/[0.06] hover:text-foreground data-popup-open:bg-foreground/[0.06] data-popup-open:text-foreground",
  "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]",
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
);

// The menus are Base UI's, styled here, so they look and behave the same
// whichever primitives the host's shadcn setup uses.
const menuPanel = cn(
  "min-w-[8rem] origin-(--transform-origin) overflow-hidden rounded-xl border border-black/10 bg-white p-1 text-zinc-950 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.18)] outline-none",
  "dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-50",
  // Grows out of its trigger.
  "transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:scale-95 data-starting-style:scale-95 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
);

const menuItem =
  "relative flex cursor-default select-none items-center rounded-sm text-sm outline-none transition-colors data-disabled:pointer-events-none data-highlighted:bg-zinc-100 data-highlighted:text-zinc-900 data-disabled:opacity-50 dark:data-highlighted:bg-zinc-800 dark:data-highlighted:text-zinc-50";

const menuLabel =
  "px-2 pt-1.5 pb-1 text-[11px] text-black/40 dark:text-white/40";

function ModelMenu({
  models,
  selected,
  effort,
  effortByModel,
  onSelect,
}: {
  models: PromptModel[];
  selected: string;
  effort: string | null;
  effortByModel: Record<string, string | null>;
  onSelect: (model: PromptModel, effort?: string | null) => void;
}) {
  const activeModel = models.find((m) => m.name === selected);

  return (
    <Menu.Root>
      <Menu.Trigger className={cn(ghostButton, "group min-w-0 pr-2")}>
        <span className="flex shrink-0 items-center text-foreground/80 [&_svg]:size-3.5">
          {getModelIcon(activeModel ?? selected)}
        </span>
        {/* Model name + active effort in one unified trigger pill */}
        <span className="relative inline-grid min-w-0">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              animate={{ opacity: 1, filter: "blur(0px)" }}
              className="col-start-1 row-start-1 flex min-w-0 items-baseline gap-1.5"
              exit={{ opacity: 0, filter: "blur(2px)" }}
              initial={{ opacity: 0, filter: "blur(2px)" }}
              key={`${selected}-${effort ?? ""}`}
              transition={{ duration: 0.15, ease: EASE_OUT }}
            >
              <span className="truncate font-medium text-foreground/90">
                {selected}
              </span>
              {effort ? (
                <span className="shrink-0 font-normal text-muted-foreground">
                  {effort}
                </span>
              ) : null}
            </motion.span>
          </AnimatePresence>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-3 shrink-0 opacity-50 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-popup-open:rotate-180"
        />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="start"
          className="z-50"
          side="top"
          sideOffset={8}
        >
          <Menu.Popup className={cn(menuPanel, "w-72")}>
            <Menu.Group>
              <Menu.GroupLabel className={menuLabel}>Model</Menu.GroupLabel>
              {models.map((model) => {
                const modelEfforts = effortsOf(model);
                const isSelected = model.name === selected;
                const rowEffort =
                  effortByModel[model.name] ?? startEffort(model);

                if (modelEfforts.length === 0) {
                  return (
                    <Menu.Item
                      className={cn(menuItem, "gap-2.5 rounded-lg px-2 py-1.5")}
                      key={model.name}
                      onClick={() => onSelect(model, null)}
                    >
                      <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5">
                        {getModelIcon(model)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                        {model.name}
                      </span>
                      <Check
                        aria-hidden="true"
                        className={cn(
                          "size-3.5 shrink-0 text-foreground",
                          !isSelected && "invisible",
                        )}
                      />
                    </Menu.Item>
                  );
                }

                return (
                  <Menu.SubmenuRoot key={model.name}>
                    <Menu.SubmenuTrigger
                      className={cn(
                        menuItem,
                        "w-full gap-2.5 rounded-lg px-2 py-1.5 data-popup-open:bg-zinc-100 dark:data-popup-open:bg-zinc-800",
                      )}
                      onClick={() => onSelect(model, rowEffort)}
                    >
                      <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5">
                        {getModelIcon(model)}
                      </span>
                      <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
                        <span
                          className={cn(
                            "truncate text-xs",
                            isSelected
                              ? "font-medium text-foreground"
                              : "text-foreground/85",
                          )}
                        >
                          {model.name}
                        </span>
                        {rowEffort ? (
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {rowEffort}
                          </span>
                        ) : null}
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-muted-foreground/70"
                      />
                    </Menu.SubmenuTrigger>
                    <Menu.Portal>
                      <Menu.Positioner
                        align="start"
                        alignOffset={-5}
                        className="z-50"
                        side="inline-end"
                        sideOffset={6}
                      >
                        <Menu.Popup className={cn(menuPanel, "w-52")}>
                          <Menu.Group>
                            <Menu.GroupLabel className={menuLabel}>
                              Thinking effort
                            </Menu.GroupLabel>
                            {modelEfforts.map((levelName, index) => {
                              const activeEffort =
                                isSelected && effort === levelName;
                              return (
                                <Menu.Item
                                  className={cn(
                                    menuItem,
                                    "gap-2.5 rounded-lg px-2 py-1.5",
                                  )}
                                  key={levelName}
                                  onClick={() => onSelect(model, levelName)}
                                >
                                  <EffortBars
                                    count={modelEfforts.length}
                                    level={index}
                                  />
                                  <span className="min-w-0 flex-1">
                                    <span
                                      className={cn(
                                        "block text-xs",
                                        activeEffort
                                          ? "font-medium text-foreground"
                                          : "text-foreground/85",
                                      )}
                                    >
                                      {levelName}
                                    </span>
                                    {EFFORT_HINTS[levelName] ? (
                                      <span className="block truncate text-[10.5px] text-muted-foreground">
                                        {EFFORT_HINTS[levelName]}
                                      </span>
                                    ) : null}
                                  </span>
                                  <Check
                                    aria-hidden="true"
                                    className={cn(
                                      "size-3.5 shrink-0 text-foreground",
                                      !activeEffort && "invisible",
                                    )}
                                  />
                                </Menu.Item>
                              );
                            })}
                          </Menu.Group>
                        </Menu.Popup>
                      </Menu.Positioner>
                    </Menu.Portal>
                  </Menu.SubmenuRoot>
                );
              })}
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

const SIZE_STYLES: Record<
  AIPromptSize,
  {
    minHeight: number;
    maxHeight: number;
    textareaClass: string;
    toolbarClass: string;
  }
> = {
  sm: {
    minHeight: 40,
    maxHeight: 200,
    textareaClass:
      "[&_textarea]:min-h-[40px] [&_textarea]:px-3.5 [&_textarea]:pt-2.5 [&_textarea]:pb-0.5 [&_textarea]:text-[13.5px]",
    toolbarClass: "px-2 pt-0.5 pb-1.5 sm:px-2 sm:pb-2",
  },
  default: {
    minHeight: 56,
    maxHeight: 280,
    textareaClass:
      "[&_textarea]:min-h-[52px] [&_textarea]:px-4 [&_textarea]:pt-3.5 [&_textarea]:pb-1 [&_textarea]:text-[14px]",
    toolbarClass: "px-2 pt-1 pb-2 sm:px-2.5 sm:pb-2.5",
  },
  lg: {
    minHeight: 84,
    maxHeight: 340,
    textareaClass:
      "[&_textarea]:min-h-[84px] [&_textarea]:px-4 [&_textarea]:pt-4 [&_textarea]:pb-1.5 [&_textarea]:text-[15px]",
    toolbarClass: "px-2.5 pt-1.5 pb-2.5 sm:px-3 sm:pb-3",
  },
};

export function AIPrompt({
  variant = "tray",
  size = "default",
  models = DEFAULT_MODELS,
  defaultModel = "Claude Sonnet 4",
  placeholder = "Ask anything. Type / for commands",
  header,
  toolbarStart,
  toolbarEnd,
  footer,
  allowAttachments = true,
  headerText = "",
  headerAction = "Try it",
  promotedModel = "Claude Opus 4",
  onSubmit,
  onStop,
  onAttach,
  responding: respondingProp,
  defaultValue = "",
  onModelChange,
  commands = DEFAULT_COMMANDS,
  className,
}: AIPromptProps) {
  const [value, setValue] = useState(defaultValue);
  const [command, setCommand] = useState<PromptCommand | null>(null);
  const [menuIndex, setMenuIndex] = useState(0);
  const [menuDismissed, setMenuDismissed] = useState(false);
  const menuId = useId();
  const [attachments, setAttachments] = useState<PromptAttachment[]>([]);
  const [internalResponding, setInternalResponding] = useState(false);
  const responding = respondingProp ?? internalResponding;
  const [isDragging, setIsDragging] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const nextIdRef = useRef(0);
  // The last message sent, for ↑ in an empty prompt (as in a terminal).
  const lastSentRef = useRef("");
  const sizeStyle = SIZE_STYLES[size];
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: sizeStyle.minHeight,
    maxHeight: sizeStyle.maxHeight,
  });
  // A default that is not in `models` would show a model the menu can't pick.
  const [selectedModel, setSelectedModel] = useState(() =>
    models.some((m) => m.name === defaultModel)
      ? defaultModel
      : (models[0]?.name ?? defaultModel)
  );
  const currentModel = models.find((m) => m.name === selectedModel);
  const [effortByModel, setEffortByModel] = useState<
    Record<string, string | null>
  >(() =>
    Object.fromEntries(models.map((m) => [m.name, startEffort(m)])),
  );
  const effort = effortByModel[selectedModel] ?? startEffort(currentModel);
  const textareaId = useId();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => () => abortRef.current?.abort(), []);

  const pickModel = (next: PromptModel, explicitEffort?: string | null) => {
    const resolvedEffort =
      explicitEffort !== undefined
        ? explicitEffort
        : (effortByModel[next.name] ??
          carryEffort(currentModel, next, effort));
    setEffortByModel((prev) => ({ ...prev, [next.name]: resolvedEffort }));
    setSelectedModel(next.name);
    onModelChange?.(next.name);
  };

  const addFiles = (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) {
      return;
    }
    onAttach?.(files);
    setAttachments((current) => [
      ...current,
      ...list.map((file) => {
        nextIdRef.current += 1;
        return { id: `attachment-${nextIdRef.current}`, file };
      }),
    ]);
  };

  const removeAttachment = (id: string) => {
    setAttachments((current) => current.filter((a) => a.id !== id));
    textareaRef.current?.focus();
  };

  // "/" at the very start opens the menu; the text after it filters it.
  const slashQuery =
    !command && value.startsWith("/") && !WHITESPACE.test(value)
      ? value.slice(1).toLowerCase()
      : null;
  const matches =
    slashQuery === null
      ? []
      : commands.filter((c) => c.label.toLowerCase().includes(slashQuery));
  const menuOpen = matches.length > 0 && !menuDismissed;
  const activeIndex = Math.min(menuIndex, matches.length - 1);

  const pickCommand = (picked: PromptCommand) => {
    setCommand(picked);
    setValue("");
    setMenuIndex(0);
    adjustHeight(true);
    textareaRef.current?.focus();
  };

  // A dropped screenshot with no text is still a message.
  const canSend =
    (value.trim().length > 0 || attachments.length > 0) && !responding;

  const submit = async () => {
    if (!canSend) {
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    const files = attachments.map((a) => a.file);
    const sentCommand = command;
    lastSentRef.current = value;
    setValue("");
    setAttachments([]);
    setCommand(null);
    adjustHeight(true);
    if (respondingProp === undefined) {
      setInternalResponding(true);
    }
    try {
      await (onSubmit
        ? onSubmit(value, selectedModel, {
            effort,
            files,
            signal: controller.signal,
            command: sentCommand,
          })
        : waitFor(DEMO_REPLY_MS, controller.signal));
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        if (respondingProp === undefined) {
          setInternalResponding(false);
        }
      }
    }
  };

  const stop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (respondingProp === undefined) {
      setInternalResponding(false);
    }
    onStop?.();
    textareaRef.current?.focus();
  };

  const handleMenuKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      setMenuIndex((activeIndex + step + matches.length) % matches.length);
      return true;
    }
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      pickCommand(matches[activeIndex]);
      return true;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setMenuDismissed(true);
      return true;
    }
    return false;
  };

  // ↑ in an empty prompt brings the last message back to edit.
  const recallLast = () => {
    setValue(lastSentRef.current);
    // After React writes the value: grow to fit, caret at the end.
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      adjustHeight();
      el?.setSelectionRange(el.value.length, el.value.length);
    });
  };

  const handleEmptyKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "ArrowUp" && lastSentRef.current) {
      e.preventDefault();
      recallLast();
      return true;
    }
    // Backspace in an empty prompt takes the command off first.
    if (e.key === "Backspace" && command) {
      e.preventDefault();
      setCommand(null);
      return true;
    }
    return false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter during IME composition confirms the candidate; it must not submit.
    if (e.nativeEvent.isComposing) {
      return;
    }
    if (menuOpen && handleMenuKey(e)) {
      return;
    }
    if (value === "" && handleEmptyKey(e)) {
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape" && responding) {
      e.preventDefault();
      stop();
    }
  };

  const hasFiles = (e: React.DragEvent) =>
    Array.from(e.dataTransfer.types).includes("Files");

  const hasTray = attachments.length > 0 || command !== null;

  const shellClass =
    variant === "tray"
      ? "rounded-[22px] bg-black/[0.04] p-1 dark:bg-white/[0.04]"
      : variant === "surface"
        ? "rounded-[18px]"
        : "rounded-xl";

  const cardClass =
    variant === "tray"
      ? cn(
          "rounded-[18px] bg-card ring-1 ring-border/80",
          "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_20px_-10px_rgb(0_0_0/0.12)]"
        )
      : variant === "surface"
        ? "rounded-[18px] bg-card ring-1 ring-border/85 shadow-sm"
        : "rounded-xl bg-transparent ring-1 ring-border/65 shadow-none";

  return (
    <div className={cn("w-full max-w-lg py-4", className)}>
      <div className={shellClass}>
        {header ? (
          <div className="px-3 py-2">{header}</div>
        ) : (
          headerText && (
            <PromoHeader
              action={headerAction}
              canSwitch={models.some((m) => m.name === promotedModel)}
              inUse={selectedModel === promotedModel}
              model={promotedModel}
              onAction={() => {
                const promoted = models.find((m) => m.name === promotedModel);
                if (promoted) {
                  pickModel(promoted);
                }
                textareaRef.current?.focus();
              }}
              text={headerText}
            />
          )
        )}
        {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/noNoninteractiveElementInteractions: drop target for files; keyboard users have the attach button */}
        <div
          className={cn(
            "relative flex flex-col",
            cardClass,
            "transition-shadow duration-150 has-[textarea:focus-visible]:ring-foreground/30",
            isDragging && allowAttachments && "ring-foreground/50"
          )}
          onDragLeave={(e) => {
            if (
              allowAttachments &&
              !e.currentTarget.contains(e.relatedTarget as Node | null)
            ) {
              setIsDragging(false);
            }
          }}
          onDragOver={(e) => {
            if (allowAttachments && hasFiles(e)) {
              e.preventDefault();
              setIsDragging(true);
            }
          }}
          onDrop={(e) => {
            if (!allowAttachments || !hasFiles(e)) {
              return;
            }
            e.preventDefault();
            setIsDragging(false);
            addFiles(e.dataTransfer.files);
          }}
        >
          <AnimatePresence initial={false}>
            {hasTray && (
              <motion.div
                animate={{ height: "auto", opacity: 1 }}
                className="overflow-hidden"
                exit={{ height: 0, opacity: 0 }}
                initial={{ height: 0, opacity: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.2,
                  ease: EASE_OUT,
                }}
              >
                <ul
                  aria-label="Attachments"
                  className="flex flex-wrap gap-2 px-3 pt-3"
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    {command && (
                      <CommandPill
                        command={command}
                        key={`command-${command.id}`}
                        onRemove={() => {
                          setCommand(null);
                          textareaRef.current?.focus();
                        }}
                      />
                    )}
                    {attachments.map((attachment) => (
                      <AttachmentChip
                        attachment={attachment}
                        key={attachment.id}
                        onRemove={() => removeAttachment(attachment.id)}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
          <label className="sr-only" htmlFor={textareaId}>
            Message
          </label>
          <AnimatePresence>
            {menuOpen && (
              <CommandMenu
                activeIndex={activeIndex}
                commands={matches}
                id={menuId}
                onHover={setMenuIndex}
                onSelect={pickCommand}
                query={slashQuery}
              />
            )}
          </AnimatePresence>
          <Textarea
            aria-activedescendant={
              menuOpen ? `${menuId}-${matches[activeIndex].id}` : undefined
            }
            aria-autocomplete="list"
            // No aria-expanded: a textbox does not support it. The menu is
            // announced through aria-controls and the active option.
            aria-controls={menuOpen ? menuId : undefined}
            unstyled
            className={cn(
              "block w-full [&_textarea]:w-full [&_textarea]:resize-none [&_textarea]:border-0 [&_textarea]:bg-transparent [&_textarea]:leading-relaxed [&_textarea]:text-foreground [&_textarea]:caret-foreground [&_textarea]:shadow-none [&_textarea]:outline-none [&_textarea]:placeholder:text-muted-foreground [&_textarea]:[scrollbar-width:thin] [&_textarea]:[@media(pointer:coarse)]:text-base",
              sizeStyle.textareaClass
            )}
            id={textareaId}
            onBlur={() => setMenuDismissed(true)}
            onChange={(e) => {
              setValue(e.target.value);
              setMenuDismissed(false);
              setMenuIndex(0);
              adjustHeight();
            }}
            onFocus={() => setMenuDismissed(false)}
            onKeyDown={handleKeyDown}
            onPaste={(e) => {
              if (allowAttachments && e.clipboardData.files.length > 0) {
                e.preventDefault();
                addFiles(e.clipboardData.files);
              }
            }}
            placeholder={
              responding ? "Replying… Esc to stop, or keep typing" : placeholder
            }
            ref={textareaRef}
            value={value}
          />

          <div
            className={cn(
              "flex flex-wrap items-center gap-1 sm:flex-nowrap",
              sizeStyle.toolbarClass
            )}
          >
            {allowAttachments && (
              <label
                className={cn(
                  "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full ring-1 ring-black/10 dark:ring-white/15",
                  "text-black/60 hover:bg-black/5 hover:text-black dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white",
                  "has-focus-visible:ring-2 has-focus-visible:ring-ring",
                  "transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
                )}
                title="Attach files, or drop or paste them"
              >
                <input
                  aria-label="Attach files"
                  className="sr-only"
                  multiple
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      addFiles(e.target.files);
                    }
                    // Cleared so picking the same file again still fires.
                    e.target.value = "";
                  }}
                  type="file"
                />
                <Plus aria-hidden="true" className="size-4" />
              </label>
            )}
            <ModelMenu
              effort={effort}
              effortByModel={effortByModel}
              models={models}
              onSelect={pickModel}
              selected={selectedModel}
            />
            {toolbarStart}
            <div className="flex-1" />
            {toolbarEnd}
            <SendButton
              canSend={canSend}
              onSend={submit}
              onStop={stop}
              responding={responding}
            />
          </div>

          {/* Shown while files are dragged over the prompt. */}
          {allowAttachments && (
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 flex items-center justify-center border border-foreground/35 border-dashed bg-card/90 text-foreground text-xs transition-opacity duration-150",
                variant === "minimal" ? "rounded-xl" : "rounded-[18px]",
                isDragging ? "opacity-100" : "opacity-0"
              )}
            >
              Drop files to attach
            </div>
          )}
        </div>
      </div>
      {footer ? (
        <div className="mt-2 px-1 text-xs text-muted-foreground">{footer}</div>
      ) : null}
    </div>
  );
}

export default AIPrompt;
