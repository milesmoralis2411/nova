"use client";

import * as React from "react";
import { toast } from "sonner";

import { languageFromPath } from "@/lib/ai/schema";
import {
  createFile as createFileAction,
  deleteFile as deleteFileAction,
  renameFile as renameFileAction,
  updateFileContent,
} from "../actions";
import type { ProjectFile } from "../types";

export interface EditableFile {
  path: string;
  content: string;
  language: string;
  dirty: boolean;
}

interface WorkspaceFilesContextValue {
  files: EditableFile[];
  openPaths: string[];
  activePath: string | null;
  hasUnsaved: boolean;
  savingPath: string | null;
  activeFile: EditableFile | null;
  openFile: (path: string) => void;
  closeTab: (path: string) => void;
  setActivePath: (path: string) => void;
  updateContent: (path: string, content: string) => void;
  saveFile: (path: string) => Promise<void>;
  saveAll: () => Promise<void>;
  createFile: (path: string, content?: string) => Promise<boolean>;
  renameFile: (path: string, newPath: string) => Promise<boolean>;
  deleteFile: (path: string) => Promise<boolean>;
}

const WorkspaceFilesContext = React.createContext<WorkspaceFilesContextValue | null>(null);

function toEditable(files: ProjectFile[]): EditableFile[] {
  return files.map((f) => ({
    path: f.path,
    content: f.content,
    language: f.language ?? languageFromPath(f.path),
    dirty: false,
  }));
}

function defaultActive(files: EditableFile[]): string | null {
  return (files.find((f) => f.path === "/App.tsx") ?? files[0])?.path ?? null;
}

export function WorkspaceFilesProvider({
  projectId,
  serverFiles,
  serverSignature,
  children,
}: {
  projectId: string;
  serverFiles: ProjectFile[];
  serverSignature: string;
  children: React.ReactNode;
}) {
  const [files, setFiles] = React.useState<EditableFile[]>(() => toEditable(serverFiles));
  const [openPaths, setOpenPaths] = React.useState<string[]>(() => {
    const active = defaultActive(toEditable(serverFiles));
    return active ? [active] : [];
  });
  const [activePath, setActivePath] = React.useState<string | null>(() =>
    defaultActive(toEditable(serverFiles)),
  );
  const [savingPath, setSavingPath] = React.useState<string | null>(null);

  // Re-sync when the server tree changes (e.g. after an AI generation).
  const lastSignature = React.useRef(serverSignature);
  React.useEffect(() => {
    if (lastSignature.current === serverSignature) return;
    lastSignature.current = serverSignature;
    const next = toEditable(serverFiles);
    setFiles(next);
    setOpenPaths((prev) => {
      const kept = prev.filter((p) => next.some((f) => f.path === p));
      return kept.length > 0 ? kept : defaultActive(next) ? [defaultActive(next)!] : [];
    });
    setActivePath((prev) => (prev && next.some((f) => f.path === prev) ? prev : defaultActive(next)));
  }, [serverSignature, serverFiles]);

  const openFile = React.useCallback((path: string) => {
    setOpenPaths((prev) => (prev.includes(path) ? prev : [...prev, path]));
    setActivePath(path);
  }, []);

  const closeTab = React.useCallback((path: string) => {
    setOpenPaths((prev) => {
      const idx = prev.indexOf(path);
      const next = prev.filter((p) => p !== path);
      setActivePath((active) =>
        active === path ? (next[Math.max(0, idx - 1)] ?? null) : active,
      );
      return next;
    });
  }, []);

  const updateContent = React.useCallback((path: string, content: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.path === path ? { ...f, content, dirty: true } : f)),
    );
  }, []);

  const saveFile = React.useCallback(
    async (path: string) => {
      const file = files.find((f) => f.path === path);
      if (!file || !file.dirty) return;
      setSavingPath(path);
      const result = await updateFileContent({ projectId, path, content: file.content });
      setSavingPath(null);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setFiles((prev) => prev.map((f) => (f.path === path ? { ...f, dirty: false } : f)));
    },
    [files, projectId],
  );

  const saveAll = React.useCallback(async () => {
    const dirty = files.filter((f) => f.dirty);
    if (dirty.length === 0) return;
    for (const file of dirty) {
      const result = await updateFileContent({ projectId, path: file.path, content: file.content });
      if (!result.ok) {
        toast.error(`${file.path}: ${result.error}`);
        return;
      }
    }
    setFiles((prev) => prev.map((f) => ({ ...f, dirty: false })));
    toast.success("All changes saved");
  }, [files, projectId]);

  const createFile = React.useCallback(
    async (path: string, content = "") => {
      const result = await createFileAction({ projectId, path, content });
      if (!result.ok) {
        toast.error(result.error);
        return false;
      }
      setFiles((prev) =>
        prev.some((f) => f.path === path)
          ? prev
          : [...prev, { path, content, language: languageFromPath(path), dirty: false }],
      );
      openFile(path);
      toast.success(`Created ${path}`);
      return true;
    },
    [projectId, openFile],
  );

  const renameFile = React.useCallback(
    async (path: string, newPath: string) => {
      const result = await renameFileAction({ projectId, path, newPath });
      if (!result.ok) {
        toast.error(result.error);
        return false;
      }
      setFiles((prev) =>
        prev.map((f) =>
          f.path === path ? { ...f, path: newPath, language: languageFromPath(newPath) } : f,
        ),
      );
      setOpenPaths((prev) => prev.map((p) => (p === path ? newPath : p)));
      setActivePath((active) => (active === path ? newPath : active));
      return true;
    },
    [projectId],
  );

  const deleteFile = React.useCallback(
    async (path: string) => {
      const result = await deleteFileAction({ projectId, path });
      if (!result.ok) {
        toast.error(result.error);
        return false;
      }
      setFiles((prev) => prev.filter((f) => f.path !== path));
      closeTab(path);
      toast.success(`Deleted ${path}`);
      return true;
    },
    [projectId, closeTab],
  );

  const activeFile = files.find((f) => f.path === activePath) ?? null;
  const hasUnsaved = files.some((f) => f.dirty);

  const value: WorkspaceFilesContextValue = {
    files,
    openPaths,
    activePath,
    hasUnsaved,
    savingPath,
    activeFile,
    openFile,
    closeTab,
    setActivePath,
    updateContent,
    saveFile,
    saveAll,
    createFile,
    renameFile,
    deleteFile,
  };

  return (
    <WorkspaceFilesContext.Provider value={value}>{children}</WorkspaceFilesContext.Provider>
  );
}

export function useWorkspaceFiles(): WorkspaceFilesContextValue {
  const ctx = React.useContext(WorkspaceFilesContext);
  if (!ctx) throw new Error("useWorkspaceFiles must be used within WorkspaceFilesProvider");
  return ctx;
}
