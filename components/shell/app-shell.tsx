"use client"

import { BookOpen, LayoutGrid, Menu, MessageCircle, Phone } from "lucide-react"
import { useCallback, useState } from "react"
import { Chat } from "@/components/chat/chat"
import { ResourceDirectory } from "@/components/resource-directory"
import type { Resource } from "@/lib/resources"
import type { Product } from "@/lib/products"
import { ConnectView } from "./connect-view"
import { ProductsView } from "./products-view"
import { SidePanel } from "./side-panel"

type Tab = "chat" | "products" | "directory" | "connect"

const TABS: Array<{ id: Tab; label: string; icon: typeof MessageCircle }> = [
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "products", label: "Products", icon: LayoutGrid },
  { id: "directory", label: "Directory", icon: BookOpen },
  { id: "connect", label: "Connect", icon: Phone },
]

export function AppShell({ resources }: { resources: Resource[] }) {
  const [tab, setTab] = useState<Tab>("chat")
  const [panelOpen, setPanelOpen] = useState(false)
  const [promptRequest, setPromptRequest] = useState<{ text: string; nonce: number } | null>(null)

  const askAbout = useCallback((product: Product) => {
    setPanelOpen(false)
    setTab("chat")
    setPromptRequest({
      text: `Tell me about the ${product.name} product from xksh808dsh — what it does and how someone uses it.`,
      nonce: Date.now(),
    })
  }, [])

  return (
    <div className="flex h-svh">
      <SidePanel open={panelOpen} onClose={() => setPanelOpen(false)} onAsk={askAbout} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-surface"
            aria-label="Open products panel"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <p className="text-lg font-semibold">
            CoGpt808 <span className="font-normal text-muted-foreground">from HiAi808 hub</span>
          </p>
        </header>

        <main className="flex min-h-0 flex-1 flex-col">
          <div className={tab === "chat" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
            <Chat promptRequest={promptRequest} />
          </div>
          {tab === "products" && <ProductsView onAsk={askAbout} />}
          {tab === "directory" && (
            <div className="flex-1 overflow-y-auto">
              <ResourceDirectory resources={resources} />
            </div>
          )}
          {tab === "connect" && <ConnectView />}
        </main>

        <nav aria-label="Main" className="border-t bg-background">
          <ul className="mx-auto flex max-w-3xl">
            {TABS.map(({ id, label, icon: Icon }) => (
              <li key={id} className="flex-1">
                <button
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={tab === id ? "page" : undefined}
                  className={`flex w-full flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${
                    tab === id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                  <span
                    className={`h-1 w-8 rounded-full ${tab === id ? "bg-accent" : "bg-transparent"}`}
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}
