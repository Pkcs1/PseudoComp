"use client";

import React, { useEffect, useRef } from "react";
import { FileCode2, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { extractProgramName } from "@/lib/download";
import { useLocale } from "@/lib/locale";

export interface EditorTab {
  id: string;
  /** Fallback name (e.g. "Untitled-2") used until the code declares `program <nama>`. */
  untitledName: string;
  code: string;
}

/** Name shown on a tab: the declared program name, else its "Untitled-N" name. */
export function tabLabel(tab: EditorTab): string {
  const name = extractProgramName(tab.code);
  return name ? `${name}.pseudo` : tab.untitledName;
}

interface EditorTabsProps {
  tabs: EditorTab[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNew: () => void;
}

/** VS Code-style tab strip above the code editor. */
export function EditorTabs({ tabs, activeId, onSelect, onClose, onNew }: EditorTabsProps) {
  const isEn = useLocale() === "en";
  const activeRef = useRef<HTMLDivElement | null>(null);

  // Keep the active tab visible when the strip overflows.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId]);

  return (
    <div
      role="tablist"
      aria-label={isEn ? "File tabs" : "Tab file"}
      onDoubleClick={(e) => {
        // Double-clicking the empty part of the strip opens a new tab (like VS Code).
        if (e.target === e.currentTarget) onNew();
      }}
      className="flex items-stretch shrink-0 overflow-x-auto bg-[#f4f4f1] border-b border-[#e5e5df] dark:bg-[var(--nc-bg-elevated-0)] dark:border-[var(--nc-border-subtle)] select-none [scrollbar-width:thin]"
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        const label = tabLabel(tab);
        return (
          <div
            key={tab.id}
            ref={active ? activeRef : undefined}
            role="tab"
            aria-selected={active}
            tabIndex={0}
            title={label}
            onClick={() => onSelect(tab.id)}
            onAuxClick={(e) => {
              if (e.button === 1) {
                e.preventDefault();
                onClose(tab.id);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(tab.id);
              }
            }}
            className={cn(
              "group relative flex items-center gap-1.5 shrink-0 max-w-[12rem] pl-3 pr-1.5 py-1.5 border-r border-[#e5e5df] dark:border-[var(--nc-border-subtle)] font-mono text-xs cursor-pointer transition-colors",
              active
                ? "bg-[#ffffff] text-[#0f172a] dark:bg-[var(--nc-bg-panel)] dark:text-[var(--nc-fg)]"
                : "text-[#64748b] hover:bg-[#ebebe7] hover:text-[#0f172a] dark:text-[var(--nc-fg-muted)] dark:hover:bg-[var(--nc-bg-card)] dark:hover:text-[var(--nc-fg)]"
            )}
          >
            {active && (
              <span className="absolute inset-x-0 top-0 h-[2px] bg-[#5b45ff] dark:bg-[var(--nc-emerald)]" />
            )}
            <FileCode2
              className={cn(
                "w-3.5 h-3.5 shrink-0",
                active ? "text-[#5b45ff] dark:text-[var(--nc-emerald-bright)]" : "opacity-70"
              )}
            />
            <span className="truncate">{label}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose(tab.id);
              }}
              title={isEn ? "Close tab" : "Tutup tab"}
              aria-label={isEn ? `Close ${label}` : `Tutup ${label}`}
              className={cn(
                "inline-flex items-center justify-center w-4 h-4 rounded hover:bg-[#e4e4df] dark:hover:bg-[var(--nc-bg-raised)] transition-opacity cursor-pointer",
                active ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus:opacity-100"
              )}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        );
      })}
      <button
        type="button"
        onClick={onNew}
        title={isEn ? "New tab" : "Tab baru"}
        aria-label={isEn ? "New tab" : "Tab baru"}
        className="inline-flex items-center justify-center shrink-0 px-2.5 text-[#64748b] hover:bg-[#ebebe7] hover:text-[#0f172a] dark:text-[var(--nc-fg-muted)] dark:hover:bg-[var(--nc-bg-card)] dark:hover:text-[var(--nc-fg)] transition-colors cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      {/* Remaining space: double-click opens a new tab. */}
      <div className="flex-1 min-w-4" onDoubleClick={onNew} />
    </div>
  );
}
