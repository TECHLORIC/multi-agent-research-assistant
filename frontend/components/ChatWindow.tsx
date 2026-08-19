"use client";

import { useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";
import { ChatEvent } from "@/types/chat";
import { Telescope, ArrowDown } from "lucide-react";

type Props = {
    messages: ChatEvent[];
};

const EXAMPLE_PROMPTS = [
    "Latest breakthroughs in quantum computing",
    "Impact of AI on healthcare in 2025",
    "Climate change mitigation strategies",
    "Geopolitics of semiconductor supply chains",
];

export default function ChatWindow({ messages }: Props) {
    const bottomRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (messages.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-full px-6 py-16 bg-grid animate-fade-in">
                {/* Hero glow orb */}
                <div
                    className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
                    style={{
                        background: "radial-gradient(ellipse at center, rgba(109, 40, 217, 0.12) 0%, transparent 70%)",
                        filter: "blur(40px)",
                    }}
                />

                <div className="relative text-center max-w-2xl">
                    {/* Logo mark */}
                    <div
                        className="mx-auto mb-6 w-16 h-16 rounded-2xl flex items-center justify-center"
                        style={{
                            background: "linear-gradient(135deg, rgba(109, 40, 217, 0.3), rgba(34, 211, 238, 0.2))",
                            border: "1px solid rgba(124, 58, 237, 0.4)",
                            boxShadow: "0 0 40px rgba(109, 40, 217, 0.3)",
                        }}
                    >
                        <Telescope size={28} className="text-violet-300" />
                    </div>

                    <h1 className="text-4xl font-bold tracking-tight mb-3">
                        <span className="gradient-text">Multi-Agent Research</span>
                        <br />
                        <span className="text-white">Assistant</span>
                    </h1>

                    <p className="text-zinc-400 text-base leading-relaxed mb-10">
                        Ask any question. Our AI orchestrates specialized agents — Planner, Searcher, Analyst, Writer, and Reviewer — to deliver comprehensive research reports.
                    </p>

                    {/* Example prompts */}
                    <div className="grid grid-cols-2 gap-3 text-left">
                        {EXAMPLE_PROMPTS.map((prompt) => (
                            <button
                                key={prompt}
                                className="
                                    group px-4 py-3 rounded-xl text-sm text-zinc-300
                                    text-left transition-all duration-200
                                    hover:text-white
                                "
                                style={{
                                    background: "rgba(15, 20, 35, 0.6)",
                                    border: "1px solid rgba(255, 255, 255, 0.06)",
                                }}
                                onMouseEnter={(e) => {
                                    (e.currentTarget as HTMLElement).style.borderColor = "rgba(124, 58, 237, 0.4)";
                                    (e.currentTarget as HTMLElement).style.background = "rgba(109, 40, 217, 0.1)";
                                }}
                                onMouseLeave={(e) => {
                                    (e.currentTarget as HTMLElement).style.borderColor = "rgba(255, 255, 255, 0.06)";
                                    (e.currentTarget as HTMLElement).style.background = "rgba(15, 20, 35, 0.6)";
                                }}
                            >
                                <ArrowDown size={12} className="inline-block mr-2 -rotate-90 text-violet-500 group-hover:text-violet-400 transition-colors" />
                                {prompt}
                            </button>
                        ))}
                    </div>

                    {/* Agent pipeline visual */}
                    <div className="mt-12 flex items-center justify-center gap-2 flex-wrap">
                        {[
                            { label: "Planner", color: "#8b5cf6" },
                            { label: "Searcher", color: "#22d3ee" },
                            { label: "Analyst", color: "#a78bfa" },
                            { label: "Writer", color: "#34d399" },
                            { label: "Reviewer", color: "#fbbf24" },
                        ].map((agent, i, arr) => (
                            <div key={agent.label} className="flex items-center gap-2">
                                <div
                                    className="px-3 py-1.5 rounded-full text-[11px] font-semibold"
                                    style={{
                                        background: `${agent.color}18`,
                                        border: `1px solid ${agent.color}40`,
                                        color: agent.color,
                                    }}
                                >
                                    {agent.label}
                                </div>
                                {i < arr.length - 1 && (
                                    <div className="w-4 h-px" style={{ background: "rgba(255,255,255,0.1)" }} />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto py-10 px-6 space-y-6">
            {messages.map((message) => (
                <ChatMessage
                    key={message.id}
                    message={message}
                />
            ))}
            <div ref={bottomRef} />
        </div>
    );
}