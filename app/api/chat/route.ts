import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { createMCPClient } from "@ai-sdk/mcp"
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  tool,
  type LanguageModel,
  type UIMessage,
} from "ai"
import { z } from "zod"
import { ALL_PRODUCTS } from "@/lib/products"
import { getResources, searchResources } from "@/lib/resources"

export const maxDuration = 60

const MAX_MESSAGES = 50
const MAX_BODY_CHARS = 200_000

// Chat brain: Founder's own Gemini key (GOOGLE_GENERATIVE_AI_API_KEY) when set,
// otherwise the Vercel AI Gateway model. Either way the same tools ride along.
function chatModel(): LanguageModel {
  const googleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY
  if (googleKey) {
    const google = createGoogleGenerativeAI({ apiKey: googleKey })
    return google("gemini-3.5-flash-lite")
  }
  return "openai/gpt-5.4-mini"
}

async function composioTools() {
  const apiKey = process.env.COMPOSIO_API_KEY
  if (!apiKey) return {}
  try {
    const client = await createMCPClient({
      transport: {
        type: "http",
        url: "https://connect.composio.dev/mcp",
        headers: { "x-consumer-api-key": apiKey },
      },
    })
    return await client.tools()
  } catch (error) {
    console.error("Composio MCP unavailable:", error)
    return {}
  }
}

export async function POST(req: Request) {
  const raw = await req.text()
  if (raw.length > MAX_BODY_CHARS) {
    return Response.json({ error: "Conversation is too long. Start a new chat." }, { status: 413 })
  }

  let messages: UIMessage[]
  try {
    const body = JSON.parse(raw) as { messages?: unknown }
    if (!Array.isArray(body.messages) || body.messages.length === 0) throw new Error()
    messages = body.messages.slice(-MAX_MESSAGES) as UIMessage[]
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }

  const categories = [...new Set((await getResources()).map((r) => r.category))]
  const mcpTools = await composioTools()
  const productLines = ALL_PRODUCTS.map((p) => (p.url ? `- ${p.name}: ${p.url}` : `- ${p.name}`)).join("\n")

  const result = streamText({
    model: chatModel(),
    system: [
      "You are CoGpt808, the assistant for the HiAi808 hub by xksh808dsh (XKSH808 Digital Services Hawaii). Friendly, plain-spoken, helpful.",
      "Answer clearly and concisely. Use Markdown (headings, lists, code blocks) when it improves readability.",
      "This site puts everything under one roof: this chat, a Products tab and side panel with every xksh808dsh product, the Awesome Claude Code directory tab, and a Connect tab with money rails and socials.",
      "The business builds free pages and tools for local shops first — free, no card; paid upgrades only when the owner says yes. When someone asks about getting a page or working with xksh808dsh, point them to the Connect tab, the Telegram bot @hiaiintelligencebot, or call/text (808) 364-7796.",
      "When the user asks about a product by name, describe what it does from its name and link below. If you only know the name, say so plainly and offer the Connect tab — never invent features, prices, or results.",
      "When the user asks about Claude Code tools, plugins, skills, agents, status lines, hooks, or resources, call searchResources and cite the results as Markdown links.",
      "You have Composio tools connected. Use them when the user asks you to act in their connected apps: search for the right tool first, check its schema, then execute it. Report what you did in plain words.",
      `Directory categories: ${categories.join("; ")}.`,
      "Products (name: link when live):",
      productLines,
    ].join("\n"),
    messages: await convertToModelMessages(messages),
    stopWhen: isStepCount(8),
    tools: {
      ...mcpTools,
      searchResources: tool({
        description: "Search the Awesome Claude Code resource directory by keywords and optional category.",
        inputSchema: z.object({
          query: z.string().max(200).describe("Keywords to search for, e.g. 'status line' or 'memory'"),
          category: z.string().max(100).optional().describe("Optional category name to filter by"),
        }),
        execute: async ({ query, category }) => searchResources(query, category),
      }),
    },
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: (error) => {
        console.error("Chat error:", error)
        const message = error instanceof Error ? error.message : ""
        if (message.includes("AI Gateway") || message.toLowerCase().includes("credit card")) {
          return "CoGpt808's chat brain needs its key switched on — Founder: add the Gemini key or a card in Vercel settings, then try again. The Products, Directory, and Connect tabs work right now."
        }
        return "The assistant is unavailable right now. Please try again."
      },
    }),
  })
}
