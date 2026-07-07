"use client";

import * as React from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { useTheme } from "next-themes";
import { Loader2 } from "lucide-react";

/** Maps a file path to a Monaco language id. */
function monacoLanguage(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  switch (ext) {
    case "ts":
    case "tsx":
      return "typescript";
    case "js":
    case "jsx":
      return "javascript";
    case "css":
      return "css";
    case "html":
      return "html";
    case "json":
      return "json";
    case "md":
      return "markdown";
    default:
      return "plaintext";
  }
}

interface MonacoEditorProps {
  path: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onEditorReady?: (editor: Parameters<OnMount>[0]) => void;
}

export function MonacoEditor({ path, value, onChange, onSave, onEditorReady }: MonacoEditorProps) {
  const { resolvedTheme } = useTheme();
  const onSaveRef = React.useRef(onSave);
  onSaveRef.current = onSave;

  const handleMount: OnMount = (editor, monaco) => {
    onEditorReady?.(editor);
    // JSX/TSX support without noisy type errors for sandboxed code.
    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      jsx: monaco.languages.typescript.JsxEmit.Preserve,
      target: monaco.languages.typescript.ScriptTarget.ESNext,
      allowNonTsExtensions: true,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
      esModuleInterop: true,
    });
    monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
    });
    // Ctrl/Cmd+S saves the current file.
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => onSaveRef.current());
  };

  return (
    <Editor
      path={path}
      language={monacoLanguage(path)}
      value={value}
      theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
      onChange={(v) => onChange(v ?? "")}
      onMount={handleMount}
      loading={
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      }
      options={{
        fontSize: 13,
        fontFamily: "var(--font-mono, monospace)",
        minimap: { enabled: false },
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        padding: { top: 12, bottom: 12 },
        tabSize: 2,
        automaticLayout: true,
        renderLineHighlight: "line",
        cursorBlinking: "smooth",
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
      }}
    />
  );
}
