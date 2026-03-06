"use client";

import { useEffect, useRef, useState } from "react";
import { useTypingAnimation } from "@/hooks/useTypingAnimation";
import { terminalLines } from "@/lib/data";

export function TerminalDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { displayedLines, currentLineText, currentLineType, isTyping } =
    useTypingAnimation(terminalLines, isVisible);

  const lineClass = (type: string) => {
    switch (type) {
      case "prompt":
        return "var(--color-terminal-prompt)";
      case "success":
        return "var(--color-terminal-success)";
      case "comment":
        return "var(--color-terminal-comment)";
      case "highlight":
        return "var(--color-terminal-highlight)";
      default:
        return "var(--color-terminal-text)";
    }
  };

  return (
    <div
      ref={containerRef}
      className="rounded-xl overflow-hidden font-mono text-sm"
      style={{ backgroundColor: "var(--color-terminal-bg)" }}
    >
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
      >
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <div className="w-3 h-3 rounded-full bg-yellow-500" />
        <div className="w-3 h-3 rounded-full bg-green-500" />
        <span className="ml-2 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
          terminal
        </span>
      </div>

      <div className="p-4 min-h-[220px]">
        {displayedLines.map((line, i) => (
          <div key={i} style={{ color: lineClass(line.type) }}>
            {line.text}
          </div>
        ))}

        {currentLineText && (
          <div style={{ color: lineClass(currentLineType) }}>
            {currentLineText}
            <span className="terminal-cursor">{"\u258B"}</span>
          </div>
        )}

        {!isTyping && displayedLines.length === 0 && (
          <div style={{ color: "var(--color-terminal-prompt)" }}>
            {"\u276F"} <span className="terminal-cursor">{"\u258B"}</span>
          </div>
        )}
      </div>
    </div>
  );
}
