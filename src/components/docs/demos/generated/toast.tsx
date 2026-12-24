"use client";

import { Button } from "@/registry/default/ui/button";
import { toastManager } from "@/registry/default/ui/toast";

export default function ToastDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
        onClick={() => {
          toastManager.add({
            title: "Deployment queued",
            description: "Building dive-ui production bundle…",
          });
        }}
        size="sm"
        variant="outline"
      >
        Default
      </Button>
      <Button
        onClick={() => {
          toastManager.add({
            type: "success",
            title: "Registry synced",
            description: "All 87 Base UI primitives are up to date.",
          });
        }}
        size="sm"
        variant="outline"
      >
        Success
      </Button>
      <Button
        onClick={() => {
          toastManager.add({
            type: "warning",
            title: "Token expiring soon",
            description: "Rotate your MCP access token within 3 days.",
          });
        }}
        size="sm"
        variant="outline"
      >
        Warning
      </Button>
      <Button
        onClick={() => {
          toastManager.add({
            type: "error",
            title: "Connection failed",
            description: "Unable to reach the upstream MCP server.",
          });
        }}
        size="sm"
        variant="outline"
      >
        Error
      </Button>
    </div>
  );
}
