import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import type { ChatMessage } from "../_data/dummy-messages";

type ChatMessageBubbleProps = {
  message: ChatMessage;
};

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function renderContent(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let bold = false;

  for (const segment of text.split("**")) {
    if (!segment) continue;
    const key = `seg-${cursor}`;
    cursor += segment.length;

    if (bold) {
      nodes.push(
        <strong key={key} className="font-semibold">
          {segment}
        </strong>,
      );
    } else {
      nodes.push(<span key={key}>{segment}</span>);
    }
    bold = !bold;
  }

  return <span className="whitespace-pre-wrap">{nodes}</span>;
}

export function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex w-full gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {!isUser ? (
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/50 bg-surface text-accent">
          <Sparkles className="size-4" aria-hidden="true" />
        </span>
      ) : (
        <span
          className="size-9 shrink-0 rounded-xl border border-accent/30 bg-accent/15"
          aria-hidden="true"
        />
      )}
      <div
        className={`flex max-w-[min(100%,36rem)] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
      >
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-6 ${
            isUser
              ? "rounded-tr-md border border-accent/40 bg-accent text-on-accent"
              : "rounded-tl-md border border-accent/35 bg-surface text-foreground"
          }`}
        >
          {renderContent(message.content)}
        </div>
        <time className="text-[11px] text-muted" dateTime={message.sentAt}>
          {formatTime(message.sentAt)}
        </time>
      </div>
    </div>
  );
}
