"use client";

import { useEffect, useRef, useState } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  suggestedOptions?: string[];
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I am the BirdSeedBudget.com AI Advisor. Share your seed bag weight, price, and how many days it lasts in your feeder—I will calculate your monthly and annual spend, estimate the cost of adding a 2nd feeder, and suggest waste-cutting gear.",
      suggestedOptions: [
        "Compare 20 lb $18 economy mix vs 40 lb $34 black oil sunflower",
        "How much does adding a 2nd Nyjer feeder cost per year?",
        "Best squirrel-proof feeder payback math",
      ],
    },
  ]);

  const visitorIdRef = useRef<string>("bsb-visitor");
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("bsb_visitor_id");
      if (stored) {
        visitorIdRef.current = stored;
      } else {
        const id = "bsb-" + Math.random().toString(36).slice(2, 10);
        localStorage.setItem("bsb_visitor_id", id);
        visitorIdRef.current = id;
      }
    } catch {
      // ignore storage errors
    }

    const onOpen = (e: Event) => {
      const custom = e as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };

    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function sendMessage(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorIdRef.current,
          session_id: sessionId,
          page_url: typeof window !== "undefined" ? window.location.href : "",
          message: msg,
        }),
      });
      const data = await res.json();
      if (data.session_id && !sessionId) setSessionId(data.session_id);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            "I can help you compare bird seed bags by weight, price, and feeder duration. Try entering your numbers in our Bird Seed Budget Calculator!",
          suggestedOptions: Array.isArray(data.suggested_options)
            ? data.suggested_options
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Connection hiccup — please try again in a moment or use the Bird Seed Budget Calculator on this page.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="flex h-[480px] w-[340px] flex-col overflow-hidden rounded-2xl border border-[#d6d3c4] bg-white shadow-2xl sm:w-[375px]">
          <div className="flex items-center justify-between bg-[#14532d] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">BirdSeedBudget AI Advisor</p>
              <p className="text-[11px] text-[#bbf7d0]">
                Seed Cost, Waste &amp; Feeder Helper (EN)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div
            ref={listRef}
            className="flex-1 space-y-3 overflow-y-auto bg-[#faf8f1] p-3.5 text-sm"
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#14532d] text-white"
                      : "border border-[#e5e2d5] bg-white text-[#111827]"
                  }`}
                >
                  {m.content}
                </div>
                {m.role === "assistant" &&
                  m.suggestedOptions &&
                  m.suggestedOptions.length > 0 &&
                  idx === messages.length - 1 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.suggestedOptions.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => sendMessage(opt)}
                          className="rounded-full border border-[#d6d3c4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#14532d] hover:bg-[#f0fdf4] cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="inline-block rounded-2xl border border-[#e5e2d5] bg-white px-3.5 py-2 text-xs text-[#4b5563]">
                Calculating seed budget...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[#e5e2d5] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about seed mixes, waste, or feeders..."
              className="flex-1 rounded-xl border border-[#d6d3c4] px-3 py-2 text-sm outline-none focus:border-[#14532d]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-[#14532d] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-[#14532d] px-5 py-3 text-sm font-bold text-white shadow-xl transition hover:scale-[1.02] hover:bg-[#166534] cursor-pointer"
        >
          <span>💬</span>
          <span>Ask Seed Budget AI</span>
        </button>
      )}
    </div>
  );
}
