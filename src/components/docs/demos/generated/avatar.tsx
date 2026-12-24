"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar";

export default function Particle() {
  return (
    <Avatar>
      <AvatarImage
        alt="Luke Tracy"
        src="/brand/dive-helmet-dark.png"
      />
      <AvatarFallback>LT</AvatarFallback>
    </Avatar>
  );
}
