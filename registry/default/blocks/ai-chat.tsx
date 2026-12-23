"use client";

/**
 * @author: @drowning
 * @description: AI Chat — monochrome editorial streaming conversation component
 * @version: 1.1.0
 * @license: MIT
 * @website: https://dive-ui.top
 * @github: https://github.com/DROWNING2003/dive-ui
 */

import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  /** Stable across renders, e.g. the AI SDK message id. */
  id: string;
  role: "user" | "assistant";
  /** The message's text. For AI SDK messages, join the text parts. */
  text: string;
}

/** The AI SDK's `useChat` status, so it can be passed straight in. */
export type ChatStatus = "ready" | "submitted" | "streaming" | "error";

export type Feedback = "up" | "down" | null;

export interface AIChatProps {
  /** Controlled conversation, oldest first. When omitted, runs in interactive demo mode. */
  messages?: ChatMessage[];
  /** Where the latest reply is. Defaults to "ready". */
  status?: ChatStatus;
  /** Called with the text when the person sends a message. */
  onSend?: (text: string) => void;
  /** Called when Stop is pressed while a reply streams. */
  onStop?: () => void;
  /** Called with a reply's id when Retry is pressed under it. */
  onRetry?: (id: string) => void;
  /** Called when a reply is rated, or the rating is taken back (null). */
  onFeedback?: (id: string, value: Feedback) => void;
  /** Header label shown in the top instrument bar. Set to empty string to hide header. */
  model?: string;
  /** Optional initial messages when running in uncontrolled demo mode. */
  initialMessages?: ChatMessage[];
  /** Optional pre-filled composer draft in demo mode. */
  initialDraft?: string;
  /** Optional canned replies cycled in demo mode. */
  demoReplies?: string[];
  placeholder?: string;
  className?: string;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const AT_BOTTOM = 8;
const PAD = 16;
const WORDS = /(\s+)/;

const DEMO_HISTORY: ChatMessage[] = [
  {
    id: "u1",
    role: "user",
    text: "How should I compose a Dialog trigger with a Dive UI Button without asChild?",
  },
  {
    id: "a1",
    role: "assistant",
    text: "Pass the Button directly through Base UI's render prop: <DialogTrigger render={<Button variant=\"outline\" />}>Open</DialogTrigger>. Props, refs, and ARIA attributes merge cleanly without an extra Slot wrapper.",
  },
  {
    id: "u2",
    role: "user",
    text: "What about enter and exit transitions?",
  },
  {
    id: "a2",
    role: "assistant",
    text: "Drive them with Tailwind transitions and Base UI's native data-[starting-style] and data-[ending-style] attributes. The popup animates from opacity-0 scale-95 on mount and reverses cleanly before unmounting.",
  },
];

const DEMO_DRAFT = "How do I pull components from @dive?";

const DEMO_REPLIES = [
  "Register \"@dive\": \"https://dive-ui.top/r/{name}.json\" under registries in components.json, then run pnpm dlx shadcn@latest add @dive/ai-chat. Every primitive lands directly in your repository with zero Radix dependencies.",
  "You can also connect your editor or coding agent to https://dive-ui.top/api/mcp to search all 325 components and fetch source code on demand.",
];

/** Group messages into turns, each starting with a user prompt. */
function toTurns(messages: ChatMessage[]) {
  const turns: ChatMessage[][] = [];
  for (const message of messages) {
    const last = turns.at(-1);
    if (message.role === "user" || !last) {
      turns.push([message]);
    } else {
      last.push(message);
    }
  }
  return turns;
}

/**
 * Interactive demo state: streams replies word by word, supports Stop and Retry.
 */
function useDemoChat(
  active: boolean,
  initialMessages: ChatMessage[],
  demoReplies: string[],
) {
  const [messages, setMessages] = useState(initialMessages);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sent = useRef(0);

  const clear = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => clear, [clear]);

  const stream = useCallback((id: string, full: string) => {
    const tokens = full.includes(" ")
      ? full.split(WORDS)
      : Array.from(full);
    const stepBase = full.includes(" ") ? 2 : 3;
    let shown = 0;
    setStatus("submitted");
    const tick = () => {
      shown = Math.min(
        tokens.length,
        shown + stepBase + Math.floor(Math.random() * 3),
      );
      const text = tokens.slice(0, shown).join("");
      setStatus(shown >= tokens.length ? "ready" : "streaming");
      setMessages((list) => {
        const rest = list.filter((m) => m.id !== id);
        return [...rest, { id, role: "assistant", text }];
      });
      if (shown < tokens.length) {
        timer.current = setTimeout(tick, 38 + Math.random() * 42);
      }
    };
    timer.current = setTimeout(tick, 550);
  }, []);

  const send = (text: string) => {
    if (!active) return;
    clear();
    const n = sent.current++;
    const reply = demoReplies[n % demoReplies.length];
    setMessages((list) => [...list, { id: `u-${n}`, role: "user", text }]);
    stream(`a-${n}`, reply);
  };

  const stop = () => {
    clear();
    setStatus("ready");
  };

  const retry = (id: string) => {
    const old = messages.find((m) => m.id === id);
    if (!old) return;
    clear();
    setMessages((list) => list.filter((m) => m.id !== id));
    stream(`${id}~`, old.text);
  };

  return { messages, status, send, stop, retry };
}

function useAtBottom(
  viewport: React.RefObject<HTMLDivElement | null>,
  content: React.RefObject<HTMLDivElement | null>,
) {
  const [atBottom, setAtBottom] = useState(true);
  const check = useCallback(() => {
    const el = viewport.current;
    if (el) {
      setAtBottom(
        el.scrollHeight - el.scrollTop - el.clientHeight <= AT_BOTTOM,
      );
    }
  }, [viewport]);

  useEffect(() => {
    const el = content.current;
    if (!el) return;
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [content, check]);

  return { atBottom, check };
}

function useViewportHeight(viewport: React.RefObject<HTMLDivElement | null>) {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setHeight(el.clientHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewport]);
  return height;
}

const smooth = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

export default function AIChat({
  messages: messagesProp,
  status: statusProp,
  onSend,
  onStop,
  onRetry,
  onFeedback,
  model = "DIVE · AGENT",
  initialMessages = DEMO_HISTORY,
  initialDraft = DEMO_DRAFT,
  demoReplies = DEMO_REPLIES,
  placeholder = "Ask anything...",
  className,
}: AIChatProps) {
  const isDemo = messagesProp === undefined;
  const demo = useDemoChat(isDemo, initialMessages, demoReplies);
  const messages = messagesProp ?? demo.messages;
  const status = isDemo ? demo.status : (statusProp ?? "ready");
  const responding = status === "submitted" || status === "streaming";

  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const lastTurn = useRef<HTMLDivElement>(null);
  const { atBottom, check } = useAtBottom(viewport, content);
  const viewportHeight = useViewportHeight(viewport);

  const turns = toTurns(messages);
  const lastUser = turns.at(-1)?.[0];
  const [pinned, setPinned] = useState<string | null>(null);
  const seen = useRef(lastUser?.id);

  useLayoutEffect(() => {
    const el = viewport.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, []);

  useLayoutEffect(() => {
    if (!lastUser || lastUser.id === seen.current) return;
    seen.current = lastUser.id;
    if (lastUser.role === "user") {
      setPinned(lastUser.id);
    }
  }, [lastUser]);

  useLayoutEffect(() => {
    const el = viewport.current;
    const turn = lastTurn.current;
    if (!(pinned && el && turn)) return;
    el.scrollTo({ top: turn.offsetTop - PAD, behavior: smooth() });
  }, [pinned]);

  const toBottom = () => {
    const el = viewport.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: smooth() });
  };

  const send = (text: string) => {
    if (isDemo) {
      demo.send(text);
    } else {
      onSend?.(text);
    }
  };
  const stop = () => (isDemo ? demo.stop() : onStop?.());
  const retry = (id: string) => (isDemo ? demo.retry(id) : onRetry?.(id));

  const lastReply = messages.at(-1);
  const streamingId =
    status === "streaming" && lastReply?.role === "assistant"
      ? lastReply.id
      : null;
  const waiting = status === "submitted" && lastReply?.role === "user";

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative flex h-[520px] w-full flex-col overflow-hidden rounded-xl border border-border/60 bg-background/60",
          className,
        )}
        data-status={status}
      >
        {/* Minimal monochrome instrument header */}
        {model ? (
          <div className="flex shrink-0 items-center justify-between border-b border-border/50 px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "size-1.5 rounded-full transition-colors duration-200",
                  responding
                    ? "animate-pulse bg-foreground"
                    : "bg-muted-foreground/45",
                )}
              />
              <span className="text-foreground/85">{model}</span>
            </div>
            <span className="tabular-nums">
              {responding
                ? "STREAMING"
                : `${String(turns.length).padStart(2, "0")} TURNS`}
            </span>
          </div>
        ) : null}

        {/* Thread viewport */}
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div
            className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_bottom,black_calc(100%-20px),transparent)] [scrollbar-width:thin]"
            onScroll={check}
            ref={viewport}
          >
            <div className="flex flex-col gap-6 px-4 pt-5 pb-6" ref={content}>
              {turns.map((turn, i) => {
                const isLast = i === turns.length - 1;
                const fill =
                  isLast && pinned === turn[0].id && viewportHeight > 0;
                return (
                  <div
                    className="flex flex-col gap-4"
                    key={turn[0].id}
                    ref={isLast ? lastTurn : undefined}
                    style={
                      fill
                        ? { minHeight: viewportHeight - PAD - 24 }
                        : undefined
                    }
                  >
                    {turn.map((message) =>
                      message.role === "user" ? (
                        <UserBubble
                          fresh={pinned === message.id}
                          key={message.id}
                          text={message.text}
                        />
                      ) : (
                        <Reply
                          index={i + 1}
                          isLatest={message.id === lastReply?.id}
                          key={message.id}
                          message={message}
                          onFeedback={onFeedback}
                          onRetry={
                            responding || message.id !== lastReply?.id
                              ? undefined
                              : retry
                          }
                          streaming={message.id === streamingId}
                        />
                      ),
                    )}
                    {isLast && waiting ? <Thinking /> : null}
                    {isLast && status === "error" ? (
                      <p className="flex items-center gap-2 text-[13px] text-destructive">
                        Something went wrong.
                        {lastReply ? (
                          <button
                            className="rounded-md px-2 py-0.5 font-medium underline-offset-2 outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={() => retry(lastReply.id)}
                            type="button"
                          >
                            Retry
                          </button>
                        ) : null}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <JumpPill
            onClick={toBottom}
            show={!atBottom}
            streaming={streamingId !== null}
          />
        </div>

        <Composer
          initial={isDemo ? initialDraft : ""}
          onSend={send}
          onStop={stop}
          placeholder={placeholder}
          responding={responding}
        />
        <p aria-live="polite" className="sr-only">
          {status === "streaming" ? "Replying" : ""}
        </p>
      </div>
    </MotionConfig>
  );
}

function UserBubble({ text, fresh }: { text: string; fresh: boolean }) {
  return (
    <motion.p
      animate={{ opacity: 1, transform: "translateY(0px)" }}
      className="max-w-[84%] self-end whitespace-pre-wrap text-pretty rounded-2xl rounded-br-sm border border-border/70 bg-secondary/75 px-3.5 py-2 text-[13.5px] leading-relaxed text-foreground"
      initial={fresh ? { opacity: 0, transform: "translateY(8px)" } : false}
      transition={{ duration: 0.24, ease: EASE_OUT }}
    >
      {text}
    </motion.p>
  );
}

function StreamedText({
  text,
  streaming,
}: {
  text: string;
  streaming: boolean;
}) {
  const [settled] = useState(() => (streaming ? 0 : text.length));
  const tokens = text.includes(" ") ? text.split(WORDS) : Array.from(text);
  let offset = 0;

  return (
    <>
      {tokens.map((token) => {
        const start = offset;
        offset += token.length;
        if (start < settled) {
          return token;
        }
        return (
          <motion.span
            animate={{ opacity: 1, filter: "blur(0px)" }}
            initial={{ opacity: 0, filter: "blur(2px)" }}
            key={start}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {token}
          </motion.span>
        );
      })}
      {streaming ? (
        <motion.span
          animate={{ opacity: [1, 0.2, 1] }}
          aria-hidden="true"
          className="ml-0.5 inline-block h-[14px] w-[2px] translate-y-[2px] bg-foreground/80 align-baseline"
          transition={{
            duration: 0.9,
            ease: "easeInOut",
            repeat: Number.POSITIVE_INFINITY,
          }}
        />
      ) : null}
    </>
  );
}

function Reply({
  index,
  message,
  streaming,
  isLatest,
  onRetry,
  onFeedback,
}: {
  index: number;
  message: ChatMessage;
  streaming: boolean;
  isLatest: boolean;
  onRetry?: (id: string) => void;
  onFeedback?: (id: string, value: Feedback) => void;
}) {
  return (
    <div className="group/reply flex flex-col gap-1.5">
      <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground/70 uppercase tabular-nums">
        {String(index).padStart(2, "0")} · RESPONSE
      </span>
      <div className="text-pretty text-[14px] leading-7 text-foreground/90">
        <StreamedText streaming={streaming} text={message.text} />
      </div>
      <AnimatePresence initial={false}>
        {streaming ? null : (
          <motion.div
            animate={{ opacity: 1 }}
            initial={{ opacity: 0 }}
            transition={{ duration: 0.18, delay: 0.08 }}
          >
            <Actions
              alwaysShown={isLatest}
              id={message.id}
              onFeedback={onFeedback}
              onRetry={onRetry}
              text={message.text}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const iconButton = cn(
  "group/tip relative flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-hidden",
  "transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
  "hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
  "disabled:pointer-events-none disabled:opacity-35",
);

function Tip({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 translate-y-0.5 whitespace-nowrap rounded-md border border-border/70 bg-popover px-1.5 py-0.5 font-mono text-[10px] text-popover-foreground opacity-0 shadow-sm transition-[opacity,translate] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover/tip:translate-y-0 [@media(hover:hover)]:group-hover/tip:opacity-100 [@media(hover:hover)]:group-hover/tip:delay-250"
    >
      {children}
    </span>
  );
}

const face =
  "absolute inset-0 flex items-center justify-center transition-[opacity,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]";

function Swap({
  on,
  off,
  active,
}: {
  on: ReactNode;
  off: ReactNode;
  active: boolean;
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(face, active ? "opacity-0 blur-[2px]" : "opacity-100")}
      >
        {off}
      </span>
      <span
        aria-hidden="true"
        className={cn(face, active ? "opacity-100" : "opacity-0 blur-[2px]")}
      >
        {on}
      </span>
    </>
  );
}

function Actions({
  id,
  text,
  alwaysShown,
  onRetry,
  onFeedback,
}: {
  id: string;
  text: string;
  alwaysShown: boolean;
  onRetry?: (id: string) => void;
  onFeedback?: (id: string, value: Feedback) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState<Feedback>(null);

  useEffect(() => {
    if (!copied) return;
    const reset = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(reset);
  }, [copied]);

  const rate = (value: Exclude<Feedback, null>) => {
    const next = rating === value ? null : value;
    setRating(next);
    onFeedback?.(id, next);
  };

  return (
    <div
      className={cn(
        "-ml-1.5 flex items-center gap-0.5 transition-opacity duration-150",
        !alwaysShown &&
          "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:focus-within:opacity-100 [@media(hover:hover)]:group-hover/reply:opacity-100",
      )}
    >
      <button
        aria-label={copied ? "Copied" : "Copy reply"}
        className={iconButton}
        onClick={() => {
          navigator.clipboard?.writeText(text).catch(() => undefined);
          setCopied(true);
        }}
        type="button"
      >
        <Swap
          active={copied}
          off={<Copy className="size-3.5" />}
          on={<Check className="size-3.5 text-foreground" strokeWidth={2.25} />}
        />
        <Tip>Copy</Tip>
      </button>
      <button
        aria-label="Good reply"
        aria-pressed={rating === "up"}
        className={cn(iconButton, rating === "up" && "text-foreground")}
        onClick={() => rate("up")}
        type="button"
      >
        <ThumbUp filled={rating === "up"} />
        <Tip>Good</Tip>
      </button>
      <button
        aria-label="Bad reply"
        aria-pressed={rating === "down"}
        className={cn(iconButton, rating === "down" && "text-foreground")}
        onClick={() => rate("down")}
        type="button"
      >
        <ThumbDown filled={rating === "down"} />
        <Tip>Bad</Tip>
      </button>
      <button
        aria-label="Retry"
        className={iconButton}
        disabled={!onRetry}
        onClick={() => onRetry?.(id)}
        type="button"
      >
        <RotateCcw className="size-3.5" />
        <Tip>Retry</Tip>
      </button>
      <AnimatePresence>
        {copied ? (
          <motion.span
            animate={{ opacity: 1, filter: "blur(0px)" }}
            className="pl-1 font-mono text-[11px] text-muted-foreground"
            exit={{ opacity: 0, filter: "blur(2px)" }}
            initial={{ opacity: 0, filter: "blur(2px)" }}
            transition={{ duration: 0.16 }}
          >
            Copied
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function ThumbUp({ filled }: { filled: boolean }) {
  return (
    <span className="relative size-3.5">
      <ThumbsUp className="absolute inset-0 size-3.5" />
      <ThumbsUp
        className={cn(
          "absolute inset-0 size-3.5 fill-current transition-[clip-path] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          filled
            ? "[clip-path:inset(0_0_0_0)]"
            : "[clip-path:inset(100%_0_0_0)]",
        )}
      />
    </span>
  );
}

function ThumbDown({ filled }: { filled: boolean }) {
  return (
    <span className="relative size-3.5">
      <ThumbsDown className="absolute inset-0 size-3.5" />
      <ThumbsDown
        className={cn(
          "absolute inset-0 size-3.5 fill-current transition-[clip-path] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          filled
            ? "[clip-path:inset(0_0_0_0)]"
            : "[clip-path:inset(0_0_100%_0)]",
        )}
      />
    </span>
  );
}

function Thinking() {
  return (
    <motion.div
      animate={{ opacity: 1 }}
      aria-label="Thinking"
      className="flex h-7 items-center gap-2"
      initial={{ opacity: 0 }}
      role="status"
      transition={{ duration: 0.18, delay: 0.12 }}
    >
      <span className="size-3.5 animate-spin rounded-full border-[1.5px] border-border border-t-foreground" />
      <Shimmer>Thinking</Shimmer>
    </motion.div>
  );
}

function Shimmer({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const sweep = el.animate(
      [{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }],
      { duration: 1500, iterations: Number.POSITIVE_INFINITY, easing: "linear" },
    );
    return () => sweep.cancel();
  }, []);

  return (
    <span
      className="bg-[length:250%_100%] bg-[position:100%_0] bg-clip-text font-mono text-xs tracking-[0.12em] text-transparent uppercase [background-image:linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)]"
      ref={ref}
    >
      {children}
    </span>
  );
}

function JumpPill({
  show,
  streaming,
  onClick,
}: {
  show: boolean;
  streaming: boolean;
  onClick: () => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
      <AnimatePresence>
        {show ? (
          <motion.button
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            aria-label={streaming ? "Jump to the new reply" : "Jump to latest"}
            className="pointer-events-auto flex h-7 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border border-border/80 bg-popover px-2.5 font-mono text-[11px] text-popover-foreground shadow-sm outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            exit={{ opacity: 0, transform: "translateY(6px) scale(0.96)" }}
            initial={{ opacity: 0, transform: "translateY(6px) scale(0.96)" }}
            layout
            onClick={onClick}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            type="button"
          >
            <AnimatePresence initial={false} mode="popLayout">
              {streaming ? (
                <motion.span
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-1.5 pl-0.5"
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0 }}
                  key="new"
                  transition={{ duration: 0.15 }}
                >
                  <motion.span
                    animate={{ opacity: [1, 0.25, 1] }}
                    className="size-1.5 rounded-full bg-foreground"
                    transition={{
                      duration: 1,
                      repeat: Number.POSITIVE_INFINITY,
                    }}
                  />
                  NEW
                </motion.span>
              ) : null}
            </AnimatePresence>
            <motion.span layout="position">
              <ArrowDown className="size-3.5" />
            </motion.span>
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Composer({
  initial,
  placeholder,
  responding,
  onSend,
  onStop,
}: {
  initial: string;
  placeholder: string;
  responding: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [value, setValue] = useState(initial);
  const ref = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim().length > 0 && !responding;

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when text changes
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [value]);

  const submit = () => {
    if (!canSend) return;
    onSend(value.trim());
    setValue("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="shrink-0 border-t border-border/50 bg-background/70 p-3">
      <div className="flex items-end gap-2 rounded-xl border border-border/75 bg-card/70 py-1.5 pr-1.5 pl-3.5 transition-[border-color,box-shadow] duration-150 has-[textarea:focus-visible]:border-foreground/30 has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-foreground/15">
        <textarea
          aria-label="Message"
          className="min-h-8 flex-1 resize-none bg-transparent py-[5px] text-[14px] leading-[22px] text-foreground caret-foreground outline-hidden placeholder:text-muted-foreground"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          ref={ref}
          rows={1}
          value={value}
        />
        <span
          aria-hidden="true"
          className={cn(
            "mb-[7px] hidden h-[18px] items-center rounded border border-border/70 bg-secondary/70 px-1.5 font-mono text-[10px] text-muted-foreground transition-opacity duration-150 sm:flex [@media(pointer:coarse)]:hidden",
            canSend ? "opacity-100" : "opacity-0",
          )}
        >
          ↵
        </span>
        <button
          aria-label={responding ? "Stop response" : "Send message"}
          className={cn(
            "relative size-8 shrink-0 cursor-pointer rounded-lg",
            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
            "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]",
            responding || canSend
              ? "bg-foreground text-background hover:opacity-90"
              : "bg-secondary text-muted-foreground/50",
          )}
          disabled={!(responding || canSend)}
          onClick={responding ? onStop : submit}
          type="button"
        >
          <Swap
            active={responding}
            off={<ArrowUp className="size-4" strokeWidth={2.25} />}
            on={<span className="size-2.5 rounded-[2px] bg-current" />}
          />
        </button>
      </div>
    </div>
  );
}
