import "dotenv/config";
import { TelegramClient } from "./telegram.js";
import { appendTurn, getTranscript } from "./history.js";
import { askClaude, askGpt } from "./ai.js";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("TELEGRAM_BOT_TOKEN이 설정되어 있지 않습니다. .env를 확인하세요.");
  process.exit(1);
}

const bot = new TelegramClient(token);

async function handleMessage(msg) {
  if (!msg.text || msg.from?.is_bot) return;

  const chatId = msg.chat.id;

  if (msg.text.startsWith("/start")) {
    await bot.sendMessage(
      chatId,
      "안녕하세요! 이 방에 오신 걸 환영해요. 이선생님이 메시지를 보내면 Claude와 GPT가 각자 답장해드려요.",
    );
    return;
  }
  if (msg.text.startsWith("/")) return;

  const senderName = msg.from?.first_name || "이선생님";
  appendTurn(chatId, senderName, msg.text);

  const transcript = getTranscript(chatId);
  const [claudeResult, gptResult] = await Promise.allSettled([
    askClaude(transcript),
    askGpt(transcript),
  ]);

  if (claudeResult.status === "fulfilled") {
    appendTurn(chatId, "Claude", claudeResult.value);
    await bot.sendMessage(chatId, `🤖 Claude\n${claudeResult.value}`);
  } else {
    console.error("Claude error:", claudeResult.reason);
    await bot.sendMessage(
      chatId,
      `🤖 Claude: (오류로 답장하지 못했어요 — ${claudeResult.reason.message})`,
    );
  }

  if (gptResult.status === "fulfilled") {
    appendTurn(chatId, "GPT", gptResult.value);
    await bot.sendMessage(chatId, `✨ GPT\n${gptResult.value}`);
  } else {
    console.error("GPT error:", gptResult.reason);
    await bot.sendMessage(
      chatId,
      `✨ GPT: (오류로 답장하지 못했어요 — ${gptResult.reason.message})`,
    );
  }
}

console.log("텔레그램 보드룸 봇이 실행 중입니다 (polling)...");
bot.run(handleMessage);
