"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

import { CopyButton } from "@/components/shared/copy-button";
import { cn } from "@/lib/utils";

function CodeBlock({ language, value }: { language: string; value: string }) {
  return (
    <div className="my-3 overflow-hidden rounded-lg border bg-zinc-950">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
        <span className="font-mono text-xs text-zinc-400">{language || "code"}</span>
        <CopyButton value={value} className="h-6 w-6 text-zinc-400 hover:text-white" />
      </div>
      <div className="overflow-x-auto scrollbar-thin">
        <SyntaxHighlighter
          language={language || "text"}
          style={oneDark}
          customStyle={{ margin: 0, background: "transparent", fontSize: "0.8rem", padding: "0.85rem" }}
          codeTagProps={{ style: { fontFamily: "var(--font-mono, monospace)" } }}
        >
          {value}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

/** Renders assistant chat content as GitHub-flavored Markdown with highlighted code. */
export const Markdown = React.memo(function Markdown({ content }: { content: string }) {
  return (
    <div className="prose-chat text-sm leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const text = String(children ?? "");
            const match = /language-(\w+)/.exec(className || "");
            const isBlock = match || text.includes("\n");
            if (isBlock) {
              return <CodeBlock language={match?.[1] ?? ""} value={text.replace(/\n$/, "")} />;
            }
            return (
              <code
                className={cn("rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em]", className)}
                {...props}
              >
                {children}
              </code>
            );
          },
          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="mb-2 list-disc pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="mb-2 list-decimal pl-5">{children}</ol>,
          li: ({ children }) => <li className="mb-0.5">{children}</li>,
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noreferrer" className="text-primary underline">
              {children}
            </a>
          ),
          h1: ({ children }) => <h1 className="mb-2 mt-1 text-base font-semibold">{children}</h1>,
          h2: ({ children }) => <h2 className="mb-2 mt-1 text-sm font-semibold">{children}</h2>,
          h3: ({ children }) => <h3 className="mb-1 mt-1 text-sm font-semibold">{children}</h3>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
