"use client";

import * as React from "react";
import {
  ChevronRight,
  FileCode2,
  FilePlus,
  FileText,
  Folder,
  FolderOpen,
  MoreVertical,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useWorkspaceFiles } from "../hooks/use-workspace-files";
import { FilePromptDialog } from "./file-prompt-dialog";

interface TreeNode {
  name: string;
  path: string;
  isDir: boolean;
  dirty?: boolean;
  children: TreeNode[];
}

function buildTree(files: { path: string; dirty: boolean }[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", isDir: true, children: [] };
  for (const file of files) {
    const parts = file.path.split("/").filter(Boolean);
    let node = root;
    parts.forEach((part, i) => {
      const isLeaf = i === parts.length - 1;
      const path = "/" + parts.slice(0, i + 1).join("/");
      let child = node.children.find((c) => c.name === part && c.isDir === !isLeaf);
      if (!child) {
        child = { name: part, path, isDir: !isLeaf, children: [], dirty: isLeaf ? file.dirty : false };
        node.children.push(child);
      }
      node = child;
    });
  }
  const sort = (nodes: TreeNode[]): TreeNode[] => {
    nodes.sort((a, b) => (a.isDir === b.isDir ? a.name.localeCompare(b.name) : a.isDir ? -1 : 1));
    nodes.forEach((n) => sort(n.children));
    return nodes;
  };
  return sort(root.children);
}

function FileIcon({ name }: { name: string }) {
  const Icon = name.endsWith(".md") || name.endsWith(".txt") ? FileText : FileCode2;
  return <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />;
}

function TreeItem({
  node,
  depth,
  activePath,
  forceOpen,
  onSelect,
  onRename,
  onDelete,
}: {
  node: TreeNode;
  depth: number;
  activePath: string | null;
  forceOpen: boolean;
  onSelect: (path: string) => void;
  onRename: (path: string) => void;
  onDelete: (path: string) => void;
}) {
  const [open, setOpen] = React.useState(true);
  const isOpen = forceOpen || open;
  const isActive = activePath === node.path;

  if (node.isDir) {
    const FolderIcon = isOpen ? FolderOpen : Folder;
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          style={{ paddingLeft: depth * 12 + 8 }}
          className="flex w-full items-center gap-1.5 rounded-md py-1 pr-2 text-left text-sm transition-colors hover:bg-accent"
        >
          <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 transition-transform", isOpen && "rotate-90")} />
          <FolderIcon className="h-4 w-4 shrink-0 text-sky-500" />
          <span className="truncate">{node.name}</span>
        </button>
        {isOpen && (
          <div>
            {node.children.map((child) => (
              <TreeItem
                key={child.path}
                node={child}
                depth={depth + 1}
                activePath={activePath}
                forceOpen={forceOpen}
                onSelect={onSelect}
                onRename={onRename}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group flex items-center rounded-md pr-1 transition-colors hover:bg-accent",
        isActive && "bg-accent",
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(node.path)}
        style={{ paddingLeft: depth * 12 + 8 }}
        className={cn(
          "flex flex-1 items-center gap-1.5 py-1 text-left text-sm",
          isActive && "font-medium text-accent-foreground",
        )}
      >
        <span className="w-3.5 shrink-0" />
        <FileIcon name={node.name} />
        <span className="truncate">{node.name}</span>
        {node.dirty && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Actions for ${node.name}`}
            className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => onRename(node.path)}>
            <Pencil className="h-4 w-4" />
            Rename
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => onDelete(node.path)}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function FileExplorer() {
  const { files, activePath, openFile, createFile, renameFile, deleteFile } = useWorkspaceFiles();
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [renamePath, setRenamePath] = React.useState<string | null>(null);
  const [deletePath, setDeletePath] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = files.map((f) => ({ path: f.path, dirty: f.dirty }));
    return term ? list.filter((f) => f.path.toLowerCase().includes(term)) : list;
  }, [files, search]);

  const tree = React.useMemo(() => buildTree(filtered), [filtered]);
  const searching = search.trim().length > 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between px-2 py-2">
        <span className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Files
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => setCreateOpen(true)}
          aria-label="New file"
          title="New file"
        >
          <FilePlus className="h-4 w-4" />
        </Button>
      </div>

      <div className="px-2 pb-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files"
            className="h-8 pl-7 text-xs"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-1 pb-2 scrollbar-thin">
        {tree.length === 0 ? (
          <p className="px-3 py-4 text-xs text-muted-foreground">
            {files.length === 0 ? "No files yet." : "No matches."}
          </p>
        ) : (
          tree.map((node) => (
            <TreeItem
              key={node.path}
              node={node}
              depth={0}
              activePath={activePath}
              forceOpen={searching}
              onSelect={openFile}
              onRename={setRenamePath}
              onDelete={setDeletePath}
            />
          ))
        )}
      </div>

      {/* Create */}
      <FilePromptDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="New file"
        description="Enter an absolute path for the new file."
        label="File path"
        submitLabel="Create file"
        placeholder="/components/Section.tsx"
        onSubmit={(value) => createFile(value)}
      />

      {/* Rename */}
      <FilePromptDialog
        open={renamePath !== null}
        onOpenChange={(o) => !o && setRenamePath(null)}
        title="Rename file"
        label="New path"
        submitLabel="Rename"
        initialValue={renamePath ?? ""}
        onSubmit={async (value) => {
          if (!renamePath) return false;
          return renameFile(renamePath, value);
        }}
      />

      {/* Delete confirm reuses the prompt dialog pattern via a simple inline dialog */}
      {deletePath && (
        <DeleteFileDialog
          path={deletePath}
          onCancel={() => setDeletePath(null)}
          onConfirm={async () => {
            await deleteFile(deletePath);
            setDeletePath(null);
          }}
        />
      )}
    </div>
  );
}

function DeleteFileDialog({
  path,
  onCancel,
  onConfirm,
}: {
  path: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [pending, setPending] = React.useState(false);
  return (
    <FilePromptConfirm
      path={path}
      pending={pending}
      onCancel={onCancel}
      onConfirm={async () => {
        setPending(true);
        await onConfirm();
      }}
    />
  );
}

// Lightweight confirm modal (kept local to avoid an extra file).
function FilePromptConfirm({
  path,
  pending,
  onCancel,
  onConfirm,
}: {
  path: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete file</DialogTitle>
          <DialogDescription>
            Delete <span className="font-mono text-foreground">{path}</span>? This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={onCancel} disabled={pending}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={pending}>
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
