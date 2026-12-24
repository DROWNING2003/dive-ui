"use client";

import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/default/ui/tabs";

export function TabsVariantsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          default
        </p>
        <Tabs defaultValue="overview">
          <TabsList variant="default">
            <TabsTab value="overview">Overview</TabsTab>
            <TabsTab value="analytics">Analytics</TabsTab>
            <TabsTab value="settings">Settings</TabsTab>
          </TabsList>
          <TabsPanel className="pt-2 text-xs text-muted-foreground" value="overview">
            Segmented surface indicator built on Base UI Tabs.Indicator.
          </TabsPanel>
          <TabsPanel className="pt-2 text-xs text-muted-foreground" value="analytics">
            Smooth width and position transitions across tabs.
          </TabsPanel>
          <TabsPanel className="pt-2 text-xs text-muted-foreground" value="settings">
            Full keyboard arrow navigation out of the box.
          </TabsPanel>
        </Tabs>
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          underline
        </p>
        <Tabs defaultValue="overview">
          <TabsList variant="underline">
            <TabsTab value="overview">Overview</TabsTab>
            <TabsTab value="analytics">Analytics</TabsTab>
            <TabsTab value="settings">Settings</TabsTab>
          </TabsList>
          <TabsPanel className="pt-2 text-xs text-muted-foreground" value="overview">
            Minimal underline indicator suited for dense toolbars.
          </TabsPanel>
          <TabsPanel className="pt-2 text-xs text-muted-foreground" value="analytics">
            Supports both horizontal and vertical orientations.
          </TabsPanel>
          <TabsPanel className="pt-2 text-xs text-muted-foreground" value="settings">
            Respects prefers-reduced-motion automatically.
          </TabsPanel>
        </Tabs>
      </div>
    </div>
  );
}

export default TabsVariantsDemo;
