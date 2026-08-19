"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { ChatEvent } from "@/types/chat";

type Props = {
    message: ChatEvent;
};

// Agent step icons and colors
const SYSTEM_STYLES: Record<string, { bg: string; border: string; dot: string; label: string }> = {
    "🧠": { bg: "rgba(139, 92, 246, 0.08)", border: "rgba(139, 92, 246, 0.25)", dot: "#8b5cf6", label: "Thinking" },
    "🔍": { bg: "rgba(34, 211, 238, 0.08)", border: "rgba(34, 211, 238, 0.25)", dot: "#22d3ee", label: "Searching" },
    "✍": { bg: "rgba(52, 211, 153, 0.08)", border: "rgba(52, 211, 153, 0.25)", dot: "#34d399", label: "Writing" },
    "🛡": { bg: "rgba(251, 191, 36, 0.08)", border: "rgba(251, 191, 36, 0.25)", dot: "#fbbf24", label: "Reviewing" },
};

function getSystemStyle(content: string) {
    for (const [emoji, style] of Object.entries(SYSTEM_STYLES)) {
        if (content.startsWith(emoji)) return style;
    }
    return { bg: "rgba(100, 116, 139, 0.08)", border: "rgba(100, 116, 139, 0.2)", dot: "#64748b", label: "Processing" };
}

export default function ChatMessage({ message }: Props) {
    if (message.role === "user") {
        return (
            <div className="flex justify-end animate-slide-up">
                <div className="relative group max-w-2xl">
                    <div
                        className="
                            px-5 py-3.5 rounded-2xl rounded-br-md
                            text-sm font-medium leading-relaxed text-white
                        "
                        style={{
                            background: "linear-gradient(135deg, #6d28d9 0%, #4f46e5 100%)",
                            boxShadow: "0 4px 24px rgba(109, 40, 217, 0.35), inset 0 1px 0 rgba(255,255,255,0.1)",
                        }}
                    >
                        {message.content}
                    </div>
                    {/* Avatar */}
                    <div
                        className="absolute -right-9 -bottom-1 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
                    >
                        K
                    </div>
                </div>
            </div>
        );
    }

    if (message.role === "system") {
        const style = getSystemStyle(message.content);
        return (
            <div className="flex justify-center animate-fade-in">
                <div
                    className="flex items-center gap-3 px-4 py-2 rounded-full text-xs font-medium"
                    style={{
                        background: style.bg,
                        border: `1px solid ${style.border}`,
                        color: style.dot,
                    }}
                >
                    {/* Animated dots */}
                    <span className="flex gap-1 items-center">
                        <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: style.dot }} />
                        <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: style.dot }} />
                        <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: style.dot }} />
                    </span>
                    <span>{message.content}</span>
                </div>
            </div>
        );
    }

    // Assistant message
    return (
        <div className="animate-slide-up">
            {/* AI Avatar header */}
            <div className="flex items-center gap-2.5 mb-4">
                <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{
                        background: "linear-gradient(135deg, #6d28d9 0%, #22d3ee 100%)",
                        boxShadow: "0 0 16px rgba(109, 40, 217, 0.5)",
                    }}
                >
                    AI
                </div>
                <div>
                    <p className="text-xs font-semibold text-white">ResearchAI</p>
                    <p className="text-[10px] text-zinc-500">Multi-Agent Analysis</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-medium text-emerald-400"
                     style={{ background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
                    Complete
                </div>
            </div>

            {/* Report card */}
            <div
                className="rounded-2xl overflow-hidden"
                style={{
                    background: "rgba(10, 14, 25, 0.8)",
                    border: "1px solid rgba(124, 58, 237, 0.2)",
                    boxShadow: "0 8px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.04)",
                }}
            >
                {/* Card top accent bar */}
                <div className="h-0.5 w-full" style={{ background: "linear-gradient(90deg, #6d28d9, #22d3ee, #34d399)" }} />

                <div className="p-8">
                    <article className="prose prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.content}
                        </ReactMarkdown>
                    </article>
                </div>

                {/* Card footer */}
                <div
                    className="px-6 py-3 flex items-center gap-3 text-[11px] text-zinc-600"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                >
                    <span className="text-zinc-700">ResearchAI</span>
                    <span>·</span>
                    <span>Multi-agent synthesis</span>
                    <span className="ml-auto text-zinc-700">Powered by LangGraph</span>
                </div>
            </div>
        </div>
    );
}