"use client";

import { Input } from "@/registry/default/ui/input";

export function InputSizingDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Input placeholder="Small input..." size="sm" />
      <Input placeholder="Default input..." size="default" />
      <Input placeholder="Large input..." size="lg" />
    </div>
  );
}

export function InputStatesDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Input defaultValue="hello@dive-ui.top" type="email" />
      <Input aria-invalid="true" defaultValue="invalid-email" type="email" />
      <Input disabled placeholder="Disabled input" />
    </div>
  );
}

export default InputSizingDemo;
