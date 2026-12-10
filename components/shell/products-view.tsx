"use client"

import { ArrowUpRight, MessageCircle, Search } from "lucide-react"
import { useDeferredValue, useMemo, useState } from "react"
import { PRODUCT_GROUPS, type Product } from "@/lib/products"

export function ProductsView({ onAsk }: { onAsk: (product: Product) => void }) {
  const [query, setQuery] = useState("")
  const deferred = useDeferredValue(query)

  const groups = useMemo(() => {
    const q = deferred.trim().toLowerCase()
    if (!q) return PRODUCT_GROUPS
    return PRODUCT_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((p) => `${p.name} ${p.blurb ?? ""}`.toLowerCase().includes(q)),
    })).filter((g) => g.items.length > 0)
  }, [deferred])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
        <div className="flex flex-col gap-3">
          <h2 className="text-3xl font-semibold text-balance">All products</h2>
          <p className="max-w-2xl leading-relaxed text-pretty text-muted-foreground">
            Every site, tool, and product from xksh808dsh in one place. Linked products open live. The rest live in
            Founder's Muse workspace — tap one and CoGpt808 will tell you about it.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-full border bg-background px-4 dark:bg-surface">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="products-search" className="sr-only">
            Search products
          </label>
          <input
            id="products-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            className="h-11 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </div>

        {groups.map((group) => (
          <section key={group.title} aria-label={group.title} className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">{group.title}</h3>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((p) => (
                <li key={p.name}>
                  {p.url ? (
                    <a
                      href={p.url}
                      target={p.url.startsWith("http") ? "_blank" : undefined}
                      rel={p.url.startsWith("http") ? "noreferrer" : undefined}
                      className="flex h-full flex-col gap-1 rounded-3xl border p-4 transition-colors hover:bg-surface"
                    >
                      <span className="flex items-start justify-between gap-2 font-medium">
                        {p.name}
                        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </span>
                      {p.blurb && <span className="text-sm text-muted-foreground">{p.blurb}</span>}
                      <span className="mt-auto pt-2 text-xs font-medium text-accent">Open live</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAsk(p)}
                      className="flex h-full w-full flex-col gap-1 rounded-3xl border p-4 text-left transition-colors hover:bg-surface"
                    >
                      <span className="flex items-start justify-between gap-2 font-medium">
                        {p.name}
                        <MessageCircle className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </span>
                      <span className="mt-auto pt-2 text-xs font-medium text-muted-foreground">
                        In Founder's Muse — ask CoGpt808
                      </span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}

        {groups.length === 0 && <p className="text-sm text-muted-foreground">Nothing matches “{query}”.</p>}
      </div>
    </div>
  )
}
