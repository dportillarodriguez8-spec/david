"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/** Renderiza Markdown de la IA de forma segura (react-markdown no ejecuta HTML). */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-sv", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
