"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar";

export default function Particle() {
  return (
    <Avatar className="bg-zinc-900 dark:bg-muted">
      <AvatarImage
        alt="Dive UI"
        className="object-contain p-1"
        src="/brand/dive-helmet-dark.png"
      />
      <AvatarFallback>DU</AvatarFallback>
    </Avatar>
  );
}
