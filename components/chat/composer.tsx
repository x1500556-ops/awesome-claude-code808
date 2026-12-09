"use client"

import { ArrowUp, Square } from "lucide-react"
import { useState } from "react"

type ComposerProps = {
  onSubmit: (text: string) => void
  onStop: () => void
  isBusy: boolean
  autoFocus?: boolean
}

export function Composer({ onSubmit, onStop, isBusy, autoFocus }: ComposerProps) {
  const [value, setValue] = useState("")

  const submit = () => {
    if (!value.trim() || isBusy) return
    onSubmit(value)
    setValue("")
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="flex items-end gap-2 rounded-[var(--radius)] border bg-background p-2 pl-5 shadow-sm focus-within:shadow-md dark:bg-surface"
    >
      <label htmlFor="chat-input" className="sr-only">
        Message CoGpt808
      </label>
      <textarea
        id="chat-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            e.preventDefault()
            submit()
          }
        }}
        rows={1}
        autoFocus={autoFocus}
        placeholder="Ask anything"
        className="field-sizing-content max-h-52 min-h-10 flex-1 resize-none bg-transparent py-2 text-base leading-6 outline-none placeholder:text-muted-foreground"
      />
      {isBusy ? (
        <button
          type="button"
          onClick={onStop}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
          aria-label="Stop generating"
        >
          <Square className="size-3.5 fill-current" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="submit"
          disabled={!value.trim()}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-30"
          aria-label="Send message"
        >
          <ArrowUp className="size-5" aria-hidden="true" />
        </button>
      )}
    </form>
  )
}
