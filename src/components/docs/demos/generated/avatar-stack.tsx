"use client";

import { AvatarStack } from "@/registry/default/blocks/avatar-stack";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/default/ui/avatar";

const Example = () => (
  <AvatarStack>
    <Avatar>
      <AvatarImage src="/brand/dive-helmet-dark.png" />
      <AvatarFallback>HB</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarImage src="/brand/dive-helmet-dark.png" />
      <AvatarFallback>CN</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarImage src="/brand/dive-helmet-dark.png" />
      <AvatarFallback>LR</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarImage src="/brand/dive-helmet-dark.png" />
      <AvatarFallback>SC</AvatarFallback>
    </Avatar>
  </AvatarStack>
);

export default Example;
