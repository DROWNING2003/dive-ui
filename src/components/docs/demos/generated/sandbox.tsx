"use client";

import { AppWindowIcon, CodeIcon, TerminalIcon } from "lucide-react";
import {
  SandboxCodeEditor,
  SandboxConsole,
  SandboxFileExplorer,
  SandboxLayout,
  SandboxPreview,
  SandboxProvider,
  SandboxTabs,
  SandboxTabsContent,
  SandboxTabsList,
  SandboxTabsTrigger,
} from "@/registry/default/blocks/sandbox";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/default/ui/resizable";

const DEMO_FILES = {
  "/App.js": `import { useState } from "react";

export default function App() {
  const [depth, setDepth] = useState(42);

  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      background: "#09090b",
      color: "#fafafa",
      fontFamily: "system-ui, sans-serif",
    }}>
      <div style={{ textAlign: "center" }}>
        <p style={{ fontSize: 11, letterSpacing: "0.14em", opacity: 0.55 }}>
          DIVE UI · SANDBOX
        </p>
        <h1 style={{ fontSize: 36, margin: "8px 0" }}>{depth}m</h1>
        <button
          onClick={() => setDepth((d) => d + 5)}
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "#fafafa",
            color: "#09090b",
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          Dive deeper +5m
        </button>
      </div>
    </main>
  );
}`,
};

export default function SandboxDemo() {
  return (
    <div className="w-full max-w-3xl rounded-[22px] bg-black/[0.04] p-1 dark:bg-white/[0.04]">
      <SandboxProvider files={DEMO_FILES} template="react">
        <SandboxLayout>
          <SandboxTabs defaultValue="code">
            <SandboxTabsList>
              <SandboxTabsTrigger value="code">
                <CodeIcon size={14} />
                Code
              </SandboxTabsTrigger>
              <SandboxTabsTrigger value="preview">
                <AppWindowIcon size={14} />
                Preview
              </SandboxTabsTrigger>
              <SandboxTabsTrigger value="console">
                <TerminalIcon size={14} />
                Console
              </SandboxTabsTrigger>
            </SandboxTabsList>
            <SandboxTabsContent value="code">
              <ResizablePanelGroup className="h-full" orientation="horizontal">
                <ResizablePanel
                  className="overflow-y-auto"
                  defaultSize={28}
                  maxSize={42}
                  minSize={20}
                >
                  <SandboxFileExplorer />
                </ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel className="overflow-y-auto">
                  <SandboxCodeEditor />
                </ResizablePanel>
              </ResizablePanelGroup>
            </SandboxTabsContent>
            <SandboxTabsContent value="preview">
              <SandboxPreview
                showOpenInCodeSandbox={false}
                showRefreshButton={false}
              />
            </SandboxTabsContent>
            <SandboxTabsContent value="console">
              <SandboxConsole />
            </SandboxTabsContent>
          </SandboxTabs>
        </SandboxLayout>
      </SandboxProvider>
    </div>
  );
}
