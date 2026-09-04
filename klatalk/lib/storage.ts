import { ChatMessage } from "./types";

const KEY_PREFIX = "klatalk:messages:";

export function loadMessages(roomId: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY_PREFIX + roomId);
    if (!raw) return [];
    return JSON.parse(raw) as ChatMessage[];
  } catch {
    return [];
  }
}

export function saveMessages(roomId: string, messages: ChatMessage[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY_PREFIX + roomId, JSON.stringify(messages));
}
