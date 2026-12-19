// Shared by the browser and the server.
export type ChatRole = "user" | "assistant";
export type ChatMessage = { role: ChatRole; content: string };
