"use client";

import { useState, useRef, useEffect } from "react";
import { Pin, Star, Pencil, Trash2, Check, X, FileText } from "lucide-react";
import { ResearchSession } from "@/types/research";

type Props = {
    session: ResearchSession;
    selected: boolean;
    onClick: () => void;
    onRename: (newTitle: string) => void;
    onDelete: () => void;
    onPin: () => void;
    onFavorite: () => void;
};

export default function SidebarItem({
    session,
    selected,
    onClick,
    onRename,
    onDelete,
    onPin,
    onFavorite,
}: Props) {
    const [isHovered, setIsHovered] = useState(false);
    const [isRenaming, setIsRenaming] = useState(false);
    const [draftTitle, setDraftTitle] = useState(session.title || session.query);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setDraftTitle(session.title || session.query);
    }, [session.title, session.query]);

    useEffect(() => {
        if (isRenaming) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isRenaming]);

    const commitRename = () => {
        const trimmed = draftTitle.trim();
        if (trimmed && trimmed !== (session.title || session.query)) {
            onRename(trimmed);
        }
        setIsRenaming(false);
    };

    const cancelRename = () => {
        setDraftTitle(session.title || session.query);
        setIsRenaming(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") commitRename();
        if (e.key === "Escape") cancelRename();
    };

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm(`Delete "${session.title || session.query}"?`)) {
            onDelete();
        }
    };

    const handleRenameClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsRenaming(true);
    };

    const handlePinClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onPin();
    };

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onFavorite();
    };

    return (
        <div
            className="relative w-full rounded-xl cursor-pointer transition-all duration-150 mb-0.5"
            style={{
                background: selected
                    ? "rgba(109, 40, 217, 0.18)"
                    : isHovered
                        ? "rgba(255, 255, 255, 0.04)"
                        : "transparent",
                border: selected
                    ? "1px solid rgba(124, 58, 237, 0.35)"
                    : "1px solid transparent",
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={() => !isRenaming && onClick()}
        >
            {/* Left accent bar for selected */}
            {selected && (
                <div
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
                    style={{ background: "linear-gradient(to bottom, #7c3aed, #22d3ee)" }}
                />
            )}

            {/* Pinned / favorite indicator */}
            {(session.pinned || session.favorite) && !selected && (
                <div
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
                    style={{ background: session.pinned ? "#7c3aed" : "#fbbf24", opacity: 0.6 }}
                />
            )}

            <div className="px-3 py-2.5 pl-4">
                {/* Title row */}
                {isRenaming ? (
                    <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <input
                            ref={inputRef}
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="
                                flex-1 min-w-0 text-white text-xs
                                rounded-md px-2 py-1 outline-none
                            "
                            style={{
                                background: "rgba(124, 58, 237, 0.15)",
                                border: "1px solid rgba(124, 58, 237, 0.5)",
                            }}
                        />
                        <button
                            onClick={(e) => { e.stopPropagation(); commitRename(); }}
                            className="shrink-0 transition-colors p-1 rounded"
                            style={{ color: "#34d399" }}
                            title="Save"
                        >
                            <Check size={13} />
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); cancelRename(); }}
                            className="shrink-0 transition-colors p-1 rounded text-zinc-500 hover:text-zinc-300"
                            title="Cancel"
                        >
                            <X size={13} />
                        </button>
                    </div>
                ) : (
                    <div className="flex items-start gap-2">
                        <FileText
                            size={12}
                            className="shrink-0 mt-0.5 opacity-40"
                            style={{ color: selected ? "#a78bfa" : "#94a3b8" }}
                        />
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1 mb-0.5">
                                {session.pinned && (
                                    <Pin size={9} style={{ color: "#8b5cf6", fill: "#8b5cf6" }} className="shrink-0" />
                                )}
                                {session.favorite && (
                                    <Star size={9} style={{ color: "#fbbf24", fill: "#fbbf24" }} className="shrink-0" />
                                )}
                                <p
                                    className="flex-1 truncate text-xs font-medium"
                                    style={{ color: selected ? "#e0d9ff" : "rgba(255, 255, 255, 0.8)" }}
                                    onDoubleClick={handleRenameClick}
                                    title="Double-click to rename"
                                >
                                    {session.title || session.query}
                                </p>
                            </div>

                            {/* Date */}
                            <p className="text-[10px]" style={{ color: "rgba(148, 163, 184, 0.35)" }}>
                                {new Date(session.createdAt).toLocaleDateString(undefined, {
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Hover action icons */}
            {isHovered && !isRenaming && (
                <div
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 rounded-lg px-1 py-1"
                    style={{
                        background: "rgba(8, 11, 20, 0.95)",
                        border: "1px solid rgba(255, 255, 255, 0.07)",
                        backdropFilter: "blur(8px)",
                        boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <ActionBtn
                        onClick={handlePinClick}
                        title={session.pinned ? "Unpin" : "Pin"}
                        active={session.pinned}
                        color={session.pinned ? "#8b5cf6" : undefined}
                    >
                        <Pin size={12} style={session.pinned ? { fill: "#8b5cf6" } : undefined} />
                    </ActionBtn>

                    <ActionBtn
                        onClick={handleFavoriteClick}
                        title={session.favorite ? "Unfavorite" : "Favorite"}
                        active={session.favorite}
                        color={session.favorite ? "#fbbf24" : undefined}
                    >
                        <Star size={12} style={session.favorite ? { fill: "#fbbf24" } : undefined} />
                    </ActionBtn>

                    <ActionBtn onClick={handleRenameClick} title="Rename" active={false}>
                        <Pencil size={12} />
                    </ActionBtn>

                    <ActionBtn onClick={handleDeleteClick} title="Delete" active={false} danger>
                        <Trash2 size={12} />
                    </ActionBtn>
                </div>
            )}
        </div>
    );
}

// ─── Small helper button ──────────────────────────────────────────────────────

function ActionBtn({
    children,
    onClick,
    title,
    active,
    color,
    danger = false,
}: {
    children: React.ReactNode;
    onClick: (e: React.MouseEvent) => void;
    title: string;
    active: boolean;
    color?: string;
    danger?: boolean;
}) {
    return (
        <button
            onClick={onClick}
            title={title}
            className="p-1 rounded-md transition-all duration-100"
            style={{
                color: active && color ? color : danger ? undefined : "rgba(148, 163, 184, 0.5)",
            }}
            onMouseEnter={(e) => {
                if (danger) {
                    (e.currentTarget as HTMLElement).style.color = "#f87171";
                    (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.1)";
                } else if (!active) {
                    (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.8)";
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)";
                }
            }}
            onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color = active && color ? color : danger ? "rgba(148, 163, 184, 0.5)" : "rgba(148, 163, 184, 0.5)";
                (e.currentTarget as HTMLElement).style.background = "transparent";
            }}
        >
            {children}
        </button>
    );
}