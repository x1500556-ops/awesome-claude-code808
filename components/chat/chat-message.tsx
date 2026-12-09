"use client"

import type { UIMessage } from "ai"
import { Check, Copy, Search } from "lucide-react"
import { useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

type ChatMessageProps = {
  message: UIMessage
  isStreaming: boolean
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const text = message.parts
    .filter((p) => p.type === "text")
    .map((p) => p.text)
    .join("")

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[80%] rounded-3xl bg-surface px-5 py-2.5 leading-relaxed whitespace-pre-wrap">{text}</p>
      </div>
    )
  }

  return (
    <article className="flex flex-col gap-3">
      {message.parts.map((part, i) => {
        if (part.type === "text") {
          return (
            <div key={i} className="prose-chat">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
                }}
              >
                {part.text}
              </ReactMarkdown>
            </div>
          )
        }
        if (part.type === "tool-searchResources") {
          const done = part.state === "output-available"
          return (
            <p key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Search className={`size-4 ${done ? "text-accent" : "animate-pulse"}`} aria-hidden="true" />
              {done ? "Searched the Claude Code directory" : "Searching the Claude Code directory..."}
            </p>
          )
        }
        return null
      })}
      {!isStreaming && text && <CopyButton text={text} />}
    </article>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
      aria-label={copied ? "Copied" : "Copy response"}
    >
      {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
    </button>
  )
}
