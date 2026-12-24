"use client";

import { AvatarStack } from "@/registry/default/blocks/avatar-stack";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/default/ui/avatar";

const Example = () => (
  <AvatarStack>
    <Avatar>
      <AvatarImage src="/demo/avatars/avatar-1.svg" />
      <AvatarFallback>HB</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarImage src="/demo/avatars/avatar-2.svg" />
      <AvatarFallback>CN</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarImage src="/demo/avatars/avatar-3.svg" />
      <AvatarFallback>LR</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarImage src="/demo/avatars/avatar-4.svg" />
      <AvatarFallback>SC</AvatarFallback>
    </Avatar>
  </AvatarStack>
);

export default Example;
