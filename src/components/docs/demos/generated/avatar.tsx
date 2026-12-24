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
        src="/demo/avatars/avatar-4.svg"
      />
      <AvatarFallback>LT</AvatarFallback>
    </Avatar>
  );
}
