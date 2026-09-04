function personaPrompt(persona) {
  const other = persona === "Claude" ? "GPT" : "Claude";
  return `너는 텔레그램 단체 대화방의 참여자 중 하나인 "${persona}"야. 이 방에는 사람 참가자 "이선생님"과 또 다른 AI "${other}"도 함께 있어.
아래는 지금까지의 대화 기록이야 (형식: "이름: 내용"). 이 흐름을 자연스럽게 이어서, 채팅체로 짧고 간결하게 다음 대답만 이어서 말해줘.
이름이나 말머리("${persona}:")는 붙이지 말고, 네가 할 말 내용만 출력해.`;
}

export async function askClaude(transcript) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY가 설정되어 있지 않습니다.");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL || "claude-sonnet-5",
      max_tokens: 512,
      system: personaPrompt("Claude"),
      messages: [{ role: "user", content: transcript }],
    }),
  });

  if (!res.ok) {
    throw new Error(`Claude API 오류 (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  return data?.content?.[0]?.text?.trim() || "(빈 응답)";
}

export async function askGpt(transcript) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY가 설정되어 있지 않습니다.");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o",
      max_tokens: 512,
      messages: [
        { role: "system", content: personaPrompt("GPT") },
        { role: "user", content: transcript },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI API 오류 (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || "(빈 응답)";
}
