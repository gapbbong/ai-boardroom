const LONG_POLL_TIMEOUT_SECONDS = 30;

export class TelegramClient {
  constructor(token) {
    this.base = `https://api.telegram.org/bot${token}`;
    this.offset = 0;
  }

  async call(method, body) {
    const res = await fetch(`${this.base}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const data = await res.json();
    if (!data.ok) {
      throw new Error(`Telegram API ${method} 실패: ${data.description}`);
    }
    return data.result;
  }

  sendMessage(chatId, text) {
    return this.call("sendMessage", { chat_id: chatId, text });
  }

  // Long-polls for updates and invokes onMessage for each incoming text message.
  // Runs until the process is stopped.
  async run(onMessage) {
    for (;;) {
      let updates;
      try {
        updates = await this.call("getUpdates", {
          offset: this.offset,
          timeout: LONG_POLL_TIMEOUT_SECONDS,
        });
      } catch (err) {
        console.error("getUpdates 실패, 5초 후 재시도:", err.message);
        await new Promise((r) => setTimeout(r, 5000));
        continue;
      }

      for (const update of updates) {
        this.offset = update.update_id + 1;
        if (update.message) {
          onMessage(update.message).catch((err) =>
            console.error("메시지 처리 중 오류:", err),
          );
        }
      }
    }
  }
}
