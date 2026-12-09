import { readFile } from "node:fs/promises"
import path from "node:path"
import Papa from "papaparse"

export interface Resource {
  id: string
  name: string
  description: string
  author: string
  category: string
  subCategory: string
  link: string
}

interface CsvRow {
  ID?: string
  "Display Name"?: string
  Category?: string
  "Sub-Category"?: string
  Link?: string
  "Author Name"?: string
  Active?: string
  Description?: string
}

let cache: Resource[] | null = null

export async function getResources(): Promise<Resource[]> {
  if (cache) return cache

  const csvPath = path.join(process.cwd(), "THE_RESOURCES_TABLE_NEW.csv")
  const csv = await readFile(csvPath, "utf8")
  const parsed = Papa.parse<CsvRow>(csv, { header: true, skipEmptyLines: true })

  cache = parsed.data
    .filter((row) => row["Display Name"] && row.Link && row.Active !== "FALSE")
    .map((row) => ({
      id: row.ID ?? row["Display Name"] ?? "",
      name: row["Display Name"] ?? "",
      description: row.Description ?? "",
      author: row["Author Name"] ?? "",
      category: row.Category ?? "Uncategorized",
      subCategory: row["Sub-Category"] ?? "",
      link: row.Link ?? "",
    }))

  return cache
}

export async function searchResources(query: string, category?: string): Promise<Resource[]> {
  const resources = await getResources()
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)

  const scored = resources
    .filter((r) => !category || r.category.toLowerCase() === category.toLowerCase())
    .map((r) => {
      const haystack = `${r.name} ${r.description} ${r.author} ${r.category} ${r.subCategory}`.toLowerCase()
      const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0)
      return { r, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)

  return scored.map(({ r }) => r)
}
