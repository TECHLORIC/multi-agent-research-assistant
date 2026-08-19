export interface ChatEvent {
    id: string;
    role: "user" | "assistant" | "system";
    content: string;
}