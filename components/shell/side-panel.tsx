"use client"

import { ArrowUpRight, MessageCircle, Search, X } from "lucide-react"
import { useMemo, useState } from "react"
import { PRODUCT_GROUPS, type Product } from "@/lib/products"

type Props = {
  open: boolean
  onClose: () => void
  onAsk: (product: Product) => void
}

export function SidePanel({ open, onClose, onAsk }: Props) {
  const [query, setQuery] = useState("")

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return PRODUCT_GROUPS
    return PRODUCT_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((p) => p.name.toLowerCase().includes(q)),
    })).filter((g) => g.items.length > 0)
  }, [query])

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close panel"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}
      <aside
        aria-label="All products"
        className={`fixed inset-y-0 left-0 z-40 flex w-80 max-w-[85vw] flex-col border-r bg-background transition-transform duration-200 lg:static lg:z-auto lg:w-72 lg:shrink-0 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-base font-semibold">xksh808dsh</p>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-surface lg:hidden"
            aria-label="Close panel"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-3 pb-2">
          <div className="flex items-center gap-2 rounded-full border bg-surface/60 px-3">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="panel-search" className="sr-only">
              Search products
            </label>
            <input
              id="panel-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 pb-4" aria-label="Products">
          {groups.map((group) => (
            <div key={group.title} className="pt-3">
              <p className="px-2 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {group.title}
              </p>
              <ul className="flex flex-col">
                {group.items.map((p) =>
                  p.url ? (
                    <li key={p.name}>
                      <a
                        href={p.url}
                        target={p.url.startsWith("http") ? "_blank" : undefined}
                        rel={p.url.startsWith("http") ? "noreferrer" : undefined}
                        className="flex items-center justify-between gap-2 rounded-xl px-2 py-2 text-sm transition-colors hover:bg-surface"
                      >
                        <span className="min-w-0">
                          <span className="block truncate">{p.name}</span>
                          {p.blurb && (
                            <span className="block truncate text-xs text-muted-foreground">{p.blurb}</span>
                          )}
                        </span>
                        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </a>
                    </li>
                  ) : (
                    <li key={p.name}>
                      <button
                        type="button"
                        onClick={() => onAsk(p)}
                        className="flex w-full items-center justify-between gap-2 rounded-xl px-2 py-2 text-left text-sm transition-colors hover:bg-surface"
                        title={`Ask CoGpt808 about ${p.name}`}
                      >
                        <span className="min-w-0 truncate">{p.name}</span>
                        <MessageCircle className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
          {groups.length === 0 && (
            <p className="px-2 pt-4 text-sm text-muted-foreground">Nothing matches “{query}”.</p>
          )}
        </nav>

        <p className="border-t px-4 py-3 text-xs text-muted-foreground">
          Everything under one roof. Products without a link open in Founder's Muse — tap one and CoGpt808 will tell
          you about it.
        </p>
      </aside>
    </>
  )
}
