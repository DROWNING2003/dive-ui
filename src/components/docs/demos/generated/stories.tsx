"use client";

import {
  Stories,
  StoriesContent,
  Story,
  StoryAuthor,
  StoryAuthorImage,
  StoryAuthorName,
  StoryImage,
  StoryOverlay,
  StoryTitle,
  StoryVideo,
} from "@/registry/default/blocks/stories";

const STORIES = [
  {
    id: 1,
    title: "Abyss Motion",
    author: "Dive Studio",
    avatar: "/brand/dive-helmet-dark.png",
    fallback: "DS",
    type: "video" as const,
    src: "/brand/dive-hero.mp4",
    poster: "/brand/dive-hero-still.jpg",
  },
  {
    id: 2,
    title: "Submerged Plate",
    author: "Lin",
    avatar: "/brand/dive-helmet-dark.png",
    fallback: "LN",
    type: "image" as const,
    src: "/brand/dive-hero-still.jpg",
  },
  {
    id: 3,
    title: "Rising Plume",
    author: "Chen",
    avatar: "/brand/dive-helmet-dark.png",
    fallback: "CH",
    type: "image" as const,
    src: "/brand/dive-plume-still.jpg",
  },
  {
    id: 4,
    title: "Surface Light",
    author: "Sato",
    avatar: "/brand/dive-helmet-dark.png",
    fallback: "ST",
    type: "image" as const,
    src: "/brand/dive-hero-still-light.jpg",
  },
];

export default function StoriesDemo() {
  return (
    <div className="w-full max-w-2xl">
      <Stories>
        <StoriesContent>
          {STORIES.map((story) => (
            <Story
              className="aspect-[3/4] w-[190px] overflow-hidden rounded-2xl bg-zinc-950 ring-1 ring-border/70"
              key={story.id}
            >
              {story.type === "video" ? (
                <StoryVideo poster={story.poster} src={story.src} />
              ) : (
                <StoryImage alt={story.title} src={story.src} />
              )}
              <StoryOverlay />
              <StoryTitle className="text-xs font-medium tracking-tight text-white/95">
                {story.title}
              </StoryTitle>
              <StoryAuthor>
                <StoryAuthorImage
                  className="bg-zinc-900"
                  fallback={story.fallback}
                  name={story.author}
                  src={story.avatar}
                />
                <StoryAuthorName className="text-xs text-white/85">
                  {story.author}
                </StoryAuthorName>
              </StoryAuthor>
            </Story>
          ))}
        </StoriesContent>
      </Stories>
    </div>
  );
}
