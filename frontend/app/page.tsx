"use client";

import { useEffect, useState } from "react";

import api from "@/services/api";

import Sidebar from "@/components/Sidebar";
import ChatInput from "@/components/ChatInput";
import ChatWindow from "@/components/ChatWindow";

import { ChatEvent } from "@/types/chat";
import { ResearchSession } from "@/types/research";

export default function Home() {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);

    const [sessions, setSessions] = useState<ResearchSession[]>([]);
    const [currentSession, setCurrentSession] =
        useState<ResearchSession | null>(null);

    // Chat messages
    const [messages, setMessages] = useState<ChatEvent[]>([]);

    // -----------------------------
    // Load Previous Sessions
    // -----------------------------

    useEffect(() => {
        const saved = localStorage.getItem("research-sessions");

        if (saved) {
            try {
                const parsed: ResearchSession[] = JSON.parse(saved);
                // Migrate old sessions that don't have the new fields
                const migrated = parsed.map((s) => ({
                    ...s,
                    title: s.title ?? s.query,
                    pinned: s.pinned ?? false,
                    favorite: s.favorite ?? false,
                }));
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setSessions(migrated);
            } catch {
                // ignore parse errors
            }
        }
    }, []);

    // -----------------------------
    // Save Sessions
    // -----------------------------

    useEffect(() => {
        localStorage.setItem(
            "research-sessions",
            JSON.stringify(sessions)
        );
    }, [sessions]);

    // -----------------------------
    // Start Research
    // -----------------------------

    const handleResearch = async () => {
        if (!query.trim()) {
            alert("Please enter a research topic.");
            return;
        }

        try {
            setLoading(true);

            // Show user message
            setMessages([
                {
                    id: crypto.randomUUID(),
                    role: "user",
                    content: query,
                },
            ]);

            // Planner
            setMessages((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    role: "system",
                    content: "🧠 Planner Agent is understanding your request...",
                },
            ]);

            // Fake progress

            const t1 = setTimeout(() => {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: crypto.randomUUID(),
                        role: "system",
                        content: "🔍 Search Agent is collecting sources...",
                    },
                ]);
            }, 800);

            const t2 = setTimeout(() => {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: crypto.randomUUID(),
                        role: "system",
                        content: "🧠 Research Agent is analyzing information...",
                    },
                ]);
            }, 1600);

            const t3 = setTimeout(() => {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: crypto.randomUUID(),
                        role: "system",
                        content: "✍ Writer Agent is drafting the report...",
                    },
                ]);
            }, 2400);

            const t4 = setTimeout(() => {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: crypto.randomUUID(),
                        role: "system",
                        content: "🛡 Reviewer Agent is reviewing the report...",
                    },
                ]);
            }, 3200);

            const response = await api.post("/research-v2", {
                query,
            });

            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
            clearTimeout(t4);

            const report = response.data.report.content;
            console.log(report);
            
            const session: ResearchSession = {
                id: crypto.randomUUID(),
                query,
                title: query,           // default title = query
                report,
                confidence:
                    response.data.knowledge?.confidence_score ?? null,
                sources:
                    response.data.knowledge?.sources ?? [],
                createdAt: new Date().toISOString(),
                pinned: false,
                favorite: false,
            };

            setCurrentSession(session);

            setSessions((prev) => [
                session,
                ...prev,
            ]);

            // Final AI response
            setMessages((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content: report,
                },
            ]);

        } catch (error) {
            console.error(error);
            alert("Research failed.");
        } finally {
            setLoading(false);
        }
    };

    // -----------------------------
    // Session Management Callbacks
    // -----------------------------

    const handleRenameSession = (id: string, newTitle: string) => {
        setSessions((prev) =>
            prev.map((s) => (s.id === id ? { ...s, title: newTitle } : s))
        );
        setCurrentSession((prev) =>
            prev?.id === id ? { ...prev, title: newTitle } : prev
        );
    };

    const handleDeleteSession = (id: string) => {
        setSessions((prev) => prev.filter((s) => s.id !== id));
        if (currentSession?.id === id) {
            setCurrentSession(null);
            setQuery("");
            setMessages([]);
        }
    };

    const handlePinSession = (id: string) => {
        setSessions((prev) =>
            prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s))
        );
        setCurrentSession((prev) =>
            prev?.id === id ? { ...prev, pinned: !prev.pinned } : prev
        );
    };

    const handleFavoriteSession = (id: string) => {
        setSessions((prev) =>
            prev.map((s) => (s.id === id ? { ...s, favorite: !s.favorite } : s))
        );
        setCurrentSession((prev) =>
            prev?.id === id ? { ...prev, favorite: !prev.favorite } : prev
        );
    };

    return (
        <main className="h-screen relative overflow-hidden" style={{ background: "var(--background)" }}>

            {/* Ambient background glow */}
            <div
                className="pointer-events-none absolute inset-0 z-0"
                style={{
                    background: "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(109, 40, 217, 0.08) 0%, transparent 100%)",
                }}
            />

            <div className="flex h-full relative z-10">

                {/* Sidebar */}

                <Sidebar
                    sessions={sessions}
                    currentSession={currentSession}
                    onNewChat={() => {
                        setCurrentSession(null);
                        setQuery("");
                        setMessages([]);
                    }}
                    onSelectSession={(session) => {
                        setCurrentSession(session);
                        setQuery(session.query);

                        // Load previous conversation
                        setMessages([
                            {
                                id: crypto.randomUUID(),
                                role: "user",
                                content: session.query,
                            },
                            {
                                id: crypto.randomUUID(),
                                role: "assistant",
                                content: session.report,
                            },
                        ]);
                    }}
                    onRenameSession={handleRenameSession}
                    onDeleteSession={handleDeleteSession}
                    onPinSession={handlePinSession}
                    onFavoriteSession={handleFavoriteSession}
                />

                {/* Main Area */}

                <div className="flex flex-1 flex-col min-w-0" style={{ background: "rgba(8, 11, 20, 0.6)" }}>

                    {/* Top header bar */}
                    <div
                        className="shrink-0 flex items-center justify-between px-6 py-3"
                        style={{
                            borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
                            background: "rgba(8, 11, 20, 0.8)",
                            backdropFilter: "blur(10px)",
                        }}
                    >
                        <div className="flex items-center gap-3">
                            {currentSession ? (
                                <>
                                    <div
                                        className="w-2 h-2 rounded-full"
                                        style={{ background: "linear-gradient(135deg, #7c3aed, #22d3ee)" }}
                                    />
                                    <p className="text-sm font-medium text-white truncate max-w-md">
                                        {currentSession.title || currentSession.query}
                                    </p>
                                    {currentSession.confidence != null && (
                                        <span
                                            className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                            style={{
                                                background: "rgba(16, 185, 129, 0.12)",
                                                border: "1px solid rgba(16, 185, 129, 0.25)",
                                                color: "#34d399",
                                            }}
                                        >
                                            {Math.round(currentSession.confidence * 100)}% confidence
                                        </span>
                                    )}
                                </>
                            ) : (
                                <p className="text-sm text-zinc-700 font-medium">New Research Session</p>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <div
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium"
                                style={{
                                    background: "rgba(109, 40, 217, 0.1)",
                                    border: "1px solid rgba(124, 58, 237, 0.2)",
                                    color: "rgba(167, 139, 250, 0.8)",
                                }}
                            >
                                <span
                                    className="w-1.5 h-1.5 rounded-full pulse-dot"
                                    style={{ background: "#7c3aed" }}
                                />
                                Multi-Agent System
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto bg-grid">

                        <ChatWindow
                            messages={messages}
                        />

                    </div>

                    <ChatInput
                        query={query}
                        setQuery={setQuery}
                        loading={loading}
                        onSubmit={handleResearch}
                    />

                </div>

            </div>

        </main>
    );
}