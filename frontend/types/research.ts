export interface ResearchSession {
    id: string;
    query: string;
    title: string;          // Human-editable display name (defaults to query)
    report: string;
    confidence: number | null;
    sources: string[];
    createdAt: string;
    pinned: boolean;
    favorite: boolean;
}