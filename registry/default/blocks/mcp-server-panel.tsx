"use client";

import type {
  ButtonHTMLAttributes,
  ComponentProps,
  FormEvent,
  ReactNode,
} from "react";
import { useState } from "react";
import {
  ChevronRightIcon,
  KeyRoundIcon,
  MoreHorizontalIcon,
  PlugIcon,
  PlusIcon,
  PowerIcon,
  RotateCwIcon,
  Trash2Icon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/default/ui/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/default/ui/collapsible";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/registry/default/ui/dialog";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/default/ui/menu";

export type McpServerStatus =
  | "connected"
  | "connecting"
  | "needs-auth"
  | "failed"
  | "disconnected";

export type McpTransport = "streamable-http" | "sse" | "stdio" | (string & {});

export type McpServerPanelVariant = "tray" | "surface" | "minimal";
export type McpServerPanelSize = "sm" | "default" | "lg";

export interface McpServer {
  id: string;
  name: string;
  transport: McpTransport;
  status: McpServerStatus;
  tools: readonly string[];
  /** Explicit enabled flag; defaults to `status !== "disconnected"`. */
  enabled?: boolean;
  /** Optional endpoint URL or CLI command for the server. */
  endpoint?: string;
  /** Optional short summary shown inside the expanded drawer. */
  description?: string;
  /** Optional custom server icon; defaults to lucide PlugIcon. */
  icon?: ReactNode;
  /** Optional round-trip latency in milliseconds (displayed when connected). */
  latencyMs?: number;
}

export interface McpServerDraft {
  name: string;
  transport: McpTransport;
  endpoint?: string;
}

export interface McpConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (draft: McpServerDraft) => void;
  title?: string;
  description?: string;
}

export interface McpServerActionProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual emphasis of the inline action button. */
  tone?: "default" | "primary" | "warning" | "danger";
}

export interface McpServerPanelProps
  extends Omit<ComponentProps<"div">, "children" | "title" | "onToggle"> {
  servers: readonly McpServer[];
  /** Visual frame style matching Dive UI's tray / surface / minimal system. */
  variant?: McpServerPanelVariant;
  /** Row spacing and typography density. */
  size?: McpServerPanelSize;
  /** Header title text or node (ignored when `header` slot is provided). */
  title?: ReactNode;
  /** Controlled expanded server id. */
  expandedId?: string;
  /** Uncontrolled initial expanded server id. */
  defaultExpandedId?: string;
  /** Called when a server row is expanded or collapsed. */
  onToggle?: (id: string) => void;
  /** Adds Connect / Disconnect to the row overflow menu. */
  onToggleEnabled?: (id: string, enabled: boolean) => void;
  /** Adds the header "+" button that opens `McpConfigDialog`. */
  onAdd?: (draft: McpServerDraft) => void;
  /** Adds Remove to the row overflow menu. */
  onRemove?: (id: string) => void;
  /** Adds Authorize for `needs-auth` servers. */
  onAuthorize?: (id: string) => void;
  /** Adds Retry for `failed` servers. */
  onReconnect?: (id: string) => void;
  /** Custom header slot replacing the default title + connected counter. */
  header?: ReactNode;
  /** Custom action slot rendered on the right of the default header bar. */
  headerAction?: ReactNode;
  /** Custom footer rendered below the server list. */
  footer?: ReactNode;
  /** Optional per-server action slot rendered inside the expanded drawer. */
  renderServerActions?: (server: McpServer) => ReactNode;
  /** Fallback content shown when `servers` is empty. */
  emptyState?: ReactNode;
}

const TRANSPORTS: readonly { value: McpTransport; label: string }[] = [
  { value: "streamable-http", label: "Streamable HTTP" },
  { value: "sse", label: "SSE" },
  { value: "stdio", label: "stdio" },
];

const JSON_PLACEHOLDER = `{
  "mcpServers": {
    "figma": {
      "url": "https://mcp.figma.com/mcp"
    }
  }
}`;

const STATUS_DOT: Record<McpServerStatus, string> = {
  connected: "bg-emerald-500",
  connecting: "bg-foreground/35 animate-pulse",
  "needs-auth": "bg-amber-500",
  failed: "bg-red-500",
  disconnected: "bg-muted-foreground/35",
};

const STATUS_LABEL: Record<McpServerStatus, string> = {
  connected: "connected",
  connecting: "connecting",
  "needs-auth": "needs auth",
  failed: "failed",
  disconnected: "disconnected",
};

const SIZE_STYLES: Record<
  McpServerPanelSize,
  {
    cardPadding: string;
    headerPadding: string;
    rowPadding: string;
    titleText: string;
    rowText: string;
    drawerPadding: string;
  }
> = {
  sm: {
    cardPadding: "p-2",
    headerPadding: "px-1.5 pt-0.5 pb-1.5",
    rowPadding: "px-1.5 py-1.5",
    titleText: "text-xs",
    rowText: "text-xs",
    drawerPadding: "ps-7 pe-1.5 pb-2",
  },
  default: {
    cardPadding: "p-3",
    headerPadding: "px-1.5 pt-0.5 pb-2",
    rowPadding: "px-2 py-2",
    titleText: "text-[13px]",
    rowText: "text-[13.5px]",
    drawerPadding: "ps-8 pe-2 pb-2.5",
  },
  lg: {
    cardPadding: "p-3.5",
    headerPadding: "px-2 pt-1 pb-2.5",
    rowPadding: "px-2.5 py-2.5",
    titleText: "text-sm",
    rowText: "text-sm",
    drawerPadding: "ps-9 pe-2.5 pb-3",
  },
};

function parseMcpJsonDraft(raw: string): McpServerDraft | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const serversObj =
      (parsed.mcpServers as Record<string, unknown> | undefined) ?? parsed;
    const [firstName, firstConfig] = Object.entries(serversObj)[0] ?? [];
    if (!firstName || typeof firstConfig !== "object" || !firstConfig) {
      return null;
    }
    const cfg = firstConfig as Record<string, unknown>;
    if (typeof cfg.command === "string") {
      const args = Array.isArray(cfg.args)
        ? cfg.args.filter((a): a is string => typeof a === "string").join(" ")
        : "";
      return {
        name: firstName,
        transport: "stdio",
        endpoint: [cfg.command, args].filter(Boolean).join(" "),
      };
    }
    if (typeof cfg.url === "string") {
      const isSse = cfg.url.toLowerCase().includes("sse");
      return {
        name: firstName,
        transport: isSse ? "sse" : "streamable-http",
        endpoint: cfg.url,
      };
    }
    return { name: firstName, transport: "streamable-http" };
  } catch {
    return null;
  }
}

export function McpServerStatusDot({
  status,
  showLabel = false,
  className,
}: {
  status: McpServerStatus;
  showLabel?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", STATUS_DOT[status])}
      />
      {showLabel ? (
        <span className="font-mono text-[11px] text-muted-foreground">
          {STATUS_LABEL[status]}
        </span>
      ) : (
        <span className="sr-only">{STATUS_LABEL[status]}</span>
      )}
    </span>
  );
}

export function McpServerAction({
  tone = "default",
  className,
  type = "button",
  ...props
}: McpServerActionProps) {
  return (
    <button
      className={cn(
        "inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 text-[11px] font-medium",
        "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-40",
        tone === "primary" &&
          "bg-foreground text-background hover:bg-foreground/90",
        tone === "warning" &&
          "bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-300",
        tone === "danger" &&
          "text-muted-foreground hover:bg-destructive/12 hover:text-destructive",
        tone === "default" &&
          "bg-foreground/[0.06] text-foreground/85 hover:bg-foreground/[0.1] hover:text-foreground",
        className,
      )}
      type={type}
      {...props}
    />
  );
}

export function McpConfigDialog({
  open,
  onOpenChange,
  onSubmit,
  title = "Add MCP Server",
  description = "Connect a Model Context Protocol server via URL, stdio command, or JSON config.",
}: McpConfigDialogProps) {
  const [mode, setMode] = useState<"form" | "json">("form");
  const [name, setName] = useState("");
  const [transport, setTransport] = useState<McpTransport>("streamable-http");
  const [endpoint, setEndpoint] = useState("");
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);

  const reset = () => {
    setName("");
    setTransport("streamable-http");
    setEndpoint("");
    setJsonText("");
    setJsonError(null);
    setMode("form");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mode === "json") {
      const parsed = parseMcpJsonDraft(jsonText);
      if (!parsed) {
        setJsonError("Invalid JSON. Expected an mcpServers object.");
        return;
      }
      onSubmit(parsed);
      reset();
      onOpenChange(false);
      return;
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      return;
    }
    onSubmit({
      name: trimmedName,
      transport,
      endpoint: endpoint.trim() || undefined,
    });
    reset();
    onOpenChange(false);
  };

  const canSubmit =
    mode === "form" ? name.trim().length > 0 : jsonText.trim().length > 0;

  return (
    <Dialog
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          reset();
        }
        onOpenChange(nextOpen);
      }}
      open={open}
    >
      <DialogPopup className="max-w-md">
        <form className="flex flex-col" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
            <DialogDescription className="text-xs">
              {description}
            </DialogDescription>
          </DialogHeader>

          <DialogPanel className="space-y-4">
            <div className="inline-flex rounded-lg bg-muted p-0.5 ring-1 ring-border/60">
              {(["form", "json"] as const).map((tab) => (
                <button
                  aria-pressed={mode === tab}
                  className={cn(
                    "cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors",
                    mode === tab
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  key={tab}
                  onClick={() => {
                    setMode(tab);
                    setJsonError(null);
                  }}
                  type="button"
                >
                  {tab === "form" ? "Form" : "JSON"}
                </button>
              ))}
            </div>

            {mode === "form" ? (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label
                    className="block text-xs font-medium text-foreground"
                    htmlFor="mcp-server-name"
                  >
                    Name
                  </label>
                  <input
                    className="h-9 w-full rounded-lg bg-background px-3 text-sm text-foreground ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    id="mcp-server-name"
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. figma-mcp"
                    type="text"
                    value={name}
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-foreground">
                    Transport
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TRANSPORTS.map((item) => {
                      const selected = transport === item.value;
                      return (
                        <button
                          aria-pressed={selected}
                          className={cn(
                            "cursor-pointer rounded-lg px-2.5 py-1.5 font-mono text-[11px] transition-colors ring-1",
                            selected
                              ? "bg-foreground text-background ring-foreground"
                              : "bg-background text-muted-foreground ring-border hover:text-foreground",
                          )}
                          key={item.value}
                          onClick={() => setTransport(item.value)}
                          type="button"
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    className="block text-xs font-medium text-foreground"
                    htmlFor="mcp-server-endpoint"
                  >
                    {transport === "stdio" ? "Command" : "Server URL"}
                  </label>
                  <input
                    className="h-9 w-full rounded-lg bg-background px-3 font-mono text-xs text-foreground ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    id="mcp-server-endpoint"
                    onChange={(e) => setEndpoint(e.target.value)}
                    placeholder={
                      transport === "stdio"
                        ? "npx -y @modelcontextprotocol/server-filesystem"
                        : "https://mcp.example.com/mcp"
                    }
                    type="text"
                    value={endpoint}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label
                  className="block text-xs font-medium text-foreground"
                  htmlFor="mcp-server-json"
                >
                  mcpServers JSON
                </label>
                <textarea
                  className="min-h-32 w-full resize-none rounded-lg bg-background p-3 font-mono text-xs text-foreground ring-1 ring-border outline-none placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring"
                  id="mcp-server-json"
                  onChange={(e) => {
                    setJsonText(e.target.value);
                    setJsonError(null);
                  }}
                  placeholder={JSON_PLACEHOLDER}
                  value={jsonText}
                />
                {jsonError ? (
                  <p className="text-xs text-destructive">{jsonError}</p>
                ) : null}
              </div>
            )}
          </DialogPanel>

          <DialogFooter>
            <DialogClose render={<Button size="sm" variant="ghost" />}>
              Cancel
            </DialogClose>
            <Button disabled={!canSubmit} size="sm" type="submit">
              Add server
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}

export function McpServerPanel({
  servers,
  variant = "tray",
  size = "default",
  title = "Servers",
  expandedId: controlledExpandedId,
  defaultExpandedId = "",
  onToggle,
  onToggleEnabled,
  onAdd,
  onRemove,
  onAuthorize,
  onReconnect,
  header,
  headerAction,
  footer,
  renderServerActions,
  emptyState,
  className,
  ...props
}: McpServerPanelProps) {
  const [uncontrolledExpandedId, setUncontrolledExpandedId] =
    useState(defaultExpandedId);
  const [dialogOpen, setDialogOpen] = useState(false);

  const isControlled = controlledExpandedId !== undefined;
  const activeExpandedId = isControlled
    ? controlledExpandedId
    : uncontrolledExpandedId;

  const handleToggle = (id: string) => {
    if (!isControlled) {
      setUncontrolledExpandedId((current) => (current === id ? "" : id));
    }
    onToggle?.(id);
  };

  const connected = servers.filter(
    (server) => server.status === "connected",
  ).length;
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
          "rounded-[18px] bg-card ring-1 ring-border/80",
          "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_20px_-10px_rgb(0_0_0/0.12)]",
        )
      : variant === "surface"
        ? "rounded-[18px] bg-card ring-1 ring-border/85 shadow-sm"
        : "rounded-xl bg-transparent ring-1 ring-border/65 shadow-none";

  return (
    <div
      className={cn("w-full max-w-sm", className)}
      data-slot="mcp-server-panel"
      data-variant={variant}
      data-size={size}
      {...props}
    >
      <div className={shellClass}>
        <div className={cn("flex flex-col", cardClass, sizeStyle.cardPadding)}>
          {header ? (
            <div className={sizeStyle.headerPadding}>{header}</div>
          ) : (
            <div
              className={cn(
                "flex items-center justify-between gap-2",
                sizeStyle.headerPadding,
              )}
            >
              <div className="flex min-w-0 items-baseline gap-2">
                <span
                  className={cn(
                    "truncate font-medium text-foreground",
                    sizeStyle.titleText,
                  )}
                >
                  {title}
                </span>
                <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                  {`${connected} of ${servers.length} connected`}
                </span>
              </div>
              {headerAction ? (
                <div className="shrink-0">{headerAction}</div>
              ) : onAdd ? (
                <button
                  aria-label="Add MCP server"
                  className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setDialogOpen(true)}
                  title="Add MCP server"
                  type="button"
                >
                  <PlusIcon aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>
          )}

          {servers.length === 0 ? (
            <div className="px-2 py-6 text-center text-xs text-muted-foreground">
              {emptyState ?? "No MCP servers configured."}
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {servers.map((server) => {
                const expanded = activeExpandedId === server.id;
                const isEnabled =
                  server.enabled ?? server.status !== "disconnected";
                const customActions = renderServerActions?.(server);
                const hasMenu =
                  (server.status === "needs-auth" && Boolean(onAuthorize)) ||
                  (server.status === "failed" && Boolean(onReconnect)) ||
                  Boolean(onToggleEnabled) ||
                  Boolean(onRemove);

                return (
                  <Collapsible
                    key={server.id}
                    onOpenChange={() => handleToggle(server.id)}
                    open={expanded}
                  >
                    <div
                      className={cn(
                        "group flex items-center gap-1 rounded-xl transition-colors duration-150 hover:bg-foreground/[0.04]",
                        sizeStyle.rowPadding,
                      )}
                    >
                      <CollapsibleTrigger
                        className={cn(
                          "flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg text-start",
                          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                        )}
                      >
                        <ChevronRightIcon
                          aria-hidden="true"
                          className={cn(
                            "size-3 shrink-0 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                            expanded && "rotate-90",
                          )}
                        />
                        <span
                          className={cn(
                            "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5",
                            !isEnabled && "opacity-45",
                          )}
                        >
                          {server.icon ?? <PlugIcon aria-hidden="true" />}
                        </span>
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate transition-colors",
                            isEnabled
                              ? "text-foreground/90 group-hover:text-foreground"
                              : "text-muted-foreground",
                            sizeStyle.rowText,
                          )}
                        >
                          {server.name}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                          {server.status === "connected"
                            ? `${server.tools.length} tools`
                            : STATUS_LABEL[server.status]}
                        </span>
                        <McpServerStatusDot status={server.status} />
                      </CollapsibleTrigger>

                      {hasMenu ? (
                        <Menu>
                          <MenuTrigger
                            aria-label={`Actions for ${server.name}`}
                            className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground/60 opacity-70 transition-all duration-150 hover:bg-foreground/[0.06] hover:text-foreground hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring group-hover:opacity-100 data-popup-open:bg-foreground/[0.06] data-popup-open:text-foreground data-popup-open:opacity-100"
                          >
                            <MoreHorizontalIcon
                              aria-hidden="true"
                              className="size-3.5"
                            />
                          </MenuTrigger>
                          <MenuPopup align="end" className="w-40">
                            {server.status === "needs-auth" && onAuthorize ? (
                              <MenuItem
                                className="text-xs"
                                onClick={() => onAuthorize(server.id)}
                              >
                                <KeyRoundIcon className="size-3.5" />
                                Authorize
                              </MenuItem>
                            ) : null}
                            {server.status === "failed" && onReconnect ? (
                              <MenuItem
                                className="text-xs"
                                onClick={() => onReconnect(server.id)}
                              >
                                <RotateCwIcon className="size-3.5" />
                                Retry
                              </MenuItem>
                            ) : null}
                            {onToggleEnabled ? (
                              <MenuItem
                                className="text-xs"
                                onClick={() =>
                                  onToggleEnabled(server.id, !isEnabled)
                                }
                              >
                                <PowerIcon className="size-3.5" />
                                {isEnabled ? "Disconnect" : "Connect"}
                              </MenuItem>
                            ) : null}
                            {onRemove &&
                            (onToggleEnabled ||
                              (server.status === "needs-auth" && onAuthorize) ||
                              (server.status === "failed" && onReconnect)) ? (
                              <MenuSeparator />
                            ) : null}
                            {onRemove ? (
                              <MenuItem
                                className="text-xs"
                                onClick={() => onRemove(server.id)}
                                variant="destructive"
                              >
                                <Trash2Icon className="size-3.5" />
                                Remove
                              </MenuItem>
                            ) : null}
                          </MenuPopup>
                        </Menu>
                      ) : null}
                    </div>

                    <CollapsiblePanel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                      <div
                        className={cn(
                          "flex flex-col gap-1.5 pt-0.5",
                          sizeStyle.drawerPadding,
                        )}
                      >
                        {server.description ? (
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {server.description}
                          </p>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                          <span>{server.transport}</span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span>{STATUS_LABEL[server.status]}</span>
                          {server.status === "connected" &&
                          server.latencyMs !== undefined ? (
                            <>
                              <span aria-hidden="true" className="opacity-40">
                                ·
                              </span>
                              <span className="tabular-nums">
                                {`${server.latencyMs}ms`}
                              </span>
                            </>
                          ) : null}
                          {customActions ? (
                            <span className="ms-auto flex items-center gap-1">
                              {customActions}
                            </span>
                          ) : null}
                        </div>

                        {server.tools.length > 0 && isEnabled ? (
                          <div className="flex flex-wrap gap-1">
                            {server.tools.map((tool) => (
                              <span
                                className="rounded-md bg-muted/60 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground ring-1 ring-border/60"
                                key={tool}
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </CollapsiblePanel>
                  </Collapsible>
                );
              })}
            </div>
          )}

          {footer ? (
            <div className="mt-2 border-t border-border/60 px-1.5 pt-2 text-xs text-muted-foreground">
              {footer}
            </div>
          ) : null}
        </div>
      </div>

      {onAdd ? (
        <McpConfigDialog
          onOpenChange={setDialogOpen}
          onSubmit={onAdd}
          open={dialogOpen}
        />
      ) : null}
    </div>
  );
}

export default McpServerPanel;
