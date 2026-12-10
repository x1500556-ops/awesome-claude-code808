"use client"

import { useChat } from "@ai-sdk/react"
import { SquarePen } from "lucide-react"
import { useEffect, useRef } from "react"
import { Composer } from "./composer"
import { ChatMessage } from "./chat-message"

const SUGGESTIONS = [
  "What free page can you build for my shop?",
  "Show me your products",
  "Find me a good Claude Code status line",
  "Which tools help Claude Code remember context?",
]

export function Chat({ promptRequest }: { promptRequest?: { text: string; nonce: number } | null }) {
  const { messages, sendMessage, status, stop, setMessages, error, regenerate } = useChat()
  const scrollRef = useRef<HTMLDivElement>(null)
  const isBusy = status === "submitted" || status === "streaming"
  const isEmpty = messages.length === 0

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight })
  }, [messages])

  const send = (text: string) => {
    if (!text.trim() || isBusy) return
    sendMessage({ text })
  }

  const lastNonce = useRef(0)
  useEffect(() => {
    if (!promptRequest || promptRequest.nonce === lastNonce.current || isBusy) return
    lastNonce.current = promptRequest.nonce
    sendMessage({ text: promptRequest.text })
  }, [promptRequest, isBusy, sendMessage])

  return (
    <section aria-label="Chat" className="flex min-h-0 flex-1 flex-col">
      <header className="hidden items-center justify-between px-4 py-3 lg:flex">
        <p className="text-lg font-semibold">
          CoGpt808 <span className="font-normal text-muted-foreground">from HiAi808 hub</span>
        </p>
        <button
          type="button"
          onClick={() => {
            stop()
            setMessages([])
          }}
          className="flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface"
          aria-label="New chat"
          title="New chat"
        >
          <SquarePen className="size-5" aria-hidden="true" />
        </button>
      </header>

      {isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
          <h1 className="text-center text-3xl font-medium text-balance">What can I help with?</h1>
          <div className="w-full max-w-3xl">
            <Composer onSubmit={send} onStop={stop} isBusy={isBusy} autoFocus />
          </div>
          <ul className="flex max-w-3xl flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full border px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              stop()
              setMessages([])
            }}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground lg:hidden"
          >
            New chat
          </button>
        </div>
      ) : (
        <>
          <div ref={scrollRef} className="flex-1 overflow-y-auto" aria-live="polite">
            <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-6">
              {messages.map((m, i) => (
                <ChatMessage
                  key={m.id}
                  message={m}
                  isStreaming={isBusy && i === messages.length - 1 && m.role === "assistant"}
                />
              ))}
              {status === "submitted" && (
                <div className="flex items-center gap-1 py-2" aria-label="Thinking">
                  <span className="size-3 animate-pulse rounded-full bg-foreground" />
                </div>
              )}
              {error && (
                <div className="flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-sm">
                  <p className="text-muted-foreground">{error.message || "Something went wrong. Please try again."}</p>
                  <button
                    type="button"
                    onClick={() => regenerate()}
                    className="rounded-full bg-primary px-3 py-1.5 font-medium text-primary-foreground"
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="mx-auto w-full max-w-3xl px-4 pb-3">
            <Composer onSubmit={send} onStop={stop} isBusy={isBusy} autoFocus />
            <p className="pt-2 text-center text-xs text-muted-foreground">
              CoGpt808 can make mistakes. Check important info.
            </p>
          </div>
        </>
      )}
    </section>
  )
}
