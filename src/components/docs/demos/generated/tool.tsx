"use client";

import { Tool } from "@/registry/default/blocks/tool"

export function ToolBasic() {
  return (
    <Tool
      className="w-full max-w-md"
      toolPart={{
        type: "search_web",
        state: "output-available",
        input: {
          query: "Dive UI documentation",
          max_results: 5,
        },
        output: {
          results: [
            {
              title: "Prompt Kit - Documentation",
              url: "https://dive-ui.top/docs",
              snippet:
                "A comprehensive guide to using Prompt Kit components...",
            },
            {
              title: "Getting Started with Prompt Kit",
              url: "https://dive-ui.top/docs/installation",
              snippet:
                "Learn how to install and use Prompt Kit in your project...",
            },
          ],
        },
      }}
    />
  )
}

export default ToolBasic;
