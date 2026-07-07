"use client";

import * as React from "react";
import {
  SandpackProvider,
  SandpackPreview,
  useSandpack,
  type SandpackPreviewRef,
} from "@codesandbox/sandpack-react";
import { useTheme } from "next-themes";
import { Monitor, MonitorSmartphone, RotateCw, Smartphone, Tablet, Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useWorkspaceFiles } from "../../hooks/use-workspace-files";
import {
  buildSandpackFiles,
  filesSignature,
  SANDPACK_DEPENDENCIES,
} from "../../lib/sandpack";

type Device = "desktop" | "tablet" | "mobile";

const DEVICE_WIDTH: Record<Device, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

const DEVICES: { id: Device; label: string; icon: typeof Monitor }[] = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

/** Surfaces the Sandpack runtime error with a one-click "Fix with AI" action. */
function ErrorFixOverlay({
  onFix,
  disabled,
}: {
  onFix?: (message: string) => void;
  disabled?: boolean;
}) {
  const { sandpack } = useSandpack();
  const error = sandpack.error;
  if (!error || !onFix) return null;
  return (
    <div className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2">
      <Button size="sm" variant="gradient" disabled={disabled} onClick={() => onFix(error.message)}>
        <Wand2 className="h-3.5 w-3.5" />
        Fix with AI
      </Button>
    </div>
  );
}

export function PreviewPanel({
  onFixError,
  isGenerating,
}: {
  onFixError?: (message: string) => void;
  isGenerating?: boolean;
}) {
  const { files } = useWorkspaceFiles();
  const { resolvedTheme } = useTheme();
  const [device, setDevice] = React.useState<Device>("desktop");
  const previewRef = React.useRef<SandpackPreviewRef>(null);

  // Debounce so typing doesn't recompile the bundle on every keystroke. Both
  // `hasApp` and the Sandpack files derive from the SAME debounced snapshot so
  // the sandbox never mounts mid-lag with an empty tree (which showed the
  // placeholder and never recovered).
  const debouncedFiles = useDebouncedValue(files, 500);
  const signature = filesSignature(debouncedFiles);
  const sandpackFiles = React.useMemo(
    () => buildSandpackFiles(debouncedFiles),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [signature],
  );

  const hasApp = debouncedFiles.some((f) => f.path === "/App.tsx" || f.path === "/App.js");

  function refresh() {
    previewRef.current?.getClient()?.dispatch({ type: "refresh" });
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="inline-flex rounded-lg bg-muted p-0.5">
          {DEVICES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setDevice(id)}
              title={label}
              aria-label={label}
              className={cn(
                "rounded-md px-2.5 py-1 transition-colors",
                device === id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
        <Button variant="ghost" size="sm" onClick={refresh} disabled={!hasApp}>
          <RotateCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Preview surface */}
      {hasApp ? (
        <div className="flex-1 overflow-auto bg-muted/40 p-3 scrollbar-thin">
          <div
            className="relative mx-auto h-full overflow-hidden rounded-lg border bg-white shadow-sm transition-all"
            style={{ width: DEVICE_WIDTH[device], maxWidth: "100%" }}
          >
            {/* `key` forces a clean rebuild when the file set/content changes,
                so generations and edits always reflect in the preview. */}
            <SandpackProvider
              key={signature}
              template="react-ts"
              theme={resolvedTheme === "dark" ? "dark" : "light"}
              files={sandpackFiles}
              customSetup={{ dependencies: SANDPACK_DEPENDENCIES }}
              // Tailwind is injected via `externalResources`, NOT a <script> in
              // index.html — the Sandpack bundler ignores external script tags
              // in the HTML shell, which left every preview unstyled. The
              // pinned version avoids the cdn.tailwindcss.com → /3.4.17 redirect.
              options={{
                recompileMode: "delayed",
                recompileDelay: 400,
                externalResources: ["https://cdn.tailwindcss.com/3.4.17"],
              }}
            >
              <SandpackPreview
                ref={previewRef}
                showNavigator={false}
                showRefreshButton={false}
                showOpenInCodeSandbox
                style={{ height: "100%", minHeight: "60vh" }}
              />
              <ErrorFixOverlay onFix={onFixError} disabled={isGenerating} />
            </SandpackProvider>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MonitorSmartphone className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium">Nothing to preview yet</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Describe your website in the chat. Your live app will render here.
          </p>
        </div>
      )}
    </div>
  );
}
