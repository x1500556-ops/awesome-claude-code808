"use client"

import { ArrowUpRight } from "lucide-react"
import { PRODUCT_GROUPS } from "@/lib/products"

export function ConnectView() {
  const rails = PRODUCT_GROUPS.find((g) => g.title === "Money rails")?.items ?? []
  const socials = PRODUCT_GROUPS.find((g) => g.title === "Socials & contact")?.items ?? []

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
        <div className="flex flex-col gap-3">
          <h2 className="text-3xl font-semibold text-balance">Connect</h2>
          <p className="leading-relaxed text-pretty text-muted-foreground">
            XKSH808 Digital Services Hawaii — free pages and tools for local shops first. Everything starts free; paid
            upgrades only when you say yes.
          </p>
        </div>

        <section aria-label="Get a free page" className="rounded-3xl border p-5">
          <h3 className="text-lg font-semibold">Get your free page</h3>
          <p className="pt-1 text-sm leading-relaxed text-muted-foreground">
            Tap-to-call, hours, directions — built for your shop, free, no card. Message the Telegram bot or call/text
            to start.
          </p>
          <div className="flex flex-wrap gap-2 pt-4">
            <a
              href="http://t.me/hiaiintelligencebot"
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Start on Telegram
            </a>
            <a href="tel:+18083647796" className="rounded-full border px-4 py-2 text-sm font-medium">
              Call (808) 364-7796
            </a>
          </div>
        </section>

        <section aria-label="Money rails" className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">Money rails</h3>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {rails.map((p) => (
              <li key={p.name}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-3xl border p-4 font-medium transition-colors hover:bg-surface"
                >
                  {p.name}
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Socials and contact" className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">Socials & contact</h3>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {socials.map((p) => (
              <li key={p.name}>
                <a
                  href={p.url}
                  target={p.url?.startsWith("http") ? "_blank" : undefined}
                  rel={p.url?.startsWith("http") ? "noreferrer" : undefined}
                  className="flex items-center justify-between gap-2 rounded-3xl border p-4 font-medium transition-colors hover:bg-surface"
                >
                  {p.name}
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="text-xs text-muted-foreground">
          CoGpt808 is the assistant for the HiAi808 hub by xksh808dsh. It can make mistakes — check important info.
        </p>
      </div>
    </div>
  )
}
