"use client";

import {
  Bot,
  Boxes,
  FolderKanban,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/default/ui/sidebar";

const ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "components", label: "Components", icon: Boxes },
  { id: "agents", label: "AI Agents", icon: Bot },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function SidebarDemo() {
  const [active, setActive] = React.useState("components");

  return (
    <div className="h-80 w-full max-w-2xl overflow-hidden rounded-xl border bg-background [&_[data-slot=sidebar-wrapper]]:min-h-0 [&_[data-slot=sidebar-container]]:relative [&_[data-slot=sidebar-container]]:h-80 [&_[data-slot=sidebar-gap]]:hidden">
      <SidebarProvider className="h-80 min-h-0">
        <Sidebar collapsible="none" className="border-r">
          <SidebarHeader className="border-b px-3 py-2.5">
            <span className="font-semibold text-sm">Dive Workspace</span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          isActive={active === item.id}
                          onClick={() => setActive(item.id)}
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
        </Sidebar>
        <SidebarInset className="flex flex-1 flex-col p-4">
          <div className="flex items-center gap-2 border-b pb-3">
            <SidebarTrigger className="md:hidden" />
            <span className="font-medium text-sm capitalize">{active}</span>
          </div>
          <div className="flex flex-1 items-center justify-center text-muted-foreground text-xs">
            Active section: {active}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
