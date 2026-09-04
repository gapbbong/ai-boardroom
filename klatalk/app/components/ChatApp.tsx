"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CONTACTS } from "@/lib/contacts";
import { loadMessages, saveMessages } from "@/lib/storage";
import { ChatMessage, Contact } from "@/lib/types";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ChatApp() {
  const [activeId, setActiveId] = useState<string>(CONTACTS[0].id);
  const [messagesByRoom, setMessagesByRoom] = useState<
    Record<string, ChatMessage[]>
  >(() => {
    const initial: Record<string, ChatMessage[]> = {};
    for (const c of CONTACTS) initial[c.id] = loadMessages(c.id);
    return initial;
  });
  const [draft, setDraft] = useState("");
  const [asFriend, setAsFriend] = useState(false); // for human-type rooms: simulate the other side
  const [aiTyping, setAiTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeContact = useMemo(
    () => CONTACTS.find((c) => c.id === activeId) as Contact,
    [activeId],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messagesByRoom, activeId, aiTyping]);

  function selectContact(id: string) {
    setActiveId(id);
    setAsFriend(false);
  }

  function appendMessage(roomId: string, msg: ChatMessage) {
    setMessagesByRoom((prev) => {
      const next = { ...prev, [roomId]: [...(prev[roomId] ?? []), msg] };
      saveMessages(roomId, next[roomId]);
      return next;
    });
  }

  async function handleSend() {
    const text = draft.trim();
    if (!text) return;
    setDraft("");

    const outgoing: ChatMessage = {
      id: newId(),
      roomId: activeContact.id,
      from: asFriend ? "them" : "me",
      text,
      ts: Date.now(),
    };
    appendMessage(activeContact.id, outgoing);

    if (activeContact.type === "ai" && !asFriend) {
      setAiTyping(true);
      try {
        const history = [...(messagesByRoom[activeContact.id] ?? []), outgoing].map(
          (m) => ({
            role: m.from === "me" ? ("user" as const) : ("assistant" as const),
            content: m.text,
          }),
        );
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: history }),
        });
        const data = await res.json();
        appendMessage(activeContact.id, {
          id: newId(),
          roomId: activeContact.id,
          from: "them",
          text: data.reply ?? "...",
          ts: Date.now(),
        });
      } finally {
        setAiTyping(false);
      }
    }
  }

  const roomMessages = messagesByRoom[activeContact?.id] ?? [];

  return (
    <div className="flex h-dvh w-full bg-[#B2C7DA] text-[#1c1c1c]">
      {/* Sidebar */}
      <aside className="flex w-72 flex-col bg-[#2A2E33] text-white shrink-0">
        <div className="flex items-center gap-2 px-4 py-4 bg-[#1c1e21]">
          <span className="text-xl font-bold text-[#FEE500]">KlaTalk</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          {CONTACTS.map((c) => (
            <button
              key={c.id}
              onClick={() => selectContact(c.id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/10 ${
                activeId === c.id ? "bg-white/15" : ""
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl">
                {c.avatar}
              </span>
              <span className="flex flex-col overflow-hidden">
                <span className="truncate font-medium">{c.name}</span>
                <span className="truncate text-xs text-white/50">
                  {c.statusMessage}
                </span>
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* Chat room */}
      <main className="flex flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-black/10 bg-[#B2C7DA] px-5 py-3">
          <span className="text-lg">{activeContact.avatar}</span>
          <span className="font-semibold">{activeContact.name}</span>
          {activeContact.type === "human" && (
            <label className="ml-auto flex items-center gap-2 text-xs text-black/60">
              <input
                type="checkbox"
                checked={asFriend}
                onChange={(e) => setAsFriend(e.target.checked)}
              />
              {activeContact.name}(으)로 입력하기
            </label>
          )}
        </header>

        <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto px-5 py-4">
          {roomMessages.length === 0 && (
            <p className="mt-10 text-center text-sm text-black/40">
              {activeContact.name}(와)과의 대화를 시작해보세요.
            </p>
          )}
          {roomMessages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`flex max-w-[70%] items-end gap-1.5 ${
                  m.from === "me" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm shadow-sm ${
                    m.from === "me"
                      ? "bg-[#FEE500] text-black"
                      : "bg-white text-black"
                  }`}
                >
                  {m.text}
                </div>
                <span className="mb-0.5 shrink-0 text-[10px] text-black/40">
                  {formatTime(m.ts)}
                </span>
              </div>
            </div>
          ))}
          {aiTyping && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white px-3.5 py-2 text-sm text-black/40 shadow-sm">
                입력 중...
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-end gap-2 border-t border-black/10 bg-white px-4 py-3"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            rows={1}
            placeholder={
              asFriend
                ? `${activeContact.name}(으)로 메시지 보내기`
                : "메시지를 입력하세요"
            }
            className="max-h-32 flex-1 resize-none rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-[#FEE500]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="rounded-lg bg-[#FEE500] px-4 py-2 text-sm font-medium text-black disabled:opacity-40"
          >
            전송
          </button>
        </form>
      </main>
    </div>
  );
}
