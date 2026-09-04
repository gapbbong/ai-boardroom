const HISTORY_LIMIT = 30;

// chatId -> [{ speaker: "이선생님" | "Claude" | "GPT", text: string }]
const historyByChat = new Map();

export function appendTurn(chatId, speaker, text) {
  const turns = historyByChat.get(chatId) ?? [];
  turns.push({ speaker, text });
  while (turns.length > HISTORY_LIMIT) turns.shift();
  historyByChat.set(chatId, turns);
}

export function getTranscript(chatId) {
  const turns = historyByChat.get(chatId) ?? [];
  return turns.map((t) => `${t.speaker}: ${t.text}`).join("\n");
}
