"use client";

import { Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  type ChatMessage,
  DUMMY_CHAT_MESSAGES,
  DUMMY_QUICK_PROMPTS,
} from "../_data/dummy-messages";
import { ChatMessageBubble } from "./chat-message-bubble";

const PLACEHOLDER_REPLY =
  "I am still in preview mode. Soon I will read your quests and suggest real steps. For now, explore your board at /quests.";

function makeId(): string {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>(DUMMY_CHAT_MESSAGES);
  const [draft, setDraft] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const listEndRef = useRef<HTMLDivElement>(null);

  function scrollToEnd() {
    requestAnimationFrame(() => {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }

  useEffect(() => {
    requestAnimationFrame(() => {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }, []);

  function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    const userMessage: ChatMessage = {
      id: makeId(),
      role: "user",
      content: trimmed,
      sentAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setDraft("");
    setIsThinking(true);
    scrollToEnd();

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          content: PLACEHOLDER_REPLY,
          sentAt: new Date().toISOString(),
        },
      ]);
      setIsThinking(false);
      scrollToEnd();
    }, 900);
  }

  return (
    <section className="mx-auto flex h-full min-h-[calc(100dvh-5.5rem)] w-full max-w-3xl flex-col gap-3">
      <header className="flex items-center gap-3 rounded-xl border border-accent/35 bg-surface px-4 py-3">
        <span className="grid size-10 place-items-center rounded-xl border border-accent/50 bg-background text-accent">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold tracking-tight">Quest Master</h1>
          <p className="text-xs text-muted">
            Plan quests, split goals into steps, and earn XP — preview chat.
          </p>
        </div>
        <span className="rounded-full border border-accent/40 px-2.5 py-0.5 text-[11px] text-muted">
          Demo
        </span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-xl border border-accent/25 bg-surface/60 px-3 py-4 sm:px-4">
        {messages.map((message) => (
          <ChatMessageBubble key={message.id} message={message} />
        ))}
        {isThinking ? (
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl border border-accent/50 bg-surface text-accent">
              <Sparkles className="size-4" aria-hidden="true" />
            </span>
            <TypingIndicator />
          </div>
        ) : null}
        <div ref={listEndRef} />
      </div>

      <div className="flex flex-wrap gap-2">
        {DUMMY_QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isThinking}
            onClick={() => sendMessage(prompt)}
            className="rounded-full border border-accent/35 bg-background px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent hover:text-foreground disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        className="flex items-end gap-2 rounded-xl border border-accent/35 bg-surface p-2"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage(draft);
        }}
      >
        <label className="sr-only" htmlFor="chat-input">
          Message Quest Master
        </label>
        <textarea
          id="chat-input"
          rows={1}
          value={draft}
          disabled={isThinking}
          placeholder="Ask about your quests…"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              sendMessage(draft);
            }
          }}
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={isThinking || draft.trim().length === 0}
          className="grid size-10 shrink-0 place-items-center rounded-lg border border-accent bg-accent text-on-accent transition-opacity disabled:opacity-40"
          aria-label="Send message"
        >
          <Send className="size-4" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-1 rounded-2xl rounded-tl-md border border-accent/35 bg-surface px-4 py-3">
      <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:0ms]" />
      <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:150ms]" />
      <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:300ms]" />
    </div>
  );
}
