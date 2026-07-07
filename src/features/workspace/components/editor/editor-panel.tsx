"use client";

import * as React from "react";
import type { OnMount } from "@monaco-editor/react";
import { FileCode2, Save, Sparkles, WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWorkspaceFiles } from "../../hooks/use-workspace-files";
import { FileExplorer } from "../file-explorer";
import { EditorTabs } from "./editor-tabs";
import { MonacoEditor } from "./monaco-editor";

type EditorInstance = Parameters<OnMount>[0];

export function EditorPanel() {
  const { files, activeFile, updateContent, saveFile } = useWorkspaceFiles();
  const editorRef = React.useRef<EditorInstance | null>(null);

  function format() {
    editorRef.current?.getAction("editor.action.formatDocument")?.run();
  }

  return (
    <div className="grid h-full grid-cols-[minmax(160px,240px)_1fr] overflow-hidden">
      {/* Explorer */}
      <div className="flex min-h-0 flex-col border-r">
        <FileExplorer />
      </div>

      {/* Editor */}
      <div className="flex min-h-0 flex-col">
        {activeFile ? (
          <>
            <EditorTabs />
            <div className="flex items-center justify-between border-b bg-muted/20 px-3 py-1.5">
              <span className="truncate font-mono text-xs text-muted-foreground">
                {activeFile.path}
                {activeFile.dirty && <span className="ml-2 text-primary">● unsaved</span>}
              </span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" onClick={format} title="Format document">
                  <WandSparkles className="h-3.5 w-3.5" />
                  Format
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => saveFile(activeFile.path)}
                  disabled={!activeFile.dirty}
                  title="Save (Ctrl/Cmd+S)"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save
                </Button>
              </div>
            </div>
            <div className="min-h-0 flex-1">
              <MonacoEditor
                path={activeFile.path}
                value={activeFile.content}
                onChange={(v) => updateContent(activeFile.path, v)}
                onSave={() => saveFile(activeFile.path)}
                onEditorReady={(editor) => {
                  editorRef.current = editor;
                }}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
            {files.length === 0 ? (
              <>
                <Sparkles className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium">No files yet</p>
                <p className="max-w-xs text-xs text-muted-foreground">
                  Generate a website from the chat to start editing its code here.
                </p>
              </>
            ) : (
              <>
                <FileCode2 className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Select a file to edit</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
