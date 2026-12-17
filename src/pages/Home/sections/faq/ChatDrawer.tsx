import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from "react";
import { ExternalLink, Send, X } from "lucide-react";
import {
  getWhatsAppDeepLink,
  PANDIT_CONFIG,
  type PanditProfile,
} from "../../../../data/pandits";

interface ChatMessage {
  id: string;
  sender: "user" | "pandit";
  text: string;
  time: string;
}

interface ChatDrawerProps {
  open: boolean;
  pandit: PanditProfile | null;
  onClose: () => void;
}

function nowTimeLabel(): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

export default function ChatDrawer({ open, pandit, onClose }: ChatDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const replyTimerRef = useRef<number | null>(null);
  const titleId = useId();

  const activeName = pandit?.name ?? "Vedic Pandit";
  const activeInitials = pandit?.initials ?? "VP";
  const whatsappUrl = getWhatsAppDeepLink(
    pandit?.whatsappNumber ?? PANDIT_CONFIG.defaultWhatsAppNumber,
    pandit?.name,
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "pandit",
      text: "Namaste! Share your question or birth details (date, time, and city) to begin your consultation.",
      time: nowTimeLabel(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown = (e: PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const r = dialog.getBoundingClientRect();
    pressedOutsideRef.current =
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog || !pressedOutsideRef.current) return;
    const r = dialog.getBoundingClientRect();
    const outside =
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom;
    if (outside) onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
      time: nowTimeLabel(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    replyTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `p-${Date.now()}`,
          sender: "pandit",
          text: `Thank you. This is a preview chat UI—tap "Continue on WhatsApp" below to connect directly with ${activeName}.`,
          time: nowTimeLabel(),
        },
      ]);
    }, 900);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-md border-l border-[var(--tone-border)] bg-[var(--tone-card)] p-0 text-[var(--tone-text)] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-xs open:flex open:flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--tone-border)] bg-[var(--tone-surface)] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FACC15]/50 bg-[#FACC15]/15 font-heading text-sm font-bold text-[#CA8A04] dark:text-[#FACC15]">
            {activeInitials}
          </div>
          <div>
            <h1 id={titleId} className="font-heading text-base font-bold text-[var(--tone-text)]">
              {activeName}
            </h1>
            <p className="text-xs text-[var(--tone-body)]">
              {pandit?.role ?? "Vedic Astrology Guidance"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat drawer"
          className="rounded-full p-2 text-[var(--tone-body)] transition-colors hover:bg-[var(--tone-border)]/40 hover:text-[var(--tone-text)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Live message list */}
      <div
        aria-live="polite"
        aria-relevant="additions"
        className="flex-1 space-y-3 overflow-y-auto p-5 text-sm"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                msg.sender === "user"
                  ? "rounded-br-sm bg-[#FACC15] font-medium text-[#1C1510]"
                  : "rounded-bl-sm border border-[var(--tone-border)] bg-[var(--tone-surface)] text-[var(--tone-text)]"
              }`}
            >
              <p className="leading-relaxed">{msg.text}</p>
              <span
                className={`mt-1 block text-[10px] ${
                  msg.sender === "user"
                    ? "text-right text-[#1C1510]/70"
                    : "text-[var(--tone-body)]"
                }`}
              >
                {msg.time}
              </span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-[var(--tone-body)]">
            <span className="rounded-md border border-[var(--tone-border)] bg-[var(--tone-surface)] px-2.5 py-1">
              {activeName} is typing...
            </span>
          </div>
        )}
      </div>

      {/* WhatsApp fallback + Composer */}
      <div className="border-t border-[var(--tone-border)] bg-[var(--tone-surface)] p-4">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#FACC15]/50 bg-[#FACC15]/10 px-4 py-2 text-xs font-semibold text-[#CA8A04] transition-colors hover:bg-[#FACC15]/20 dark:text-[#FACC15]"
        >
          <span>Continue on WhatsApp</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <label htmlFor={`${titleId}-input`} className="sr-only">
            Message
          </label>
          <input
            id={`${titleId}-input`}
            type="text"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Kundli, marriage, career..."
            className="flex-1 rounded-full border border-[var(--tone-border)] bg-[var(--tone-card)] px-4 py-2.5 text-sm text-[var(--tone-text)] placeholder:text-[var(--tone-body)]/70"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[#1C1510] transition-colors hover:bg-[#EAB308]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </dialog>
  );
}
