"use client";

import { Checkbox } from "@/registry/default/ui/checkbox";
import { Input } from "@/registry/default/ui/input";
import { Label } from "@/registry/default/ui/label";

export default function LabelDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="dive-email-demo">Work Email</Label>
        <Input
          id="dive-email-demo"
          type="email"
          placeholder="engineer@dive-ui.top"
        />
      </div>
      <Label className="cursor-pointer font-normal text-muted-foreground">
        <Checkbox defaultChecked />
        <span>Enable registry update notifications</span>
      </Label>
    </div>
  );
}
