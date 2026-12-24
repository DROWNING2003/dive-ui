"use client";

import {
  AlertCircleIcon,
  BoldIcon,
  CheckCircle2Icon,
  InfoIcon,
  ItalicIcon,
  TriangleAlertIcon,
  UnderlineIcon,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/default/ui/alert";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/registry/default/ui/avatar";
import { Checkbox } from "@/registry/default/ui/checkbox";
import { Label } from "@/registry/default/ui/label";
import { Switch } from "@/registry/default/ui/switch";
import { Textarea } from "@/registry/default/ui/textarea";
import { Toggle } from "@/registry/default/ui/toggle";

export function AlertVariantsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Alert variant="default">
        <InfoIcon />
        <AlertTitle>Default</AlertTitle>
        <AlertDescription>Neutral inline notice for general context.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Info</AlertTitle>
        <AlertDescription>Registry synced to the latest schema.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <CheckCircle2Icon />
        <AlertTitle>Success</AlertTitle>
        <AlertDescription>All 623 static routes built with zero errors.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>API token expires in 3 days.</AlertDescription>
      </Alert>
      <Alert variant="error">
        <AlertCircleIcon />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>Unable to reach the upstream MCP endpoint.</AlertDescription>
      </Alert>
    </div>
  );
}

export function AvatarSizingDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-3">
        <Avatar className="[--avatar-size:--spacing(6)]">
          <AvatarFallback>SM</AvatarFallback>
        </Avatar>
        <Avatar className="[--avatar-size:--spacing(8)]">
          <AvatarFallback>MD</AvatarFallback>
        </Avatar>
        <Avatar className="[--avatar-size:--spacing(11)]">
          <AvatarFallback>LG</AvatarFallback>
        </Avatar>
        <Avatar className="[--avatar-size:--spacing(14)]">
          <AvatarFallback>XL</AvatarFallback>
        </Avatar>
      </div>
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>DR</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>UI</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>AI</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+4</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}

export function ToggleVariantsDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Toggle aria-label="Toggle bold" defaultPressed variant="default">
          <BoldIcon />
        </Toggle>
        <Toggle aria-label="Toggle italic" variant="default">
          <ItalicIcon />
        </Toggle>
        <Toggle aria-label="Toggle underline" variant="outline">
          <UnderlineIcon />
        </Toggle>
      </div>
      <div className="flex items-center gap-2">
        <Toggle size="sm" variant="outline">
          Small
        </Toggle>
        <Toggle size="default" variant="outline">
          Default
        </Toggle>
        <Toggle size="lg" variant="outline">
          Large
        </Toggle>
      </div>
    </div>
  );
}

export function TextareaSizingDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Textarea placeholder="Small textarea..." size="sm" />
      <Textarea placeholder="Default textarea..." size="default" />
      <Textarea placeholder="Large textarea..." size="lg" />
    </div>
  );
}

export function SwitchStatesDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Label className="flex items-center gap-2.5">
        <Switch defaultChecked />
        <span>Enabled by default</span>
      </Label>
      <Label className="flex items-center gap-2.5">
        <Switch />
        <span>Unchecked</span>
      </Label>
      <Label className="flex items-center gap-2.5 opacity-60">
        <Switch disabled />
        <span>Disabled</span>
      </Label>
    </div>
  );
}

export function CheckboxStatesDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Label className="flex items-center gap-2.5">
        <Checkbox defaultChecked />
        <span>Checked</span>
      </Label>
      <Label className="flex items-center gap-2.5">
        <Checkbox indeterminate />
        <span>Indeterminate</span>
      </Label>
      <Label className="flex items-center gap-2.5 opacity-60">
        <Checkbox disabled />
        <span>Disabled</span>
      </Label>
    </div>
  );
}

export default AlertVariantsDemo;
