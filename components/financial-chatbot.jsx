"use client";

import { useMemo, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function FinancialChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi, I am FinAi. Ask me one of these questions:\n- How much did I spend this month?\n- What is my total income this month?\n- How much did I save this month?\n- What is my largest expense category?\n- How much did I spend on Food, Travel, Shopping, and Bills?\n- Show my income vs expenses summary.\n- How many transactions do I have this month?",
    },
  ]);
  const inputRef = useRef(null);

  const chatHistory = useMemo(
    () =>
      messages
        .filter((message) => message.role === "user" || message.role === "assistant")
        .map((message) => ({ role: message.role, content: message.content })),
    [messages]
  );

  const openChat = () => {
    setIsOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), 100);
  };

  const sendMessage = async (messageText = input) => {
    const cleanMessage = messageText.trim();
    if (!cleanMessage || isLoading) return;

    const userMessage = { role: "user", content: cleanMessage };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleanMessage,
          history: [...chatHistory, userMessage],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to get chatbot response.");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      toast.error(error.message);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: "Sorry, abhi answer nahi aa paaya. Thodi der baad try karo.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <section className="mb-4 flex h-[560px] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-purple-100 bg-white shadow-2xl">
          <header className="flex items-center justify-between bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold leading-tight">Financial Chatbot</h2>
                <p className="text-xs text-white/80">Personal finance assistant</p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white hover:bg-white/15 hover:text-white"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              <X className="h-4 w-4" />
            </Button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[86%] rounded-lg px-3 py-2 text-sm leading-relaxed shadow-sm",
                    message.role === "user"
                      ? "bg-purple-600 text-white"
                      : "border border-slate-200 bg-white text-slate-700"
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-white p-3">
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask about your money..."
                className="max-h-28 min-h-10 flex-1 resize-none rounded-md border border-slate-200 px-3 py-2 text-sm outline-none ring-purple-500 transition focus:ring-2"
                rows={1}
              />
              <Button
                type="submit"
                size="icon"
                className="h-10 w-10 bg-purple-600 hover:bg-purple-700"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
          </div>
        </section>
      )}

      <Button
        type="button"
        className="h-14 w-14 rounded-full bg-purple-600 shadow-xl hover:bg-purple-700"
        onClick={openChat}
        aria-label="Open financial chatbot"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    </div>
  );
}
