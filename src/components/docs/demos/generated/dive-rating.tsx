"use client";

import { Rating, RatingButton } from "@/registry/default/blocks/dive-rating";

const Example = () => (
  <Rating defaultValue={3}>
    {Array.from({ length: 5 }).map((_, index) => (
      <RatingButton key={index} />
    ))}
  </Rating>
);

export default Example;
