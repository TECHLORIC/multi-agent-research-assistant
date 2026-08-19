"use client";

import { useEffect, useRef, useState } from "react";
import { SendHorizonal, Loader2, Sparkles, Zap } from "lucide-react";

type Props = {
    query: string;
    setQuery: (value: string) => void;
    loading: boolean;
    onSubmit: () => void;
};

const PLACEHOLDER_HINTS = [
    "What are the latest breakthroughs in quantum computing?",
    "Analyze the geopolitical impact of AI regulation...",
    "Explain the science behind CRISPR gene editing...",
    "Compare renewable energy adoption across G20 nations...",
    "What are the economic effects of remote work trends?",
];

export default function ChatInput({
    query,
    setQuery,
    loading,
    onSubmit,
}: Props) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isFocused, setIsFocused] = useState(false);
    const [placeholderIdx, setPlaceholderIdx] = useState(0);

    // Cycle placeholder hints
    useEffect(() => {
        const id = setInterval(() => {
            setPlaceholderIdx((i) => (i + 1) % PLACEHOLDER_HINTS.length);
        }, 3500);
        return () => clearInterval(id);
    }, []);

    // Auto-resize textarea
    useEffect(() => {
        const ta = textareaRef.current;
        if (!ta) return;
        ta.style.height = "auto";
        ta.style.height = `${Math.min(ta.scrollHeight, 180)}px`;
    }, [query]);

    const canSubmit = query.trim().length > 0 && !loading;

    return (
        <div className="shrink-0 px-4 pb-5 pt-3">
            <div className="max-w-3xl mx-auto">

                {/* Main input card */}
                <div
                    className="relative rounded-2xl transition-all duration-300"
                    style={{
                        background: "rgba(12, 17, 30, 0.9)",
                        border: isFocused
                            ? "1px solid rgba(124, 58, 237, 0.6)"
                            : "1px solid rgba(255, 255, 255, 0.07)",
                        boxShadow: isFocused
                            ? "0 0 0 4px rgba(124, 58, 237, 0.12), 0 8px 40px rgba(0,0,0,0.4)"
                            : "0 4px 24px rgba(0,0,0,0.3)",
                        backdropFilter: "blur(16px)",
                    }}
                >
                    {/* Top gradient line */}
                    <div
                        className="absolute top-0 left-6 right-6 h-px rounded-full transition-opacity duration-300"
                        style={{
                            background: "linear-gradient(90deg, transparent, rgba(124, 58, 237, 0.6), rgba(34, 211, 238, 0.4), transparent)",
                            opacity: isFocused ? 1 : 0,
                        }}
                    />

                    <div className="px-5 pt-4 pb-3">
                        <textarea
                            ref={textareaRef}
                            rows={1}
                            value={query}
                            disabled={loading}
                            placeholder={PLACEHOLDER_HINTS[placeholderIdx]}
                            onChange={(e) => setQuery(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    if (canSubmit) onSubmit();
                                }
                            }}
                            className="
                                w-full resize-none bg-transparent
                                text-white text-sm leading-relaxed
                                outline-none placeholder:text-zinc-600
                                transition-colors duration-200
                                disabled:opacity-60
                            "
                            style={{ minHeight: "24px", maxHeight: "180px" }}
                        />
                    </div>

                    {/* Bottom toolbar */}
                    <div
                        className="flex items-center justify-between px-4 pb-3"
                        style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                    >
                        {/* Left: hints */}
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-600">
                            <Sparkles size={12} className="text-violet-600" />
                            <span>Press <kbd className="px-1 py-0.5 rounded bg-zinc-800 text-zinc-500 text-[10px] font-mono">Enter</kbd> to research · <kbd className="px-1 py-0.5 rounded bg-zinc-800 text-zinc-500 text-[10px] font-mono">Shift+Enter</kbd> for newline</span>
                        </div>

                        {/* Right: send button */}
                        <button
                            id="research-submit-btn"
                            onClick={onSubmit}
                            disabled={!canSubmit}
                            className="
                                flex items-center gap-2
                                px-4 py-1.5 rounded-xl
                                text-xs font-semibold text-white
                                transition-all duration-200
                                disabled:opacity-30 disabled:cursor-not-allowed disabled:transform-none
                            "
                            style={canSubmit ? {
                                background: "linear-gradient(135deg, #6d28d9, #4f46e5)",
                                boxShadow: "0 4px 16px rgba(109, 40, 217, 0.45)",
                            } : {
                                background: "rgba(60, 60, 80, 0.4)",
                            }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={14} className="animate-spin" />
                                    <span>Researching…</span>
                                </>
                            ) : (
                                <>
                                    <Zap size={13} />
                                    <span>Research</span>
                                    <SendHorizonal size={13} />
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Loading progress bar */}
                {loading && (
                    <div className="mt-3 h-0.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                        <div
                            className="h-full rounded-full"
                            style={{
                                background: "linear-gradient(90deg, #6d28d9, #22d3ee, #34d399, #6d28d9)",
                                backgroundSize: "200% 100%",
                                animation: "shimmer 1.5s linear infinite",
                                width: "100%",
                            }}
                        />
                    </div>
                )}

                <p className="mt-2 text-center text-[10px] text-zinc-700">
                    ResearchAI uses multiple specialized agents to synthesize comprehensive reports.
                </p>
            </div>
        </div>
    );
}