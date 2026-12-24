"use client";

import {
  BoxesIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  PlugIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/default/ui/sidebar";
import { TooltipProvider } from "@/registry/default/ui/tooltip";

const WORKSPACE_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
  { id: "components", label: "Components", icon: BoxesIcon, badge: "87" },
  { id: "prompts", label: "AI Prompts", icon: MessageSquareIcon, badge: "12" },
  { id: "mcp", label: "MCP Servers", icon: PlugIcon, badge: "4" },
];

const SYSTEM_ITEMS = [
  { id: "tokens", label: "Tokens", icon: SlidersHorizontalIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

const ALL_ITEMS = [...WORKSPACE_ITEMS, ...SYSTEM_ITEMS];

export default function SidebarDemo() {
  const [active, setActive] = React.useState("components");
  const current = ALL_ITEMS.find((item) => item.id === active) ?? ALL_ITEMS[0];

  return (
    <TooltipProvider>
      <div className="w-full max-w-2xl rounded-[22px] bg-black/[0.04] p-1 dark:bg-white/[0.04]">
        <div className="h-[360px] w-full overflow-hidden rounded-[18px] bg-card ring-1 ring-border/80 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_20px_-10px_rgb(0_0_0/0.12)] [&_[data-slot=sidebar-wrapper]]:min-h-0 [&_[data-slot=sidebar-container]]:relative [&_[data-slot=sidebar-container]]:h-[360px] [&_[data-slot=sidebar-gap]]:hidden">
          <SidebarProvider
            className="h-[360px] min-h-0"
            style={{ "--sidebar-width": "13.5rem" } as React.CSSProperties}
          >
            <Sidebar
              className="border-r border-border/60 bg-background/60"
              collapsible="icon"
            >
              <SidebarHeader className="border-b border-border/50 px-2.5 py-2.5">
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-zinc-900 p-1 ring-1 ring-border/60 dark:bg-muted">
                    {/* biome-ignore lint/performance/noImgElement: static local brand mark */}
                    <img
                      alt="Dive UI"
                      className="size-full object-contain"
                      src="/brand/dive-helmet-dark.png"
                    />
                  </span>
                  <span className="truncate text-xs font-medium tracking-[-0.01em] text-foreground group-data-[collapsible=icon]:hidden">
                    Dive UI
                  </span>
                  <span className="ms-auto font-mono text-[10px] text-muted-foreground group-data-[collapsible=icon]:hidden">
                    @dive
                  </span>
                </div>
              </SidebarHeader>

              <SidebarContent className="gap-1 py-1.5">
                <SidebarGroup className="px-2 py-1">
                  <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                    Workspace
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {WORKSPACE_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <SidebarMenuItem key={item.id}>
                            <SidebarMenuButton
                              isActive={active === item.id}
                              onClick={() => setActive(item.id)}
                              size="sm"
                              tooltip={item.label}
                            >
                              <Icon />
                              <span>{item.label}</span>
                            </SidebarMenuButton>
                            {item.badge ? (
                              <SidebarMenuBadge className="font-mono text-[10px] text-muted-foreground">
                                {item.badge}
                              </SidebarMenuBadge>
                            ) : null}
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup className="px-2 py-1">
                  <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                    System
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {SYSTEM_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <SidebarMenuItem key={item.id}>
                            <SidebarMenuButton
                              isActive={active === item.id}
                              onClick={() => setActive(item.id)}
                              size="sm"
                              tooltip={item.label}
                            >
                              <Icon />
                              <span>{item.label}</span>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>

              <SidebarFooter className="border-t border-border/50 px-2.5 py-2">
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate font-mono text-[10.5px] text-muted-foreground group-data-[collapsible=icon]:hidden">
                    dive-ui.top · synced
                  </span>
                </div>
              </SidebarFooter>
            </Sidebar>

            <SidebarInset className="flex min-w-0 flex-1 flex-col bg-card">
              <div className="flex items-center justify-between border-b border-border/50 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <SidebarTrigger className="size-6 text-muted-foreground hover:text-foreground" />
                  <span className="text-xs font-medium text-foreground">
                    {current.label}
                  </span>
                </div>
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  ⌘B
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div className="space-y-1.5">
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    {`workspace / ${current.id}`}
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {current.label}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Click the sidebar trigger or press{" "}
                    <kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px] text-foreground">
                      ⌘B
                    </kbd>{" "}
                    to collapse into icon-rail mode.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3">
                  <div className="rounded-xl bg-foreground/[0.03] p-2.5 ring-1 ring-border/50">
                    <p className="font-mono text-[10px] text-muted-foreground">
                      Primitives
                    </p>
                    <p className="mt-1 font-mono text-sm font-medium tabular-nums text-foreground">
                      87
                    </p>
                  </div>
                  <div className="rounded-xl bg-foreground/[0.03] p-2.5 ring-1 ring-border/50">
                    <p className="font-mono text-[10px] text-muted-foreground">
                      Runtime
                    </p>
                    <p className="mt-1 font-mono text-sm font-medium text-foreground">
                      Base UI
                    </p>
                  </div>
                </div>
              </div>
            </SidebarInset>
          </SidebarProvider>
        </div>
      </div>
    </TooltipProvider>
  );
}
