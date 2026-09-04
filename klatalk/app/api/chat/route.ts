import { NextRequest, NextResponse } from "next/server";

type IncomingMessage = { role: "user" | "assistant"; content: string };

function fallbackReply(history: IncomingMessage[]): string {
  const last = history[history.length - 1]?.content ?? "";
  if (!last.trim()) return "무슨 얘기 하고 싶어? 편하게 말 걸어줘!";
  if (last.includes("?") || last.includes("?")) {
    return `"${last}" 라고 물어봤네! ANTHROPIC_API_KEY를 설정하면 진짜 클로드가 답해줄 수 있어. 지금은 데모 응답이야.`;
  }
  return `"${last}" 잘 봤어! (데모 응답 — 실제 AI 답변을 받으려면 서버에 ANTHROPIC_API_KEY를 설정해줘)`;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const history: IncomingMessage[] = body?.messages ?? [];

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ reply: fallbackReply(history) });
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 512,
        system:
          "너는 카카오톡 같은 채팅앱 속 친구 역할이야. 짧고 자연스럽게, 채팅체로 대답해.",
        messages: history.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { reply: fallbackReply(history), error: errText },
        { status: 200 },
      );
    }

    const data = await res.json();
    const text = data?.content?.[0]?.text ?? fallbackReply(history);
    return NextResponse.json({ reply: text });
  } catch {
    return NextResponse.json({ reply: fallbackReply(history) });
  }
}
