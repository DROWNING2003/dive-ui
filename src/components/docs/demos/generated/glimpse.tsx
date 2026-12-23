"use client";

import {
  Glimpse,
  GlimpseContent,
  GlimpseDescription,
  GlimpseImage,
  GlimpseTitle,
  GlimpseTrigger,
} from "@/registry/default/blocks/glimpse";
import { glimpse } from "@/registry/default/blocks/glimpse/server";

const Example = async () => {
  const data = await glimpse("https://github.com/haydenbleasel/ultracite");

  return (
    <div>
      Check out{" "}
      <Glimpse>
        <GlimpseTrigger render={<a
            className="font-medium text-primary underline"
            href="https://github.com/haydenbleasel/ultracite"
          >
            Dive UI
          </a>} />
        <GlimpseContent className="w-80">
          <GlimpseImage src={data.image ?? ""} />
          <GlimpseTitle>{data.title}</GlimpseTitle>
          <GlimpseDescription>{data.description}</GlimpseDescription>
        </GlimpseContent>
      </Glimpse>{" "}
      on GitHub
    </div>
  );
};

export default Example;
