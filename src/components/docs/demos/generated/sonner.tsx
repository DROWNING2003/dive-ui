"use client";

import { toast } from "sonner";
import { Button } from "@/registry/default/ui/button";

export default function SonnerDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
        onClick={() =>
          toast("Event has been created", {
            description: "Monday, January 3rd at 6:00 PM",
          })
        }
        size="sm"
        variant="outline"
      >
        Default
      </Button>
      <Button
        onClick={() =>
          toast.success("Changes published", {
            description: "dive-ui.top is live on production.",
          })
        }
        size="sm"
        variant="outline"
      >
        Success
      </Button>
      <Button
        onClick={() =>
          toast.warning("Rate limit approaching", {
            description: "85% of your monthly quota has been used.",
          })
        }
        size="sm"
        variant="outline"
      >
        Warning
      </Button>
      <Button
        onClick={() =>
          toast.error("Request failed", {
            description: "Please check your network and retry.",
          })
        }
        size="sm"
        variant="outline"
      >
        Error
      </Button>
    </div>
  );
}
