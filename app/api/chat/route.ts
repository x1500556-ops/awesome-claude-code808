import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  tool,
  type UIMessage,
} from "ai"
import { z } from "zod"
import { getResources, searchResources } from "@/lib/resources"

export const maxDuration = 60

const MAX_MESSAGES = 50
const MAX_BODY_CHARS = 200_000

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

  const result = streamText({
    model: "openai/gpt-5.4-mini",
    system: [
      "You are a helpful, friendly general-purpose assistant, similar to ChatGPT.",
      "Answer clearly and concisely. Use Markdown (headings, lists, code blocks) when it improves readability.",
      "You also know the Awesome Claude Code directory, a curated list of Claude Code resources shown below the chat on this site.",
      "When the user asks about Claude Code tools, plugins, skills, agents, status lines, hooks, or resources, call searchResources and cite the results as Markdown links.",
      `Directory categories: ${categories.join("; ")}.`,
    ].join("\n"),
    messages: await convertToModelMessages(messages),
    stopWhen: isStepCount(4),
    tools: {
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
        return message.includes("AI Gateway")
          ? message
          : "The assistant is unavailable right now. Please try again."
      },
    }),
  })
}
