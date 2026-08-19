"use client";

import { useState, useMemo } from "react";
import { Plus, Search, X, Pin, Star, Clock, Telescope, ChevronDown } from "lucide-react";
import { ResearchSession } from "@/types/research";
import SidebarItem from "./SidebarItem";

type Props = {
    sessions: ResearchSession[];
    currentSession: ResearchSession | null;
    onNewChat: () => void;
    onSelectSession: (session: ResearchSession) => void;
    onRenameSession: (id: string, newTitle: string) => void;
    onDeleteSession: (id: string) => void;
    onPinSession: (id: string) => void;
    onFavoriteSession: (id: string) => void;
};

// ─── Date bucketing ──────────────────────────────────────────────────────────

function getDateBucket(isoDate: string): "today" | "yesterday" | "last7" | "older" {
    const now = new Date();
    const d = new Date(isoDate);

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);
    const startOfLast7 = new Date(startOfToday);
    startOfLast7.setDate(startOfLast7.getDate() - 7);

    if (d >= startOfToday) return "today";
    if (d >= startOfYesterday) return "yesterday";
    if (d >= startOfLast7) return "last7";
    return "older";
}

const BUCKET_LABELS: Record<string, string> = {
    today: "Today",
    yesterday: "Yesterday",
    last7: "Last 7 Days",
    older: "Older",
};

// ─── Section heading ──────────────────────────────────────────────────────────

function SectionHeading({
    icon,
    label,
    count,
}: {
    icon: React.ReactNode;
    label: string;
    count: number;
}) {
    return (
        <div className="flex items-center gap-2 px-2 mb-1.5 mt-5 first:mt-2">
            <span className="opacity-70">{icon}</span>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "rgba(148, 163, 184, 0.6)" }}>
                {label}
            </p>
            <div
                className="ml-auto px-1.5 py-0.5 rounded-full text-[9px] font-bold tabular-nums"
                style={{ background: "rgba(124, 58, 237, 0.15)", color: "rgba(167, 139, 250, 0.8)" }}
            >
                {count}
            </div>
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Sidebar({
    sessions,
    currentSession,
    onNewChat,
    onSelectSession,
    onRenameSession,
    onDeleteSession,
    onPinSession,
    onFavoriteSession,
}: Props) {
    const [searchQuery, setSearchQuery] = useState("");

    const filtered = useMemo(() => {
        if (!searchQuery.trim()) return sessions;
        const q = searchQuery.toLowerCase();
        return sessions.filter((s) =>
            (s.title || s.query).toLowerCase().includes(q) ||
            s.query.toLowerCase().includes(q)
        );
    }, [sessions, searchQuery]);

    const pinned = useMemo(() => filtered.filter((s) => s.pinned), [filtered]);
    const favorites = useMemo(() => filtered.filter((s) => s.favorite && !s.pinned), [filtered]);
    const rest = useMemo(() => filtered.filter((s) => !s.pinned && !s.favorite), [filtered]);

    const dateGroups = useMemo(() => {
        const groups: Record<string, ResearchSession[]> = {
            today: [],
            yesterday: [],
            last7: [],
            older: [],
        };
        for (const s of rest) {
            groups[getDateBucket(s.createdAt)].push(s);
        }
        return groups;
    }, [rest]);

    const dateGroupKeys = (["today", "yesterday", "last7", "older"] as const).filter(
        (k) => dateGroups[k].length > 0
    );

    const hasResults = filtered.length > 0;

    const renderItem = (session: ResearchSession) => (
        <SidebarItem
            key={session.id}
            session={session}
            selected={currentSession?.id === session.id}
            onClick={() => onSelectSession(session)}
            onRename={(newTitle) => onRenameSession(session.id, newTitle)}
            onDelete={() => onDeleteSession(session.id)}
            onPin={() => onPinSession(session.id)}
            onFavorite={() => onFavoriteSession(session.id)}
        />
    );

    return (
        <aside
            className="flex flex-col h-screen shrink-0"
            style={{
                width: "288px",
                background: "rgba(8, 11, 20, 0.97)",
                borderRight: "1px solid rgba(255, 255, 255, 0.05)",
            }}
        >
            {/* ── Logo bar ── */}
            <div
                className="flex items-center gap-3 px-4 py-4 shrink-0"
                style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}
            >
                <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                        background: "linear-gradient(135deg, rgba(109, 40, 217, 0.5), rgba(34, 211, 238, 0.3))",
                        border: "1px solid rgba(124, 58, 237, 0.4)",
                        boxShadow: "0 0 16px rgba(109, 40, 217, 0.3)",
                    }}
                >
                    <Telescope size={16} className="text-violet-300" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">ResearchAI</p>
                    <p className="text-[10px] text-zinc-600">Multi-Agent System</p>
                </div>
            </div>

            {/* ── New research button ── */}
            <div className="px-3 pt-3 pb-2 shrink-0">
                <button
                    id="new-research-btn"
                    onClick={onNewChat}
                    className="
                        w-full flex items-center gap-2.5 rounded-xl
                        px-4 py-2.5 font-semibold text-sm text-white
                        transition-all duration-200 group
                    "
                    style={{
                        background: "linear-gradient(135deg, #6d28d9 0%, #4f46e5 100%)",
                        boxShadow: "0 4px 20px rgba(109, 40, 217, 0.35)",
                    }}
                    onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 28px rgba(109, 40, 217, 0.55)";
                        (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
                    }}
                    onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 20px rgba(109, 40, 217, 0.35)";
                        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                    }}
                >
                    <Plus size={16} />
                    New Research
                    <span className="ml-auto opacity-50 group-hover:opacity-80 transition-opacity text-[10px] font-mono">⌘N</span>
                </button>
            </div>

            {/* ── Search bar ── */}
            <div className="px-3 pb-3 shrink-0">
                <div className="relative">
                    <Search
                        size={13}
                        className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: "rgba(148, 163, 184, 0.4)" }}
                    />
                    <input
                        type="text"
                        placeholder="Search sessions…"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="
                            w-full text-xs text-white placeholder-zinc-600
                            rounded-lg pl-8 pr-7 py-2
                            outline-none transition-all duration-200
                        "
                        style={{
                            background: "rgba(255, 255, 255, 0.04)",
                            border: "1px solid rgba(255, 255, 255, 0.06)",
                        }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(124, 58, 237, 0.5)"; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)"; }}
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-300 transition-colors"
                        >
                            <X size={12} />
                        </button>
                    )}
                </div>
            </div>

            {/* ── Scrollable session list ── */}
            <div className="flex-1 overflow-y-auto px-2 pb-2">

                {!hasResults && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                        <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center"
                            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
                        >
                            <Search size={20} className="text-zinc-700" />
                        </div>
                        <p className="text-xs text-zinc-700 text-center">
                            {searchQuery ? "No results found" : "No sessions yet"}
                        </p>
                        {!searchQuery && (
                            <p className="text-[10px] text-zinc-800 text-center px-4">
                                Start a new research to get going
                            </p>
                        )}
                    </div>
                )}

                {/* ── Pinned ── */}
                {pinned.length > 0 && (
                    <div>
                        <SectionHeading
                            icon={<Pin size={11} style={{ color: "#8b5cf6", fill: "#8b5cf6" }} />}
                            label="Pinned"
                            count={pinned.length}
                        />
                        {pinned.map(renderItem)}
                    </div>
                )}

                {/* ── Favorites ── */}
                {favorites.length > 0 && (
                    <div>
                        <SectionHeading
                            icon={<Star size={11} style={{ color: "#fbbf24", fill: "#fbbf24" }} />}
                            label="Favorites"
                            count={favorites.length}
                        />
                        {favorites.map(renderItem)}
                    </div>
                )}

                {/* ── Date groups ── */}
                {dateGroupKeys.map((key) => (
                    <div key={key}>
                        <SectionHeading
                            icon={<Clock size={11} style={{ color: "rgba(148, 163, 184, 0.5)" }} />}
                            label={BUCKET_LABELS[key]}
                            count={dateGroups[key].length}
                        />
                        {dateGroups[key].map(renderItem)}
                    </div>
                ))}

            </div>

            {/* ── Footer ── */}
            <div
                className="px-4 py-3 shrink-0"
                style={{ borderTop: "1px solid rgba(255, 255, 255, 0.04)" }}
            >
                {sessions.length > 0 ? (
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] text-zinc-700">
                            {sessions.length} session{sessions.length !== 1 ? "s" : ""}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-zinc-700">
                            <span>{sessions.filter((s) => s.pinned).length} pinned</span>
                            <span>·</span>
                            <span>{sessions.filter((s) => s.favorite).length} starred</span>
                        </div>
                    </div>
                ) : (
                    <p className="text-[10px] text-zinc-800 text-center">Multi-Agent Research System v2</p>
                )}
            </div>
        </aside>
    );
}