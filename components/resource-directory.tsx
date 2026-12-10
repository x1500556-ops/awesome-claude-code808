"use client"

import { ArrowUpRight, Search } from "lucide-react"
import { useDeferredValue, useMemo, useState } from "react"
import type { Resource } from "@/lib/resources"

export function ResourceDirectory({ resources }: { resources: Resource[] }) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const deferredQuery = useDeferredValue(query)

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of resources) counts.set(r.category, (counts.get(r.category) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [resources])

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    return resources.filter(
      (r) =>
        (category === "All" || r.category === category) &&
        (!q || `${r.name} ${r.description} ${r.author} ${r.subCategory}`.toLowerCase().includes(q)),
    )
  }, [resources, category, deferredQuery])

  return (
    <section id="directory" aria-labelledby="directory-heading" className="border-t bg-surface/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16">
        <div className="flex flex-col gap-3">
          <h2 id="directory-heading" className="text-3xl font-semibold text-balance">
            Awesome Claude Code
          </h2>
          <p className="max-w-2xl leading-relaxed text-pretty text-muted-foreground">
            A hand-picked collection of {resources.length} skills, agents, plugins, status lines, and developer tooling
            for Claude Code. Ask CoGpt808 in the Chat tab for recommendations, or browse everything here.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-full border bg-background px-4 dark:bg-surface">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="directory-search" className="sr-only">
              Search resources
            </label>
            <input
              id="directory-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search resources"
              className="h-11 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {[["All", resources.length] as const, ...categories].map(([name, count]) => (
              <button
                key={name}
                type="button"
                onClick={() => setCategory(name)}
                aria-pressed={category === name}
                className="rounded-full border px-3 py-1.5 text-sm transition-colors hover:bg-surface aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                {name} <span className="opacity-60">{count}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="text-sm text-muted-foreground" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "resource" : "resources"}
        </p>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <li key={r.id}>
              <a
                href={r.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-3 rounded-2xl border bg-background p-5 transition-colors hover:bg-surface dark:bg-surface dark:hover:bg-surface-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold leading-snug">{r.name}</h3>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <span className="rounded-full bg-surface px-2 py-0.5 text-foreground dark:bg-background">
                    {r.subCategory || r.category}
                  </span>
                  {r.author && <span>by {r.author}</span>}
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
