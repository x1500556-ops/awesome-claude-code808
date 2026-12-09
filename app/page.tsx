import { Chat } from "@/components/chat/chat"
import { ResourceDirectory } from "@/components/resource-directory"
import { getResources } from "@/lib/resources"

export default async function Page() {
  const resources = await getResources()

  return (
    <main>
      <Chat />
      <ResourceDirectory resources={resources} />
    </main>
  )
}
