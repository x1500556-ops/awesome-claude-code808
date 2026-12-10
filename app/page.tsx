import { AppShell } from "@/components/shell/app-shell"
import { getResources } from "@/lib/resources"

export default async function Page() {
  const resources = await getResources()

  return <AppShell resources={resources} />
}
